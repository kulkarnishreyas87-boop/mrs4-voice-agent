# Voice agent for [COMPANY] (MRS #4)

[One sentence: who calls, what the agent gets done, and when a human takes over.]

- **Bolna agent ID:** [fill]
- **Talk to it:** [call link]
- **Pitch deck:** [link]

## Architecture

```mermaid
flowchart LR
  C[Caller<br/>phone or web] <--> B[Bolna<br/>call and turn-taking]
  B --> S[Speech to text]
  S --> L[Language model<br/>prompt and rules]
  L --> T[Text to speech]
  T --> B
  L -- custom functions --> A[Mesa Sandbox API<br/>verify, look up, write]
  A --> N[Telegram message]
  L -- transfer rule --> H[Human agent]
```

## What is in this repo

| Path | What it holds |
| - | - |
| `docs/prompt-[domain].md` | Welcome message and prompt, as pasted in Bolna |
| `docs/tools/[domain]/` | Tool JSON, with a placeholder key |
| `specs/` | Short source for each tool |
| `evals/` | API checks and call scenarios |
| `results/` | Test and latency results |
| `docs/one-pager.md` | Latency, cost and business case |

## Setup

1. Install Node 20 or later. There are no packages to install.
2. Copy `.env.example` to `.env` and fill in the keys.
3. Run `node scripts/api-test.mjs [domain]` to check the API.
4. Run `node scripts/build-tools.mjs [domain]` and paste each file from `build/[domain]/` into Bolna: Tools, Write manually.
5. Paste the text from `docs/prompt-[domain].md` into the Agent tab, then save.

## Test log

[Pass rate, then the table from evals/[domain]-calls.csv, including failures.]

## Known limits

[Name them plainly.]
