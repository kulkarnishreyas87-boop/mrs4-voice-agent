import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(ROOT, ".env");
export const env = { ...process.env };
if (fs.existsSync(file))
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z_]+)=(.*)$/);
    if (m && m[2].trim()) env[m[1]] = m[2].trim();
  }
export function need(name) {
  if (!env[name]) { console.error(`Set ${name} in .env first.`); process.exit(1); }
  return env[name];
}
