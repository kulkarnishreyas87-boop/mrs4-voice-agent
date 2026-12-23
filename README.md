# Voice agent for Bajaj Finance EMI reminders

The agent calls a borrower, verifies them, says what is due, and records a payment date or creates a payment link. It hands over to a human for a dispute, hardship or a request for a person.

Student case study on a mock API with mock data. Not affiliated with Bajaj Finance.

- **Bolna agent ID:** 9c40392f-9311-49d4-bff2-3ad020024161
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
  B -- call finished --> M[Vercel function<br/>emails the manager]
```

## What is in this repo

| Path | What it holds |
| - | - |
| `docs/prompt.md` | Welcome message, prompt and transfer rule, as pasted in Bolna |
| `docs/tools/bajaj/` | Tool JSON, with a placeholder key |
| `specs/` | Short source for each tool |
| `evals/` | API checks and call scenarios |
| `results/` | Test and latency results |
| `dashboard/` | Call page, dashboard, and the email after each call and once a day |
| `docs/one-pager.md` | Latency, cost and business case |

## Setup

1. Install Node 20 or later. There are no packages to install.
2. Copy `.env.example` to `.env` and fill in the keys.
3. Run `node scripts/api-test.mjs bajaj` to check the API.
4. Run `node scripts/build-tools.mjs bajaj` and paste each file from `build/bajaj/` into Bolna: Tools, Write manually.
5. Paste the text from `docs/prompt.md` into the Agent tab, then save.
6. For the emails, set `BOLNA_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM` and `MANAGER_EMAIL` in Vercel. `node scripts/test-emails.mjs` checks them without sending.

## Test log

- **Real calls:** 8 of the 27 cases in [evals/calls.csv](evals/calls.csv) have been run: 6 pass, 2 fail. The failures are a caller who said they were not the customer and still heard the EMI, and a wrong Hindi word for the 31st. The prompt has been changed for both. Neither has been re-tested on a call yet.
- **Text rehearsals:** 62 of 66 passed on the first run, with a stand-in language model and the real loan API. These do not test voice, delay or noise. See `scripts/simulate.mjs`.

## Known limits

See `docs/one-pager.md`.
