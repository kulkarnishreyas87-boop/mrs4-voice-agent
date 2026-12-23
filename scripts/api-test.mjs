// Calls the sandbox directly with evals/<domain>-api.json and checks each reply.
import fs from "node:fs";
import path from "node:path";
import { ROOT, need } from "./env.mjs";
const domain = process.argv[2] || "clinic";
const base = need("MESA_BASE_URL"), key = need("MESA_API_KEY");
const cases = JSON.parse(fs.readFileSync(path.join(ROOT, "evals", `${domain}-api.json`), "utf8"));
let pass = 0; const rows = [];
for (const c of cases) {
  const url = new URL(base + c.path), opt = { method: c.method || "GET", headers: { ...(c.headers || {}) }, signal: AbortSignal.timeout(20000) };
  if (!c.noKey) opt.headers.Authorization = `Bearer ${key}`;
  if (opt.method === "GET") for (const [k, v] of Object.entries(c.params || {})) url.searchParams.set(k, v);
  else { opt.headers["Content-Type"] = "application/json"; opt.body = JSON.stringify(c.params || {}); }
  const t = performance.now(); let status = 0, text = "";
  try { const r = await fetch(url, opt); status = r.status; text = await r.text(); } catch (e) { text = String(e); }
  const flat = text.replace(/":\s+/g, "\":");
  const ms = Math.round(performance.now() - t);
  const ok = status === c.status && (c.contains || []).every((s) => flat.includes(s)) && (c.absent || []).every((s) => !flat.includes(s));
  pass += ok; rows.push({ case: c.name, status, ms, result: ok ? "PASS" : "FAIL" });
  if (!ok) console.log(`FAIL ${c.name}\n  expected ${c.status} containing ${JSON.stringify(c.contains || [])}\n  got ${status} ${text.slice(0, 400)}`);
}
console.table(rows);
console.log(`${pass}/${cases.length} passed`);
fs.writeFileSync(path.join(ROOT, "results", `${domain}-api.json`), JSON.stringify({ ran_at: new Date().toISOString(), pass, total: cases.length, rows }, null, 2) + "\n");
process.exitCode = pass === cases.length ? 0 : 1;
