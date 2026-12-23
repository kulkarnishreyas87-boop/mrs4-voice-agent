// Bolna posts here when a call changes. We trust only the call ID, and read the call back from Bolna before emailing.
import { AGENT, bolna, load, callMail, send } from "./_mail.mjs";
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { id, status } = req.body || {};
  if (status !== "completed") return res.status(200).json({ skipped: "not finished" });
  if (!/^[0-9a-f-]{36}$/i.test(id || "")) return res.status(200).json({ skipped: "no call id" });
  try {
    const raw = await bolna(`/v2/agent/${AGENT}/executions?page_number=1&page_size=50`).then((j) => j.data.find((c) => c.id === id));
    if (!raw || raw.status !== "completed" || Date.now() - Date.parse(raw.created_at) > 6 * 36e5) return res.status(200).json({ skipped: "not a recent call of this agent" });
    return res.status(200).json({ email: await send(callMail(await load(raw)), `call-${id}`) });
  } catch (e) { console.error("call-ended", e.message); return res.status(500).json({ error: "not sent" }); }
}
