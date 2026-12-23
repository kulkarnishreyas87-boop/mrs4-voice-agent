// Builds the full Bolna agent from docs/prompt.md and specs/bajaj.json.
//   node scripts/create-agent.mjs                 write build/agent.json only (no network)
//   node scripts/create-agent.mjs --create        create the agent, needs BOLNA_API_KEY in .env
// Optional in .env: HUMAN_PHONE=+91XXXXXXXXXX adds Transfer Call.
import fs from "node:fs";
import path from "node:path";
import { ROOT, env, need } from "./env.mjs";

const md = fs.readFileSync(path.join(ROOT, "docs/prompt.md"), "utf8").replace(/\r/g, "");
const section = (name) => {
  const part = md.split(/^# /m).find((p) => p.startsWith(name + "\n"));
  if (!part) throw new Error(`Section "${name}" not found in docs/prompt.md`);
  return part.slice(name.length).trim();
};
const after = (text, label) => {
  const at = text.indexOf(label);
  if (at < 0) throw new Error(`"${label}" not found in docs/prompt.md`);
  return text.slice(at + label.length).trim().split("\n")[0].trim();
};
const welcome = section("Welcome message");
const system = section("System prompt");
const transferText = section("Transfer Call tool");
const en = after(welcome, "English:"), hi = after(welcome, "Hindi:");

const dir = path.join(ROOT, "docs/tools/bajaj");
const tools = [], tools_params = {};
for (const f of fs.readdirSync(dir).sort()) {
  const { value, ...tool } = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
  tools.push(tool);
  tools_params[tool.name] = { ...value, api_token: `Bearer ${need("MESA_API_KEY")}` };
}
if (env.HUMAN_PHONE) {
  tools.push({
    name: "transfer_call_human", key: "transfer_call",
    description: after(transferText, "Description:"),
    pre_call_message: { en: after(transferText, "Pre-tool message, English:"), hi: after(transferText, "Pre-tool message, Hindi:") },
    parameters: { type: "object", properties: { call_sid: { type: "string", description: "unique call id" } }, required: ["call_sid"] },
  });
  tools_params.transfer_call_human = {
    method: "POST", url: null, api_token: null,
    param: JSON.stringify({ call_transfer_number: env.HUMAN_PHONE, call_sid: "%(call_sid)s" }),
  };
}

const voice = (language) => ({
  provider: "sarvam", stream: true, buffer_size: 150, audio_format: "wav",
  provider_config: { voice: "Priya", voice_id: "priya", model: "bulbul:v3", language, speed: 1.0 },
  fallbacks: [{ provider: "elevenlabs", provider_config: { voice: "Angelica", voice_id: "IkSv4tkouLJ6kYsQA7XD", model: "eleven_flash_v2_5" } }],
});
const stt = {
  en: { provider: "deepgram", model: "nova-3", language: "en", stream: true, encoding: "linear16", sampling_rate: 16000, endpointing: 250,
        keywords: "Bajaj Finance,EMI,loan ID,LN", fallbacks: [{ provider: "sarvam", model: "saaras:v4" }] },
  hi: { provider: "sarvam", model: "saaras:v4", language: "hi", endpointing: 250, fallbacks: [{ provider: "deepgram", model: "nova-3" }] },
};

const body = {
  agent_config: {
    agent_name: "Asha - Bajaj Finance EMI reminder",
    agent_welcome_message: en,
    agent_type: "other",
    calling_guardrails: { call_start_hour: 8, call_end_hour: 19 },
    tasks: [{
      task_type: "conversation",
      toolchain: { execution: "sequential", pipelines: [["transcriber", "llm", "synthesizer"]] },
      tools_config: {
        llm_agent: { agent_type: "simple_llm_agent", agent_flow_type: "streaming",
          llm_config: { provider: "openai", model: "gpt-4.1-mini", max_tokens: 300, temperature: 0.2,
            fallbacks: [{ provider: "azure", model: "azure/gpt-4.1-mini" }] } },
        synthesizer: voice("en"),
        transcriber: stt.en,
        input: { provider: "plivo", format: "wav" },
        output: { provider: "plivo", format: "wav" },
        api_tools: { tools, tools_params },
        multilingual_config: {
          enabled: true, active_language: "en", language_switch_trigger: "requested_or_auto_detected",
          languages: {
            en: { transcriber: stt.en, synthesizer: voice("en"), system_prompt: system, welcome_message: en },
            hi: { transcriber: stt.hi, synthesizer: voice("hi"), welcome_message: hi,
              system_prompt: system + "\n\n## Language now\nThe borrower is speaking Hindi. Reply in simple Hindi, in Devanagari script." },
          },
        },
      },
      task_config: {
        hangup_after_silence: 10, hangup_after_LLMCall: true, call_cancellation_prompt: section("Hangup prompt"),
        number_of_words_for_interruption: 2, call_terminate: 300, noise_cancellation_level: 85,
        trigger_user_online_message_after: 6,
      },
    }],
  },
  agent_prompts: { task_1: { system_prompt: system } },
};

fs.mkdirSync(path.join(ROOT, "build"), { recursive: true });
fs.writeFileSync(path.join(ROOT, "build/agent.json"), JSON.stringify(body, null, 2));
console.log(`build/agent.json written: ${tools.length} tools, prompt ${system.split(/\s+/).length} words, transfer ${env.HUMAN_PHONE ? "on" : "OFF (set HUMAN_PHONE)"}`);

if (process.argv.includes("--create")) {
  const res = await fetch("https://api.bolna.ai/v2/agent", {
    method: "POST",
    headers: { Authorization: `Bearer ${need("BOLNA_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  console.log(res.status, await res.text());
  if (!res.ok) process.exit(1);
  console.log("Put agent_id in .env as BOLNA_AGENT_ID, then check all tools in the dashboard.");
}
