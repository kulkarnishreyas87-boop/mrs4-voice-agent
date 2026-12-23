# Nine Checks and Five Pre-Build Decisions
Bajaj Finance EMI reminder agent. 23 December 2026. Same framework as the Aangan Studio case.
Numbers marked (estimate) are ours, not the lender's.

## The Nine Checks

### Kill switches: any No means don't build it
| # | Check | Verdict | Evidence |
| - | - | - | - |
| 01 | Problem real? | **YES** | The case says lenders make these calls at very high volume, every month, and that a careless call harms both sides. *Gap: no public count of reminder calls, so our 1 lakh a month is an estimate.* |
| 02 | Workflow repeated? | **YES** | Same steps on every call: greet, verify, say what is due, get a date or a link. It repeats around each due date. |
| 03 | Input available? | **YES, with gaps** | The loan API returns the EMI, due date and status, and passed 18 of 18 checks. *Gaps: nothing saves a call-back time, nothing shows the payment link was delivered, and few borrowers know their loan ID by heart.* |

### Sizing: any No means build something smaller
| # | Check | Verdict | Evidence |
| - | - | - | - |
| 04 | Output valuable? | **YES** | The borrower leaves with a noted date or a payment link. The lender gets a clear next step. |
| 05 | Impact measurable? | **YES, once we have a baseline** | Cost per result, where a result is a recorded date or a link. The case gives no baseline, so half the pilot calls stay with people. |
| 08 | ROI worth it? | **YES, but thin** | Rs 15.1 against Rs 19.9 per answered call, 24% less (estimate). It disappears above 44% transfers, above 2.9 minutes, or below 76% of human results. It does not beat the bots Bajaj already runs on price. |

### Boundary: any No means put a human exactly here
| # | Check | Verdict | Where the human sits |
| - | - | - | - |
| 06 | Failure risk OK? | **YES for reminders. NO for hardship and disputes** | A wrong date can be corrected. A loan detail told to the wrong person cannot be taken back. |
| 07 | Judgment protected? | **YES** | Job loss, illness, a dispute, anger, or no date by 4 January goes to a person at once. |
| 09 | Owner clear? | **YES for a recorded promise. NO for changing loan terms** | The borrower says yes and the head of customer support owns the script. Nobody could answer for terms an agent agreed by itself. |

## The Cut
**Tempting:** let the agent finish every call alone, including borrowers who cannot pay.
**Killed by:** checks 06, 07 and 09.
**Built instead:** the agent handles verification, reminders, dates and links. Hardship and disputes go to a person, with no payment date asked for.

**Verdict: build it, as a pilot, with that boundary.**

## The Five Pre-Build Decisions

### 1. Outcome: what must change in the world?
A borrower who can pay leaves the call with a date or a link. A borrower who cannot pay reaches a person. No loan detail reaches anyone else.

### 2. Baseline: today, in numbers
| Measure | Value | Status |
| - | - | - |
| Human cost per answered call | Rs 19.9 | Estimate, from Rs 35,000 a month in the Phase 1 class deck |
| Promises per answered call, people | 45% | Class deck example, not Bajaj data |
| Promises per answered call, AI | 40% | Class deck example, not Bajaj data |
| Our agent's delay, cost and pass rate | Not known | Measure on real calls today |

### 3. Workflow change: who does what
| Step | Owner | Why |
| - | - | - |
| Match loan ID and date of birth | Loan API | Must be exact |
| Understand speech, date words and language | AI | Language work |
| Check the promise date is allowed | Loan API, with the prompt | Must be exact |
| Check the amount is not above the EMI | Prompt only | The API accepts more. Fix on the server before launch |
| Hardship, disputes, requests for a person | Human | Judgment |
| Script, calling hours, reviews | Head of customer support | Accountability |

### 4. Measurement plan
| Measure | Target |
| - | - |
| Loan details shared before verification | 0 |
| Actions saved without a clear yes | 0 |
| Test cases passed | 25 of 25. Report failures honestly |
| Borrower stops, agent speaks | Report median and worst |
| Pilot: results against people | At least 80% of the human rate |
| Pilot: cost per result | Lower than the human group |

### 5. Kill criterion: when to stop and change course
| Trigger | Action |
| - | - |
| Any loan detail shared before verification, or any save without a yes | Stop other work. Fix and rerun the core cases |
| Hindi auto-switch still fails after 2 fixes | Switch language only when the borrower asks |
| A backup provider blocks agent creation | Remove it. A working agent comes first |
| A loan tool is missing after creation | Paste it by hand from the case pack |
| Pilot results fall below 76% of the human rate | Stop. The saving is gone |

## Ready to build?
| Item | Status |
| - | - |
| Loan API, prompt, tools, 25 test cases | Ready |
| Bolna key in `.env` | **Missing** |
| Transfer | Ready: the agent says why it is transferring, then the call ends. No one is connected in this build |
| Bolna credits | **Waiting for Mesa** |
