// Runs the dashboard on this laptop with live data: node scripts/serve-dashboard.mjs, then open http://localhost:4174
import http from "node:http"; import fs from "node:fs"; import path from "node:path"; import { ROOT, need } from "./env.mjs";
process.env.BOLNA_API_KEY = need("BOLNA_API_KEY"); const calls = (await import("../dashboard/api/calls.mjs")).default, dir = path.join(ROOT, "dashboard");
const type = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json" };
http.createServer(async (q, s) => { const p = new URL(q.url, "http://x").pathname; s.status = (n) => { s.statusCode = n; return s; }; s.json = (j) => { s.setHeader("content-type", "application/json"); s.end(JSON.stringify(j)); };
  if (p === "/api/calls") return calls(q, s); const f = path.join(dir, p === "/" ? "index.html" : path.extname(p) ? p : p + ".html");
  if (!f.startsWith(dir + path.sep) || p.startsWith("/api") || !fs.existsSync(f)) return s.status(404).end("Not found"); s.setHeader("content-type", type[path.extname(f)] || "text/plain"); s.end(fs.readFileSync(f)); }).listen(4174, "127.0.0.1", () => console.log("http://localhost:4174"));
