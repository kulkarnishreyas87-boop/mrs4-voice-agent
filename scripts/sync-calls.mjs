// Pulls finished calls from Bolna into dashboard/data/calls.json. Runs on this laptop so the Bolna key never leaves it.
//   node scripts/sync-calls.mjs     then push, and the dashboard shows the new calls
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { ROOT, need } from "./env.mjs";
import { shape } from "../dashboard/api/_shape.mjs"; export { shape };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const get = async (u) => { const r = await fetch("https://api.bolna.ai" + u, { headers: { Authorization: `Bearer ${need("BOLNA_API_KEY")}` } }); if (!r.ok) throw new Error(`Bolna ${r.status} ${u}`); return r.json(); };
  const raw = []; for (let page = 1, more = true; more; page++) { const j = await get(`/v2/agent/${need("BOLNA_AGENT_ID")}/executions?page_number=${page}&page_size=50`); raw.push(...j.data); more = j.has_more; }
  const done = raw.filter((c) => Number(c.conversation_duration) > 0 && !["in-progress", "queued", "ringing", "initiated"].includes(c.status));
  const calls = await Promise.all(done.map(async (c) => shape(c, (await get(`/executions/${c.id}/log`)).data || [])));
  calls.sort((a, b) => (a.time < b.time ? 1 : -1));
  fs.writeFileSync(path.join(ROOT, "dashboard/data/calls.json"), JSON.stringify({ updated: new Date().toISOString(), calls }, null, 1));
  console.log(`${calls.length} calls saved (${raw.length} in Bolna)`);
}
