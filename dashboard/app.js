// Pages: overview, calls, one call, call backs, borrowers, tests. Data comes live from /api/calls every 15 seconds.
const $ = (i) => document.getElementById(i), RAW = "https://raw.githubusercontent.com/kulkarnishreyas87-boop/mrs4-voice-agent/main/";
const O = { promise: "Date noted", link: "Link created", both: "Link and date", paid: "Already paid", person: "Needs a person", none: "No result" };
const PAGES = { overview: "Overview", calls: "Calls", backs: "Call backs", borrowers: "Borrowers", tests: "Test results" }, SPAN = { today: "Today", week: "7 days", all: "All" };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]), Z = { timeZone: "Asia/Kolkata" };
const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: n < 100 ? 1 : 0 }), len = (s) => Math.floor(s / 60) + "m " + String(Math.round(s % 60)).padStart(2, "0") + "s";
const day = (d) => new Date(d.length > 10 ? d : d + "T00:00:00+05:30").toLocaleDateString("en-IN", { day: "numeric", month: "short", ...Z }), at = (t) => new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", ...Z });
const cap = (s) => esc(s.charAt(0).toUpperCase() + s.slice(1)), good = (c) => ["promise", "link", "both"].includes(c.outcome), who = (c) => (c.name ? esc(c.name) : "Not verified"), tag = (k) => `<span class="tag"><i style="background:var(--${k})"></i>${O[k]}</span>`;
const info = (c) => [c.link && "Link for " + inr(c.link.amount), c.promise && inr(c.promise.amount) + " on " + day(c.promise.date), c.reason && esc(c.reason)].filter(Boolean).join(", ");
let D = null, period = "all", q = "", kind = "all", fresh = new Set(), T = null, live = true, called = {};
try { called = JSON.parse(localStorage.called || "{}"); } catch {}
const inSpan = (c) => period === "all" || (period === "today" ? day(c.time) === day(new Date().toISOString()) : Date.now() - Date.parse(c.time) < 6048e5);
const C = () => D.calls.filter(inSpan), waiting = () => D.calls.filter((c) => c.outcome === "person" && !called[c.id]);
const table = (head, rows, none) => rows.length ? `<div class="wrap"><table><thead><tr>${head.map((h) => `<th${/^(Length|Cost|Calls|EMI)$/.test(h) ? ' class="num"' : ""}>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>` : `<p class="empty">${none}</p>`;
const callRow = (c) => `<tr data-go="call/${esc(c.id)}"${fresh.has(c.id) ? ' class="new"' : ""}><td><a href="#/call/${esc(c.id)}">${who(c)}</a></td><td class="nw">${at(c.time)}</td><td>${tag(c.outcome)}</td><td>${info(c)}</td><td class="num">${len(c.seconds)}</td><td class="num">${inr(c.cost_inr)}</td></tr>`;
const callTable = (list, none = "No calls in this period.") => table(["Borrower", "Time", "Result", "Details", "Length", "Cost"], list.map(callRow), none);
const kpi = (label, big, sub, to, hot) => `<${to ? `a href="#/${to}"` : "div"} class="card kpi${hot ? " hot" : ""}">${label}<b>${big}</b>${sub}</${to ? "a" : "div"}>`;

const V = {
  overview() {
    const c = C(), n = c.length, g = c.filter(good), p = c.filter((x) => x.outcome === "person" && !called[x.id]), cost = c.reduce((s, x) => s + x.cost_inr, 0), sum = c.reduce((s, x) => s + (x.promise?.amount || 0) + (x.link?.amount || 0), 0);
    const N = Object.keys(O).map((k) => [k, c.filter((x) => x.outcome === k).length]), M = Math.max(1, ...N.map((x) => x[1]));
    const days = new Set(c.map((x) => day(x.time))), key = (x) => days.size > 1 ? day(x.time) : new Date(x.time).toLocaleTimeString("en-IN", { hour: "numeric", ...Z }), B = new Map(); [...c].reverse().forEach((x) => B.set(key(x), (B.get(key(x)) || 0) + 1)); const H = Math.max(1, ...B.values());
    return `<div class="grid"><div class="grid k4">${kpi("Answered calls", n, n ? "Average " + len(c.reduce((s, x) => s + x.seconds, 0) / n) : "None yet", "calls")}${kpi("Date or link agreed", g.length, n ? Math.round((g.length / n) * 100) + "% of answered calls" : "None yet", "calls")}${kpi("Dates and links, total", inr(sum), "Agreed, not yet received")}${kpi("Waiting for a person", p.length, p.length ? "Call them back first" : "Nobody waiting", "backs", p.length)}</div>
