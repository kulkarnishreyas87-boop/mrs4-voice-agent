// Runs both email functions on the real Bolna calls with Resend replaced by a stand-in. Sends nothing.
import fs from "node:fs"; import path from "node:path"; import { ROOT, need } from "./env.mjs";
Object.assign(process.env, { BOLNA_API_KEY: need("BOLNA_API_KEY"), RESEND_API_KEY: "test", EMAIL_FROM: "Asha <a@example.com>", MANAGER_EMAIL: "manager@example.com" });
const real = globalThis.fetch, sent = [], seen = new Set(); let fail = 0;
globalThis.fetch = async (u, o) => { if (!String(u).includes("resend.com")) return real(u, o); if (fail) return new Response("no", { status: 500 }); const k = o.headers["Idempotency-Key"]; if (seen.has(k)) return new Response("{}", { status: 409 }); seen.add(k); sent.push(JSON.parse(o.body)); return new Response('{"id":"x"}', { status: 200 }); };
const call = (await import("../dashboard/api/call-ended.mjs")).default, daily = (await import("../dashboard/api/daily.mjs")).default;
const run = async (h, body, method = "POST") => { let out; const res = { status: (s) => ({ json: (j) => (out = { s, ...j }) }) }; await h({ method, body }, res); return out; };
const ids = JSON.parse(fs.readFileSync(path.join(ROOT, "dashboard/data/calls.json"))).calls.map((c) => c.id), RealDate = Date;
const at = (iso) => { const t = RealDate.parse(iso); globalThis.Date = class extends RealDate { constructor(...a) { a.length ? super(...a) : super(t); } static now() { return t; } }; };
const ok = (n, c, x = "") => console.log(c ? "PASS" : "FAIL", n, x);
at("2026-12-23T07:15:00Z");
for (const id of ids) { const r = await run(call, { id, status: "completed" }); if (r.email !== "sent") ok("call " + id.slice(0, 8), false, JSON.stringify(r)); }
ok("one email per call", sent.length === ids.length, `${sent.length}/${ids.length}`);
ok("repeat not sent again", (await run(call, { id: ids[0], status: "completed" })).email === "already sent" && sent.length === ids.length);
ok("unfinished call skipped", !!(await run(call, { id: ids[0], status: "in-progress" })).skipped);
ok("forged id skipped", !!(await run(call, { id: "00000000-0000-4000-8000-000000000000", status: "completed" })).skipped);
ok("empty body skipped", !!(await run(call, undefined)).skipped); ok("GET refused", (await run(call, {}, "GET")).s === 405);
fail = 1; seen.clear(); ok("Resend failure returns 500", (await run(call, { id: ids[0], status: "completed" })).s === 500); fail = 0;
ok("daily skipped at 12:45", !!(await run(daily)).skipped);
at("2026-12-23T13:35:00Z"); const d = await run(daily); ok("daily sent at 7:05 PM", d.email === "sent" && d.calls === ids.length, JSON.stringify(d)); ok("daily only once", (await run(daily)).email === "already sent");
at("2026-12-25T13:35:00Z"); ok("day with no calls still reports", (await run(daily)).calls === 0);
ok("no keys or links to Bolna in emails", !/bn-|pk_|api\.bolna|recording/i.test(JSON.stringify(sent)));
for (const m of sent) console.log("  ", m.subject); const D = path.join(ROOT, "build");
fs.writeFileSync(D + "/mail-call.html", sent.find((m) => /Needs a person/.test(m.subject)).html); fs.writeFileSync(D + "/mail-daily.html", sent.find((m) => /Daily/.test(m.subject)).html);
