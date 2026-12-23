// Live calls for the dashboard. The Bolna key stays on the server; the page only gets the short records.
import { AGENT, bolna, load } from "./_mail.mjs";
const kept = new Map();
export default async function handler(req, res) {
  try {
    const raw = []; for (let page = 1, more = true; more && page <= 20; page++) { const j = await bolna(`/v2/agent/${AGENT}/executions?page_number=${page}&page_size=50`); raw.push(...j.data); more = j.has_more; }
    const busy = ["in-progress", "queued", "ringing", "initiated"], done = raw.filter((c) => Number(c.conversation_duration) > 0 && !busy.includes(c.status));
    const calls = await Promise.all(done.map(async (c) => { if (kept.has(c.id)) return kept.get(c.id); const x = await load(c); if (Date.now() - Date.parse(c.created_at) > 9e5) kept.set(c.id, x); return x; }));
    calls.sort((a, b) => (a.time < b.time ? 1 : -1));
    const live = raw.filter((c) => c.status === "in-progress" && Date.now() - Date.parse(c.created_at) < 6e5).length;
    res.setHeader("Cache-Control", "public, s-maxage=10, stale-while-revalidate=20");
    return res.status(200).json({ updated: new Date().toISOString(), live, calls });
  } catch (e) { console.error("calls", e.message); return res.status(502).json({ error: "Could not reach Bolna" }); }
}
