// Turns specs/<domain>.json into Bolna custom-function JSON, one file per tool.
// docs/tools/ holds a safe copy for GitHub (placeholder key).
// build/ holds the paste-ready copy with the real key. build/ is git-ignored.
import fs from "node:fs";
import path from "node:path";
import { ROOT, env, need } from "./env.mjs";
const domain = process.argv[2];
if (!domain) { console.error("Usage: node scripts/build-tools.mjs <domain>"); process.exit(1); }
const spec = JSON.parse(fs.readFileSync(path.join(ROOT, "specs", `${domain}.json`), "utf8"));
const base = need("MESA_BASE_URL"), key = need("MESA_API_KEY");
const make = (t, token) => ({
  name: t.name,
  description: t.description,
  pre_call_message: t.say,
  parameters: {
    type: "object",
    properties: Object.fromEntries(Object.entries(t.params).map(([k, d]) => [k, { type: "string", description: d }])),
    required: Object.keys(t.params).filter((k) => !(t.optional || []).includes(k)),
  },
  key: "custom_task",
  value: {
    method: t.method,
    param: Object.fromEntries(Object.keys(t.params).map((k) => [k, `%(${k})s`])),
    url: base + t.path,
    api_token: `Bearer ${token}`,
    headers: { ...(t.method === "POST" ? { "Content-Type": "application/json" } : {}), ...(spec.headers || {}) },
  },
});
for (const [dir, token] of [[path.join(ROOT, "build", domain), key], [path.join(ROOT, "docs", "tools", domain), "YOUR_MESA_API_KEY"]]) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  spec.tools.forEach((t, i) => fs.writeFileSync(path.join(dir, `${i + 1}-${t.name}.json`), JSON.stringify(make(t, token), null, 2) + "\n"));
}
console.log(`${domain}: ${spec.tools.length} tools written to build/${domain} and docs/tools/${domain}`);
if (!spec.confirmed) console.log("DRAFT: field names are not confirmed. Check them against the domain pack, then set confirmed to true.\nTo do: " + spec.todo.join("; "));
