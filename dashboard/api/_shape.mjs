// Turns a raw Bolna call and its log into the short record used by the dashboard and the emails.
const REASONS = [[/paying is difficult|मुश्किल/i, "Cannot pay right now"], [/checked by a person/i, "Disputes the loan or payment"], [/asked to speak/i, "Asked for a person"], [/fourth of January/i, "Cannot pay by 4 January"], [/system isn.t responding/i, "System did not respond"]];
const hide = (s) => s.replace(/\+?\d[\d -]{8,}\d/g, (m) => (m.replace(/\D/g, "").length >= 10 ? "(number hidden)" : m)).replace(/\bbn-\w+|https?:\/\/\S+/g, "(hidden)");
// Finds the loan API reply inside a log row, whatever wrapper Bolna puts around it.
const parse = (d) => { for (let i = 0; i < 4 && typeof d === "string"; i++) { try { d = JSON.parse(d); } catch { const m = d.match(/\{[\s\S]*\}/); if (!m || m[0] === d) return null; d = m[0]; } }
  if (!d || typeof d !== "object") return null; if ("verified" in d || "recorded" in d || "created" in d) return d;
  for (const v of Object.values(d)) { const x = v && parse(v); if (x) return x; } return null; };
export function shape(c, logs = []) {
  const replies = logs.map((l) => parse(l.data)).filter(Boolean), v = replies.filter((r) => r.verified === true).at(-1), p = replies.filter((r) => r.recorded).at(-1), k = replies.filter((r) => r.created).at(-1);
  const talk = []; for (const line of String(c.transcript || "").split("\n")) { const m = line.match(/^\s*(assistant|agent|user|human)\s*:\s*(.*)/i); if (m) talk.push([/^a/i.test(m[1]) ? "a" : "u", hide(m[2])]); else if (line.trim() && talk.length) talk.at(-1)[1] += " " + hide(line.trim()); }
  const agent = talk.filter((t) => t[0] === "a").map((t) => t[1]).join(" "), moved = /transferring your call|ट्रांसफर कर/i.test(agent);
  const out = { id: c.id, time: c.created_at, seconds: Number(c.conversation_duration) || 0, cost_inr: +((Number(c.total_cost) || 0) / 100 * 92.8).toFixed(2), name: v?.name ?? null, loan_id: v?.loan_id ?? null,
    loan: v ? { product: v.product, amount: v.emi_amount_inr, due: v.due_date, status: v.status } : null, ended_by: c.telephony_data?.hangup_by ?? null,
    outcome: moved ? "person" : p && k ? "both" : p ? "promise" : k ? "link" : v?.status === "paid" ? "paid" : "none",
    promise: p ? { date: p.promised_date, amount: p.amount_inr } : null, link: k ? { amount: k.amount_inr } : null,
    reason: moved ? (REASONS.find(([r]) => r.test(agent))?.[1] ?? "Asked for follow-up") : v || replies.length ? null : "Details not verified", talk };
  // Blocked at the identity check: do not show it as the borrower's call.
  if (out.outcome === "none" && /not the registered customer, so|ग्राहक नहीं हैं, इसलिए/.test(agent)) Object.assign(out, { name: null, loan_id: null, loan: null, reason: "Stopped: not the registered customer" });
  return out;
}
