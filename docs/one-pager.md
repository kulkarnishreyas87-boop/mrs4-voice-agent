# One-page note: Bajaj Finance EMI reminder agent

## Latency (real calls, from Bolna)
| Hop | Median | Worst |
| - | - | - |
| Speech to text | 0.05 s | 0.24 s |
| Language model, first word | 0.45 s | 1.13 s |
| Voice, first audio | 0.18 s | 0.79 s |
| **Words transcribed to agent speaks** | **0.92 s** | **2.51 s** |

Thirteen calls on 23 December 2026, 11:56 to 13:22 IST. The last row comes from log times over 86 replies without a tool call. The borrower also waits for the pause that ends their turn, set to 0.25 s. Slowest hop: the language model. No speed change made yet.
The loan API itself replied in about 50 ms in direct tests (see `results/bajaj-api.json`).

## Cost
| Item | Value | Source |
| - | - | - |
| Average call length | 1 min 32 s | Bolna Call History |
| Bolna rate per minute | about $0.055 | Worked out from the bills |
| Cost per call | ₹9.2 ($0.099) | Thirteen calls, ₹119.9 in total, at ₹92.8 a dollar |
| Share of calls solved with no human | 5 of 13 | Two dates, two links, one already paid. The rest were awkward on purpose: 4 rightly stopped, 1 passed to a person, 1 silent, 2 identity failures (fixed and re-tested) |
| **Cost per resolved call** | **₹24.0** | Total cost / 5. Not a forecast: most test calls were meant to break the agent. The pilot must measure this |
| Human cost per call | ₹19.9 | Estimate: ₹35,000 a month, 80 calls a day, 22 days |

## Business case
Buyer: head of customer support. Monthly saving = calls x share solved x human cost - calls x agent cost.

## What did not work
- After noting a payment for 28 December, the agent said nothing else was due. That was false. The prompt now bans it unless the EMI is paid.
- In Hindi, it said "इकट्ठा दिसंबर" instead of "इकतीस दिसंबर" for the 31st. The prompt now lists the date words.
- A caller said they were not the customer, was refused twice, then gave the loan ID and date of birth and heard the EMI. Now the first "no" locks the call, and the agent also checks the caller's name.
- The first name check was too loose: a single name heard as "Rakar" passed as "Rekha". It now needs a first name and a surname that both match.
- After a Hindi call was finished, the agent asked "anything else?" again instead of saying goodbye. The prompt now closes on a thank you.
- In a later call, the agent said goodbye but stayed on the line. The prompt never told it to use the end-call action. Now it must, every time it says goodbye or transfers. This fix has only been rehearsed in text.
- Repeat calls passed for the identity lock, the full-name check and the Hindi date. The "nothing else due" and closing fixes have only passed in text rehearsal.

## Known limits
- The payment link is created, but this sandbox does not show it being delivered to the borrower.
- Someone who lies about their name and knows the loan ID and date of birth still passes. A code sent to the registered phone would close this. In one call a husband did, and heard the EMI status before saying who he was.
- The API accepts an amount above the EMI, so only the prompt guards against it.
- The promise and link endpoints do not ask for proof of verification. In production the server should enforce it.
