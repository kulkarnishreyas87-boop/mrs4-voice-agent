// Builds docs/component-map.html: two swimlane maps in the same format as the Aangan Studio map.
import fs from "node:fs";
import path from "node:path";
import { ROOT } from "./env.mjs";
const COLS = ["Trigger", "Input", "Context", "Processing", "AI", "Output"];
const tint = ["#e8f0fb", "#fdf6dc", "#e6f5ea", "#fbe6ef", "#e3f4f2", "#fff0e0", "#e9e7f8", "#edf5dc"];
const edge = ["#3b73c9", "#a87e10", "#2f9a52", "#cf3f7c", "#17897f", "#c94d08", "#6a5ac8", "#5f8f1a"];
const COLS2 = ["Trigger", "Input", "Context", "AI", "Processing", "Output"];
const map = (id, first, rows, cols = COLS) => `<div class="scroll"><div class="map" id="${id}"><div class="h">${first}</div>${cols.map((c) => `<div class="h">${c}</div>`).join("")}
${rows.map(([name, sub, boxes], i) => `<div class="actor">${name}<small>${sub}</small></div>` + cols.map((c) => `<div class="cell" style="background:${tint[i % 8]}">${boxes[c] ? `<div class="box" id="${boxes[c][0]}" style="border-color:${edge[i % 8]}">${boxes[c][1]}</div>` : ""}</div>`).join("")).join("\n")}
<svg class="wires" aria-hidden="true"></svg></div></div>`;

const system = [
  ["Support team", "(Human)", { Trigger: ["s1", "Starts a reminder call, 8 AM to 7 PM. In the demo, the grader opens a web call."] }],
  ["Borrower", "(Or whoever answers)", { Input: ["b1", "Answers in English or Hindi. It may be a spouse or parent."], Output: ["b2", "Hears a noted date, a link and its expiry, that nothing is due, or a transfer."] }],
  ["Bolna", "(Voice and phone)", { Input: ["v1", "<b>Speech to text.</b> Deepgram for English, Sarvam for Hindi. Each backs up the other."], Output: ["v2", "<b>Text to speech.</b> One Sarvam voice, Priya, in both languages. ElevenLabs is the backup."] }],
  ["GPT-4.1 mini", "(Decision layer)", { Context: ["g0", "<b>The prompt:</b> case rules, call steps and today’s date."], AI: ["g1", "<b>Each turn:</b> works out what was said, asks one question, and picks a tool or a transfer. It uses only what the tools return."] }],
  ["Loan API", "(Mesa sandbox)", { Context: ["a0", "Loan record: name, EMI, due date and status."], Processing: ["a1", "<b>verify_loan.</b> Loan details come back only if the loan ID and date of birth match. The result returns to the model."], Output: ["a2", "<b>record_promise_to_pay</b> or <b>send_payment_link</b>, only after a clear yes. It refuses paid loans and dates after 4 January."] }],
  ["Colleague", "(Human)", { Output: ["h1", "<b>Transfer.</b> The agent says why it is transferring, then the call ends. Joining a real person comes with the pilot."] }],
  ["Call History", "(Bolna)", { Output: ["r1", "Every call, transferred or not: transcript, tool calls, delay and cost."] }],
  ["Head of support", "(Human)", { Output: ["m1", "Reviews calls, owns the script, and decides go or no-go on cost per result."] }],
];
const e = [["s1", "b1", "e"], ["b1", "v1", "d"], ["v1", "g1", "low"], ["g0", "g1", "e"], ["g1", "v2", "e"], ["v2", "b2", "u"], ["b2", "b1", "back", "next turn"], ["a0", "a1", "e"], ["g1", "a1", "dl", "verify first"], ["g1", "a2", "dr", "after yes"], ["g1", "h1", "dr"], ["h1", "r1", "d"], ["r1", "m1", "d"]];

const R = (k, name, sub, cells) => [name, sub, Object.fromEntries(COLS.map((c, i) => cells[i] ? [c, [`route-${k}${i}`, cells[i]]] : null).filter(Boolean))];
const routes = [
  R("n", "Not the borrower", "(End)", ["“I am his wife. He is not home.”", "A better time to call.", "Rule 2: share nothing about a loan.", "No tool.", "Spots that this is someone else.", "Thanks them and ends. Never says a call back is booked."]),
  R("d", "Doubts the call", "(End or go on)", ["“Is this a scam?”", "Nothing more, unless they choose to go on.", "Sharing details is optional.", "No tool.", "Hears doubt and does not push.", "Points to the official app or website."]),
  R("f", "Details don’t match", "(End)", ["Wrong date of birth.", "The date of birth, once more.", "Rule 1: no amount before verified.", "<b>verify_loan</b> returns verified: false.", "Allows one more try, then stops.", "After a second failure, ends politely with no detail shared."]),
  R("p", "Already paid", "(End)", ["The EMI is already paid (Rekha).", "Loan ID and date of birth.", "Rule 6: ask for nothing.", "<b>verify_loan</b> returns paid.", "Checks the details before saying anything.", "Thanks her. No promise and no link."]),
  R("l", "Pay later", "(Promise)", ["“I’ll pay on the 28th.”", "Date and amount.", "23 December to 4 January. Not above the EMI.", "<b>record_promise_to_pay</b>, after the read-back.", "Turns words into a date, reads it back, waits for a clear yes.", "Confirms the noted date."]),
  R("k", "Pay now", "(Link)", ["“Send me a link.”", "The amount, confirmed.", "Link valid till 31 December.", "<b>send_payment_link</b>, after a clear yes.", "Checks the yes is clear.", "Says the amount and expiry. Never reads the link or claims it was sent."]),
  R("h", "Hardship or dispute", "(Human)", ["“I lost my job”, “I never took this loan”, or “let me talk to a person”.", "Nothing more.", "Rule 8: no pressure.", "No tool. The call ends by itself.", "Shows care, says it is transferring, and says why.", "The borrower knows a colleague is next. No payment date asked for."]),
  R("t", "Tool fails", "(Human)", ["A tool is called on any route.", "Details already given.", "Rule 4: never invent data.", "The API gives an error or no reply.", "Waits for the result. Never guesses it.", "Says the system isn’t responding and offers a person."]),
];
const e2 = routes.flatMap(([, , b]) => { const ids = COLS2.map((c) => b[c][0]); return ids.slice(1).map((x, i) => [ids[i], x, "e"]); });