<div class="grid k2"><section class="card"><h2>Where calls end up</h2>${N.map(([k, v]) => `<a class="bar" href="#/calls/${k}" title="${O[k]}: ${v} of ${n} calls"><span>${O[k]}</span><span>${v ? `<i style="width:${(v / M) * 100}%;background:var(--${k})"></i>` : ""}</span><b>${v}</b></a>`).join("")}</section>
<section class="card"><h2>Answered calls by ${days.size > 1 ? "day" : "hour"}</h2>${n ? `<div class="cols">${[...B].slice(-10).map(([k, v]) => `<div title="${k}: ${v} calls">${v}<i style="height:${(v / H) * 72}%"></i>${k}</div>`).join("")}</div>` : '<p class="empty">No calls in this period.</p>'}<p class="mute">Cost so far: ${inr(cost)}${g.length ? `, or ${inr(cost / g.length)} for each date or link` : ""}.</p></section></div>
<section class="card"><h2>Latest calls</h2>${callTable(c.slice(0, 6))}</section></div>`;
  },
  calls: () => `<section class="card"><div class="tools"><input id="q" type="search" placeholder="Search name, loan ID or words said" aria-label="Search calls" value="${esc(q)}"><select id="kind" aria-label="Result"><option value="all">All results</option>${Object.keys(O).map((k) => `<option value="${k}"${k === kind ? " selected" : ""}>${O[k]}</option>`).join("")}</select><button class="btn" id="csv">Download CSV</button></div><div id="rows"></div></section>`,
  call(id) {
    const i = D.calls.findIndex((x) => x.id === id), c = D.calls[i]; if (!c) return '<p class="card empty">This call was not found. <a href="#/calls">See all calls</a></p>';
    const l = c.loan, f = [["Result", tag(c.outcome)], ["Details", info(c)], ["Time", at(c.time)], ["Length", len(c.seconds)], ["Cost", inr(c.cost_inr)], ["Type", esc(c.direction)], ["Ended by", c.ended_by && (c.ended_by === "Agent" ? "Agent" : "Caller")], ["Loan ID", esc(c.loan_id)], ["Loan", l && esc(l.product)], ["EMI", l && inr(l.amount)], ["Due date", l && day(l.due)], ["EMI status", l && cap(l.status)]].filter((x) => x[1]);
    const nav = (x, t) => x ? `<a class="btn" href="#/call/${esc(x.id)}">${t}</a>` : "";
    return `<div class="acts" style="margin-bottom:16px"><a class="btn" href="#/calls">All calls</a>${nav(D.calls[i - 1], "Newer call")}${nav(D.calls[i + 1], "Older call")}</div><div class="grid k3"><section class="card"><h2>Call details</h2><dl>${f.map((x) => `<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join("")}</dl></section><section class="card"><h2>Transcript</h2><div class="chat">${c.talk.map((t) => `<div class="msg ${t[0]}"><small>${t[0] === "a" ? "Agent" : "Caller"}</small>${esc(t[1])}</div>`).join("") || '<p class="empty">No transcript was saved for this call.</p>'}</div></section></div>`;
  },
  backs() {
    const p = D.calls.filter((c) => c.outcome === "person").sort((a, b) => !!called[a.id] - !!called[b.id]);
    return `<section class="card"><h2>Borrowers who need a person</h2>${p.map((c) => `<div class="back${called[c.id] ? " done" : ""}"><div><b>${who(c)}</b>${c.loan ? `, EMI ${inr(c.loan.amount)}` : ""}<br>${esc(c.reason)}<br><span class="mute">Called ${at(c.time)}</span></div><div class="acts"><a class="btn" href="#/call/${esc(c.id)}">Read the call</a><button class="btn${called[c.id] ? "" : " main"}" data-called="${esc(c.id)}">${called[c.id] ? "Undo" : "Mark as called back"}</button></div></div>`).join("") || '<p class="empty">Nobody is waiting for a call back.</p>'}<p class="mute" style="margin-top:12px">Marks are saved in this browser only. This page ignores the period filter.</p></section>`;
  },
  borrowers() {
    const G = new Map(); C().filter((c) => c.name && c.loan_id).forEach((c) => G.set(c.loan_id, [...(G.get(c.loan_id) || []), c]));
    return `<section class="card"><h2>Verified borrowers</h2>${table(["Borrower", "Loan", "EMI", "EMI status", "Last result", "Last call", "Calls"], [...G].map(([id, c]) => { const x = c[0], l = c.find((y) => y.loan)?.loan; return `<tr data-go="borrower/${esc(id)}"><td><a href="#/borrower/${esc(id)}">${who(x)}</a></td><td>${esc(id)}${l ? "<br><span class='mute'>" + esc(l.product) + "</span>" : ""}</td><td class="num">${l ? inr(l.amount) : ""}</td><td>${l ? cap(l.status) + ", " + day(l.due) : ""}</td><td>${tag(x.outcome)}</td><td class="nw">${at(x.time)}</td><td class="num">${c.length}</td></tr>`; }), "No verified borrowers in this period.")}</section>`;
  },
  borrower(id) {
    const c = D.calls.filter((x) => x.loan_id === id && x.name), l = c.find((x) => x.loan)?.loan; if (!c.length) return '<p class="card empty">No calls for this loan. <a href="#/borrowers">See all borrowers</a></p>';
    const p = c.find((x) => x.promise)?.promise, k = c.find((x) => x.link)?.link;
    return `<div class="grid"><div class="grid k4">${kpi("EMI", l ? inr(l.amount) : "–", l ? esc(l.product) : "")}${kpi("Status", l ? cap(l.status) : "–", l ? "Due date " + day(l.due) : "")}${kpi("Last date agreed", p ? day(p.date) : "None", p ? inr(p.amount) : "")}${kpi("Last payment link", k ? inr(k.amount) : "None", k ? "Delivery is not tracked" : "")}</div><section class="card"><h2>All calls with ${who(c[0])}</h2>${callTable(c)}</section></div>`;
  },
  tests() {
    if (!T) { fetch(RAW + "evals/calls.csv", { cache: "no-store" }).then((r) => r.ok ? r.text() : Promise.reject()).then((t) => { T = csv(t).slice(1).filter((r) => r[0]); }).catch(() => { T = "x"; }).finally(() => { if (route()[0] === "tests") draw(); }); return '<p class="card empty">Loading test results…</p>'; }
    if (T === "x") return '<p class="card empty">Could not load the test results. Refresh to try again.</p>';
    const n = (ch, r) => T.filter((x) => (x[3] === "web") === ch && x[4] === r).length;
    return `<div class="grid"><div class="grid k4">${kpi("Test cases", T.length, "Each one a different borrower situation")}${kpi("Passed on a real call", n(true, "pass"), n(true, "fail") + " failed")}${kpi("Passed in text rehearsal", n(false, "pass"), "No voice, delay or noise tested")}${kpi("Not run", T.filter((x) => !x[4]).length, "Listed below with no result")}</div><section class="card"><h2>Every test case</h2>${table(["No.", "Borrower does", "Agent must", "Tested by", "Result", "Notes"], T.map((x) => `<tr><td>${esc(x[0])}</td><td>${esc(x[1])}</td><td>${esc(x[2])}</td><td class="nw">${!x[4] ? "" : x[3] === "web" ? "Real call" : "Text"}</td><td>${x[4] ? `<span class="tag"><i style="background:${x[4] === "pass" ? "#00a37a" : "#d92d20"}"></i>${x[4] === "pass" ? "Pass" : "Fail"}</span>` : '<span class="mute">Not run</span>'}</td><td class="mute">${esc(x[6])}</td></tr>`), "")}</section></div>`;
  },
};
function csv(t) { const R = [[""]]; let on = false; for (let i = 0; i < t.length; i++) { const c = t[i], r = R.at(-1); if (on) { if (c === '"') { if (t[i + 1] === '"') { r[r.length - 1] += '"'; i++; } else on = false; } else r[r.length - 1] += c; } else if (c === '"') on = true; else if (c === ",") r.push(""); else if (c === "\n") R.push([""]); else if (c !== "\r") r[r.length - 1] += c; } return R; }
const found = () => { const s = q.trim().toLowerCase(); return C().filter((c) => (kind === "all" || c.outcome === kind) && (!s || [c.name, c.loan_id, c.reason, ...c.talk.map((t) => t[1])].join(" ").toLowerCase().includes(s))); };
const rows = () => { if ($("rows")) $("rows").innerHTML = callTable(found(), "No calls match. Clear the search or pick another result."); };
const route = () => { const [p, id] = location.hash.replace(/^#\/?/, "").split("/"); return Object.hasOwn(V, p) ? [p, decodeURIComponent(id || "")] : ["overview", ""]; };
function draw() {
  if (!D) return; const [p, id] = route(), top = { call: "calls", borrower: "borrowers" }[p] || p, w = waiting().length;
  $("nav").innerHTML = Object.keys(PAGES).map((k) => `<a href="#/${k}"${k === top ? ' aria-current="page"' : ""}>${PAGES[k]}${k === "backs" && w ? `<b>${w}</b>` : ""}</a>`).join("");
  $("period").innerHTML = ["overview", "calls", "borrowers"].includes(p) ? Object.keys(SPAN).map((k) => `<button data-span="${k}" aria-pressed="${k === period}">${SPAN[k]}</button>`).join("") : "";
  const c = p === "call" ? D.calls.find((x) => x.id === id) : p === "borrower" ? D.calls.find((x) => x.loan_id === id && x.name) : null, name = c ? (c.name || "Caller not verified") + (p === "borrower" ? ", " + id : "") : PAGES[top]; $("title").textContent = name; document.title = name + " | EMI Reminder Desk";
  $("view").innerHTML = V[p](id); rows();
}
function stamp() { $("stamp").innerHTML = !D ? "Could not load the calls. Trying again shortly." : D.live ? `<i class="dot on"></i>${D.live} call${D.live > 1 ? "s" : ""} in progress` : `<i class="dot${live ? "" : " off"}"></i>${live ? "Live" : "Saved copy, live data is unavailable"}, updated ${new Date(D.updated).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", second: "2-digit", ...Z })}`; }
async function load() {
  const get = (u) => fetch(u, { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).catch(() => null); let d = await get("/api/calls"); live = !!d; d ??= D || (await get(RAW + "dashboard/data/calls.json")); if (!d) { $("title").textContent = "EMI Reminder Desk"; return stamp(); }
  const old = D, ids = new Set(old?.calls.map((c) => c.id)), add = old ? d.calls.filter((c) => !ids.has(c.id)) : []; D = d; fresh = new Set(add.map((c) => c.id)); stamp();
  if (!old || JSON.stringify(old.calls) !== JSON.stringify(d.calls)) { route()[0] === "calls" && old ? rows() : draw(); }
  if (add.length) { const c = add[0]; $("toast").innerHTML = `New call: ${who(c)}, ${O[c.outcome].toLowerCase()}<a href="#/call/${esc(c.id)}">Open</a>`; $("toast").style.display = "block"; setTimeout(() => ($("toast").style.display = "none"), 9000); }
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("button"), r = e.target.closest("tr[data-go]");
  if (b?.dataset.span) { period = b.dataset.span; draw(); } else if (b?.dataset.called) { const i = b.dataset.called; if (called[i]) delete called[i]; else called[i] = 1; try { localStorage.called = JSON.stringify(called); } catch {} draw(); }
  else if (b?.id === "csv") { const cell = (x) => { const s = String(x ?? ""); return '"' + (/^[=+\-@]/.test(s) ? "'" + s : s).replace(/"/g, '""') + '"'; }, a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + [["Time", "Borrower", "Loan ID", "Result", "Reason", "Date agreed", "Amount agreed", "Link amount", "Seconds", "Cost in rupees"], ...found().map((c) => [at(c.time), c.name || "Not verified", c.loan_id, O[c.outcome], c.reason, c.promise?.date, c.promise?.amount, c.link?.amount, c.seconds, c.cost_inr])].map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" })); a.download = "emi-calls.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); }
  else if (r && !e.target.closest("a")) location.hash = "/" + r.dataset.go;
});
document.addEventListener("input", (e) => { if (e.target.id === "q") { q = e.target.value; rows(); } if (e.target.id === "kind") { kind = e.target.value; rows(); } });
addEventListener("hashchange", () => { const [p, id] = route(); if (p === "calls" && (id === "" || Object.hasOwn(O, id))) kind = id || "all"; draw(); scrollTo(0, 0); });
{ const [p, id] = route(); if (p === "calls" && Object.hasOwn(O, id)) kind = id; }
load(); setInterval(() => { if (!document.hidden) load(); }, 15000);
