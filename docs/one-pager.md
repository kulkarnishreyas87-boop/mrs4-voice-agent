# One-page note: Bajaj Finance EMI reminder agent

## Latency (real calls, from Bolna)
| Hop | Median | Worst |
| - | - | - |
| Speech to text | | |
| Language model, first word | | |
| Voice, first audio | | |
| **Borrower stops to agent speaks** | | |

Calls measured: [n]. Slowest hop: [hop]. What I changed: [change, before, after].
The loan API itself replied in about 50 ms in direct tests (see `results/bajaj-api.json`).

## Cost
| Item | Value | Source |
| - | - | - |
| Average call length | | Bolna Call History |
| Bolna rate per minute | | Agent header |
| Cost per call | | |
| Share of calls solved with no human | | Test log |
| **Cost per resolved call** | cost per call / share solved | |
| Human cost per call | | [source, or "estimate"] |

## Business case
Buyer: head of customer support. Monthly saving = calls x share solved x human cost - calls x agent cost.

## What did not work
[real examples from testing]

## Known limits
- The payment link is created, but this sandbox does not show it being delivered to the borrower.
- The API accepts an amount above the EMI, so only the prompt guards against it.
- The promise and link endpoints do not ask for proof of verification. In production the server should enforce it.
