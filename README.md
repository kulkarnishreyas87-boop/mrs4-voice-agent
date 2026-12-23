# Voice agent for Bajaj Finance EMI reminders

The agent calls a borrower, verifies them, says what is due, and records a payment date or creates a payment link. It hands over to a human for a dispute, hardship or a request for a person.

Student case study on a mock API with mock data. Not affiliated with Bajaj Finance.

- **Bolna agent ID:** [fill]
- **Talk to it:** https://asha-emi-desk.vercel.app/call
- **Call dashboard:** https://asha-emi-desk.vercel.app
- **Pitch deck:** https://docs.google.com/presentation/d/15rt0ehRMEMXAXYW8ex52B900WptL1me38XKY2-hjKL8/edit?usp=sharing

## Architecture

```mermaid
flowchart LR
  C[Caller<br/>phone or web] <--> B[Bolna<br/>call and turn-taking]
  B --> S[Speech to text]
  S --> L[Language model<br/>prompt and rules]
  L --> T[Text to speech]
  T --> B
  L -- custom functions --> A[Mesa Sandbox API<br/>verify loan, record promise,<br/>create payment link]
  L -- transfer rule --> H[Says why, then call ends]
```

## What is in this repo

| Path | What it holds |
| - | - |
| `docs/prompt.md` | Welcome message, prompt and transfer rule, as pasted in Bolna |
| `docs/tools/bajaj/` | Tool JSON, with a placeholder key |
| `specs/` | Short source for each tool |
| `evals/` | API checks and call scenarios |
| `results/` | Test and latency results |
| `docs/one-pager.md` | Latency, cost and business case |

## Setup

1. Install Node 20 or later. There are no packages to install.
2. Copy `.env.example` to `.env` and fill in the keys.
3. Run `node scripts/api-test.mjs bajaj` to check the API.
4. Run `node scripts/build-tools.mjs bajaj` and paste each file from `build/bajaj/` into Bolna: Tools, Write manually.
5. Paste the text from `docs/prompt.md` into the Agent tab, then save.

## Test log

[Pass rate, then the table from evals/calls.csv, including failures.]

## Known limits

See `docs/one-pager.md`.
