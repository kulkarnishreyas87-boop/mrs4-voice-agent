// Vercel runs this every day after 7 PM India time. It covers the 24 hours up to 7 PM, and sends once a day.
import { AGENT, bolna, load, dailyMail, send } from "./_mail.mjs";
export default async function handler(req, res) {
  const ist = new Date(Date.now() + 5.5 * 36e5), hour = ist.getUTCHours();
  if (hour !== 19 && hour !== 20) return res.status(200).json({ skipped: "runs after 7 PM India time" });
  const date = ist.toISOString().slice(0, 10), end = Date.parse(`${date}T19:00:00+05:30`), start = end - 864e5;
  try {
    const raw = []; for (let page = 1, more = true; more && page <= 20; page++) { const j = await bolna(`/v2/agent/${AGENT}/executions?page_number=${page}&page_size=50`); raw.push(...j.data); more = j.has_more; }
    const today = raw.filter((c) => { const t = Date.parse(c.created_at); return c.status === "completed" && Number(c.conversation_duration) > 0 && t >= start && t < end; });
    const calls = (await Promise.all(today.map(load))).sort((a, b) => (a.time < b.time ? -1 : 1));
    return res.status(200).json({ calls: calls.length, email: await send(dailyMail(calls, end), `daily-${date}`) });
  } catch (e) { console.error("daily", e.message); return res.status(500).json({ error: "not sent" }); }
}
