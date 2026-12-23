// Pulls finished calls from Bolna into dashboard/data/calls.json. Runs on this laptop so the Bolna key never leaves it.
//   node scripts/sync-calls.mjs     then push, and the dashboard shows the new calls
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { ROOT, need } from "./env.mjs";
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
  return { id: c.id, time: c.created_at, seconds: Number(c.conversation_duration) || 0, cost_inr: +((Number(c.total_cost) || 0) / 100 * 92.8).toFixed(2), name: v?.name ?? null, loan_id: v?.loan_id ?? null,
    outcome: moved ? "person" : p && k ? "both" : p ? "promise" : k ? "link" : v?.status === "paid" ? "paid" : "none",
    promise: p ? { date: p.promised_date, amount: p.amount_inr } : null, link: k ? { amount: k.amount_inr } : null,
    reason: moved ? (REASONS.find(([r]) => r.test(agent))?.[1] ?? "Asked for follow-up") : v || replies.length ? null : "Details not verified", talk };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const get = async (u) => { const r = await fetch("https://api.bolna.ai" + u, { headers: { Authorization: `Bearer ${need("BOLNA_API_KEY")}` } }); if (!r.ok) throw new Error(`Bolna ${r.status} ${u}`); return r.json(); };
  const raw = []; for (let page = 1, more = true; more; page++) { const j = await get(`/v2/agent/${need("BOLNA_AGENT_ID")}/executions?page_number=${page}&page_size=50`); raw.push(...j.data); more = j.has_more; }
  const done = raw.filter((c) => Number(c.conversation_duration) > 0 && !["in-progress", "queued", "ringing", "initiated"].includes(c.status));
  const calls = await Promise.all(done.map(async (c) => shape(c, (await get(`/executions/${c.id}/log`)).data || [])));
  calls.sort((a, b) => (a.time < b.time ? 1 : -1));
  fs.writeFileSync(path.join(ROOT, "dashboard/data/calls.json"), JSON.stringify({ updated: new Date().toISOString(), calls }, null, 1));
  console.log(`${calls.length} calls saved (${raw.length} in Bolna)`);
}
