// Joins a domain prompt with the shared rules. Paste-ready output goes to docs/prompt-<domain>.md
import fs from "node:fs"; import path from "node:path"; import { ROOT } from "./env.mjs";
const d = process.argv[2]; if (!d) { console.error("Usage: node scripts/build-prompt.mjs <domain>"); process.exit(1); }
const rd = (f) => fs.readFileSync(path.join(ROOT, "prompts", f), "utf8");
const out = rd(`${d}.md`).replace("{{SHARED_RULES}}", () => rd("_shared-rules.md"));
fs.writeFileSync(path.join(ROOT, "docs", `prompt-${d}.md`), out);
console.log(`docs/prompt-${d}.md: ${out.split(/\s+/).length} words`);
