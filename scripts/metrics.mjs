// Reads real calls from Bolna: latency (median, p95, worst) and cost.
// Usage: node scripts/metrics.mjs [days=1]
import fs from "node:fs";
import path from "node:path";
import { ROOT, need } from "./env.mjs";
const days = Math.min(Number(process.argv[2] || 1), 7), id = need("BOLNA_AGENT_ID"), key = need("BOLNA_API_KEY");
const to = new Date(), from = new Date(to - days * 864e5);
let calls = [], page = 1, more = true;
while (more) {
  const u = new URL(`https://api.bolna.ai/v2/agent/${id}/executions`);
  u.search = new URLSearchParams({ from: from.toISOString(), to: to.toISOString(), page_number: page, page_size: 50 });
  const r = await fetch(u, { headers: { Authorization: `Bearer ${key}` } });
  if (!r.ok) { console.error(`Bolna replied ${r.status}: ${(await r.text()).slice(0, 300)}`); process.exit(1); }
  const j = await r.json(); calls.push(...(j.data || [])); more = Boolean(j.has_more); page++;
}
calls = calls.filter((c) => c.status === "completed");
const stat = (a) => {
  a = a.filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  if (!a.length) return { n: 0 };
  const q = (p) => a[Math.min(a.length - 1, Math.max(0, Math.ceil(p * a.length) - 1))];
  const mid = a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
  return { n: a.length, median: Math.round(mid), p95: Math.round(q(0.95)), worst: Math.round(a.at(-1)) };
};
const turns = (k, f) => calls.flatMap((c) => (c.latency_data?.[k]?.turns || []).map(f));
const out = {
  calls: calls.length,
  ms: {
    time_to_first_audio_per_call: stat(calls.map((c) => c.latency_data?.time_to_first_audio)),
    stt_per_turn: stat(turns("transcriber", (t) => t.turn_latency?.at(-1)?.audio_to_text_latency)),
    llm_first_token_per_turn: stat(turns("llm", (t) => t.time_to_first_token)),
    tts_first_audio_per_turn: stat(turns("synthesizer", (t) => t.time_to_first_token)),
  },
  duration_seconds: stat(calls.map((c) => Number(c.conversation_duration))),
  cost_cents_total: calls.reduce((s, c) => s + (Number(c.total_cost) || 0), 0),
};
out.cost_cents_per_call = calls.length ? +(out.cost_cents_total / calls.length).toFixed(2) : null;
console.log(JSON.stringify(out, null, 2));
if (calls.length && !out.ms.llm_first_token_per_turn.n) console.log("No per-turn latency in this list. Read it from Call History > Debug instead.");
fs.writeFileSync(path.join(ROOT, "results", "metrics.json"), JSON.stringify(out, null, 2) + "\n");
