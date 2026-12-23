// Judges the hangup prompt on rehearsed calls: it must end finished calls and must not end open ones.
import fs from "node:fs"; import path from "node:path"; import { spawnSync } from "node:child_process"; import os from "node:os"; import { ROOT } from "./env.mjs";
const rule = fs.readFileSync(path.join(ROOT, "docs/prompt.md"), "utf8").replace(/\r/g, "").split("# Hangup prompt\n")[1].trim();
const sims = JSON.parse(fs.readFileSync(path.join(ROOT, "results/simulation.json"))), items = [];
const add = (id, log, want) => items.push({ n: items.length + 1, id, want, log: log.join("\n").replace(/\s*\[END\]/g, "") });
for (const s of sims) { const last = s.log.at(-1); if (/\[END\]/.test(last) || /transferring your call|ट्रांसफर कर/.test(last)) add(s.id, s.log, true);
  const q = s.log.findLastIndex((l, i) => i < s.log.length - 1 && l.startsWith("A: ") && /[?？]\s*$/.test(l)); if (q > 0) add(s.id + " (open question)", s.log.slice(0, q + 1), false); }
const w = sims.find((s) => s.id === "no-loan-id"), i = w.log.findIndex((l) => /^A:.*(take your time|wait)/i.test(l)); if (i > 0) add("waiting for loan ID", w.log.slice(0, i + 1), false);
const prompt = `Rule for ending a phone call:\n${rule}\n\nFor each call so far, decide only from the rule: should the call end now? Output one line per call, "number yes" or "number no", nothing else.\n\n` + items.map((x) => `### ${x.n}\n${x.log}`).join("\n\n");
const r = spawnSync("claude", ["-p", "--model", "haiku", "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence"], { input: prompt, cwd: os.tmpdir(), encoding: "utf8", timeout: 100000 });
const got = Object.fromEntries([...r.stdout.matchAll(/^\W*(\d+)\W+(yes|no)/gim)].map((m) => [m[1], m[2].toLowerCase() === "yes"]));
let ok = 0; for (const x of items) { if (got[x.n] === x.want) ok++; else console.log("WRONG", x.id, "wanted", x.want ? "end" : "stay", "got", got[x.n]); }
console.log(`hangup check: ${ok}/${items.length} (${items.filter((x) => x.want).length} should end, ${items.filter((x) => !x.want).length} should stay)`);