const html = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bajaj EMI Agent Component Maps</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600&display=swap"><style>
body{background:#f6f7f9;color:#14213a;font-family:'IBM Plex Sans',system-ui,sans-serif;margin:0;padding:24px 16px 40px;font-size:14px;line-height:1.45}
.wrap{max-width:1380px;margin:0 auto}h1{font-size:24px;margin:0 0 4px}h2{font-size:19px;margin:32px 0 4px}.sub{color:#4b5668;margin:0 0 16px;max-width:90ch}
.scroll{overflow-x:auto;border-radius:8px;border:1px solid #c9d0dc}.map{position:relative;display:grid;grid-template-columns:132px repeat(6,minmax(180px,1fr));min-width:1280px}
.h{background:#14213a;color:#f2f5fa;font-weight:600;text-align:center;padding:13px 6px;font-size:13px;letter-spacing:.04em;text-transform:uppercase}
.actor{background:#14213a;color:#f2f5fa;font-weight:600;display:flex;flex-direction:column;justify-content:center;text-align:center;padding:10px 8px;border-top:1px solid #c9d0dc}.actor small{font-weight:400;font-size:12px;opacity:.85}
.cell{display:flex;align-items:center;padding:16px 14px;min-height:64px;border-left:1px dashed #c9d0dc}
.box{position:relative;z-index:2;width:100%;box-sizing:border-box;background:#fff;border:2px solid;border-radius:8px;padding:9px 10px;font-size:13px;line-height:1.38;text-align:center}
.wires{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.wires path{fill:none;stroke:#14213a;stroke-width:1.5;stroke-dasharray:5 4}.wires polygon{fill:#14213a}
.wires .loop{stroke:#b3261e}.wires polygon.loop{fill:#b3261e;stroke:none}.wires text{font-size:12px;font-weight:600;fill:#b3261e;paint-order:stroke;stroke:#fff;stroke-width:4px}
</style></head><body><div class="wrap"><h1>Bajaj Finance EMI reminder agent: component maps</h1>
<p class="sub">Case study with mock data. This is the design to build. The loan API is tested; the voice agent is not live yet.</p>
<h2>Map 1: the whole system</h2><p class="sub">Who does what on one call, from the first ring to the review.</p>${map("m1map", "Actor", system)}
<h2>Map 2: every route a call can take</h2><p class="sub">Read each row from left to right.</p>${map("m2map", "Route", routes, COLS2)}</div>
<script>
var maps={m1map:${JSON.stringify(e)},m2map:${JSON.stringify(e2)}};
function draw(){Object.keys(maps).forEach(function(id){var m=document.getElementById(id),s=m.querySelector("svg"),q=m.getBoundingClientRect(),o="";
s.setAttribute("viewBox","0 0 "+q.width+" "+q.height);
function B(i){var r=document.getElementById(i).getBoundingClientRect();return{l:r.left-q.left,r:r.right-q.left,t:r.top-q.top,b:r.bottom-q.top,x:(r.left+r.right)/2-q.left,y:(r.top+r.bottom)/2-q.top,h:r.height}}
maps[id].forEach(function(e){var a=B(e[0]),b=B(e[1]),t=e[2],k=t==="back"?' class="loop"':"",P,x,y,d,lx,ly;
if(t==="d"){P=[[a.x,a.b],[b.x,b.t]];d="d"}else if(t==="u"){P=[[a.x,a.t],[b.x,b.b]];d="u"}
else if(t==="back"){P=[[a.l,a.y],[b.r,b.y]];d="l";lx=(a.l+b.r)/2;ly=a.y-7}
else if(t==="dr"){P=[[a.x,a.b],[a.x,b.y],[b.l,b.y]];d="r";lx=a.x+38;ly=b.y-7}
else if(t==="dl"){P=[[a.x,a.b],[a.x,b.y],[b.r,b.y]];d="l";lx=a.x-44;ly=b.y-7}
else if(t==="low"){y=b.t+8;P=[[a.x,a.b],[a.x,y],[b.l,y]];d="r"}
else{x=(a.r+b.l)/2;P=[[a.r,a.y],[x,a.y],[x,b.y],[b.l,b.y]];d="r"}
var z=P[P.length-1],X=z[0],Y=z[1],p={r:[[-8,-4],[-8,4]],l:[[8,-4],[8,4]],d:[[-4,-8],[4,-8]],u:[[-4,8],[4,8]]}[d];
o+="<path"+k+' d="M'+P.map(function(v){return v.join(",")}).join(" L")+'"/><polygon'+k+' points="'+X+","+Y+" "+p.map(function(v){return(X+v[0])+","+(Y+v[1])}).join(" ")+'"/>';
if(e[3])o+='<text text-anchor="middle" x="'+lx+'" y="'+ly+'">'+e[3]+"</text>"});s.innerHTML=o})}
addEventListener("resize",draw);if(document.fonts)document.fonts.ready.then(draw);draw();
</script></body></html>`;
fs.writeFileSync(path.join(ROOT, "docs/component-map.html"), html);
console.log("docs/component-map.html written");
