// Email text for the bank manager, plus the Bolna and Resend calls. Keys come from Vercel's environment settings.
import { shape } from "./_shape.mjs";
export const AGENT = process.env.BOLNA_AGENT_ID || "9c40392f-9311-49d4-bff2-3ad020024161", SITE = "https://asha-emi-desk.vercel.app";
const OUT = { promise: "Payment date noted", link: "Payment link created", both: "Link created and date noted", paid: "EMI already paid", person: "Needs a person", none: "No result" };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: n < 100 ? 1 : 0 }), Z = { timeZone: "Asia/Kolkata" };
const day = (d) => new Date(d + "T00:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "long", ...Z });
const at = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", ...Z });
const len = (s) => `${Math.floor(s / 60)}m ${String(Math.round(s % 60)).padStart(2, "0")}s`;
const who = (c) => c.name || "Caller not verified", good = (c) => ["promise", "link", "both"].includes(c.outcome);

export function sentence(c) {
  const p = c.promise && `agreed to pay ${inr(c.promise.amount)} on ${day(c.promise.date)}`, k = c.link && `asked for a payment link of ${inr(c.link.amount)}, which was created`;
  if (c.outcome === "both") return `${who(c)} ${k}, and ${p}.`;
  if (p || k) return `${who(c)} ${p || k}.`;
  if (c.outcome === "paid") return `${who(c)}'s EMI is already paid. Nothing was asked for.`;
  if (c.outcome === "person") return `${who(c)} needs a person. Reason: ${c.reason}.`;
  if (/^Stopped/.test(c.reason || "")) return "The agent ended the call because the caller was not the registered customer.";
  return c.name ? `${c.name} was verified, but no date or link was agreed.` : c.talk.some((t) => t[0] === "u") ? "The caller was not verified. No payment was agreed." : "Nobody spoke.";
}
export const next = (c) => c.outcome === "person" ? "Call them back." : c.outcome === "link" || c.outcome === "both" ? "Check that the link reaches them. The system does not show delivery." : null;

const page = (title, body) => `<!DOCTYPE html><html lang="en"><body style="margin:0;background:#eef2fb;font:15px/1.5 Arial,sans-serif;color:#14203c"><div style="max-width:640px;margin:0 auto;padding:20px"><div style="background:#1c55c4;color:#ffffff;padding:20px 24px;border-radius:12px 12px 0 0;font-size:20px;font-weight:bold">${title}</div><div style="background:#ffffff;padding:20px 24px;border-radius:0 0 12px 12px">${body}</div><p style="font-size:12px;color:#5a6685">Student case study with mock borrowers. Not sent by Bajaj Finance. <a href="${SITE}">Open the call dashboard</a></p></div></body></html>`;

export function callMail(c) {
  const facts = [["When", at(c.time)], ["Length", len(c.seconds)], ["Type", c.direction], c.loan_id && ["Loan", c.loan_id], ["Cost", inr(c.cost_inr)]].filter(Boolean), n = next(c);
  return { subject: `${OUT[c.outcome]}: ${who(c)}, ${at(c.time)}`,
    text: [sentence(c), n && `Next step: ${n}`, "", ...facts.map((f) => f.join(": ")), "", "Transcript", ...(c.talk.length ? c.talk.map((t) => `${t[0] === "a" ? "Agent" : "Caller"}: ${t[1]}`) : ["No transcript was saved."]), "", SITE].filter((x) => x !== null).join("\n"),
    html: page(OUT[c.outcome], `<p style="font-size:17px;margin:0 0 12px">${esc(sentence(c))}</p>${n ? `<p style="background:#fff3ea;padding:10px 14px;border-radius:8px"><b>Next step:</b> ${esc(n)}</p>` : ""}<table style="font-size:14px;border-collapse:collapse">${facts.map((f) => `<tr><td style="padding:3px 20px 3px 0;color:#5a6685">${f[0]}</td><td>${esc(f[1])}</td></tr>`).join("")}</table><h3 style="margin:22px 0 8px">Transcript</h3>${c.talk.map((t) => `<p style="margin:0 0 8px;padding:8px 12px;border-radius:8px;background:${t[0] === "a" ? "#e8f0ff" : "#dff6ef"}"><b>${t[0] === "a" ? "Agent" : "Caller"}:</b> ${esc(t[1])}</p>`).join("") || "<p>No transcript was saved.</p>"}`) };
}
export function dailyMail(calls, end) {
  const d = new Date(end).toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", ...Z }), g = calls.filter(good), p = calls.filter((c) => c.outcome === "person"), cost = calls.reduce((s, c) => s + c.cost_inr, 0);
  const promised = calls.reduce((s, c) => s + (c.promise?.amount || 0), 0), top = [["Answered calls", calls.length], ["Date or link", g.length], ["Needs a person", p.length], ["Amount promised", inr(promised)], ["Total cost", inr(cost)]];
  const line = (c) => `${at(c.time)}: ${sentence(c)}`;
  return { subject: `Daily call summary, ${d}: ${calls.length} calls, ${p.length} to call back`,
    text: [...top.map((t) => t.join(": ")), "", ...(p.length ? ["Call these borrowers back", ...p.map((c) => `- ${who(c)}: ${c.reason}`), ""] : []), "All calls", ...(calls.length ? calls.map((c) => "- " + line(c)) : ["No calls today."]), "", `Transcripts: ${SITE}`].join("\n"),
    html: page(`Daily call summary, ${d}`, `<table style="width:100%;border-collapse:collapse">${top.map((t) => `<tr><td style="padding:6px 0;border-bottom:1px solid #dfe5f2">${t[0]}</td><td style="text-align:right;font-weight:bold;border-bottom:1px solid #dfe5f2">${t[1]}</td></tr>`).join("")}</table>${p.length ? `<h3 style="margin:22px 0 8px">Call these borrowers back</h3>${p.map((c) => `<p style="margin:0 0 8px;background:#fff3ea;padding:10px 14px;border-radius:8px"><b>${esc(who(c))}</b>: ${esc(c.reason)}</p>`).join("")}` : ""}<h3 style="margin:22px 0 8px">All calls</h3>${calls.map((c) => `<p style="margin:0 0 8px">${esc(line(c))}</p>`).join("") || "<p>No calls today.</p>"}`) };
}

const env = (k) => { const v = (process.env[k] || "").trim(); if (!v) throw new Error(`${k} is not set`); return v; };
export async function bolna(path) { const r = await fetch("https://api.bolna.ai" + path, { headers: { Authorization: `Bearer ${env("BOLNA_API_KEY")}` }, signal: AbortSignal.timeout(12000) }); if (!r.ok) throw Object.assign(new Error(`Bolna ${r.status}`), { status: r.status }); return r.json(); }
export async function load(raw) {
  const c = shape(raw, (await bolna(`/executions/${raw.id}/log`)).data || []), t = raw.telephony_data || {};
  c.direction = t.provider === "web-call" ? "Web call" : t.call_type === "inbound" ? "Received" : "Made"; return c;
}
// The key stops the same email going out twice when Bolna or Vercel repeats a request. 409 means it was already sent.
export async function send(mail, key) {
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "content-type": "application/json", "Idempotency-Key": key }, body: JSON.stringify({ from: env("EMAIL_FROM"), to: env("MANAGER_EMAIL").split(",").map((x) => x.trim()), ...mail }), signal: AbortSignal.timeout(12000) });
  if (r.status === 409) return "already sent"; if (!r.ok) throw new Error(`Resend ${r.status}: ${(await r.text()).slice(0, 200)}`); return "sent";
}
