# Product brief: Bajaj Finance EMI reminder agent
Method: ECC `product-lens`, modes 1 (diagnostic) and 4 (prioritisation). 23 December 2026.

## Position
**Let the agent take the easy reminder calls, so your people can help the borrowers in trouble.**

## Diagnostic
1. **Who is it for?** Buyer: head of customer support. User: a borrower with an EMI due or just missed.
2. **What is the pain?** Three kinds of borrower get the same call:
   - Forgot (Sanjay): needs a date and a link. Automate.
   - Short of money (Manoj, part payment): needs a flexible date. Automate, with a read-back.
   - In trouble or disputing: needs a person. Never automate.
3. **Why now?** RBI's new recovery conduct rules start on 1 January 2027.
4. **Ten-star version:** calls at the hour each borrower usually answers, in their language, already knowing what they said last time.
5. **Smallest proof:** English and Hindi, three tools, a spoken transfer, no action before a clear yes.
6. **Not building:** negotiation, discounts, penalties, hard collections, a dashboard.
7. **How do we know it works?** Cost per result. A result is a recorded date or a payment link.

## Cost per answered call
Human: Rs 19.9 (Rs 35,000 a month from the Phase 1 class deck; 80 calls a day and 22 days are estimates).
Agent: Rs 15.1, made of Rs 11.1 for two minutes on Bolna and Rs 4.0 for the 1 in 5 calls passed to a human.
Saving: Rs 4.8, or 24%.

Cross-check: the Phase 1 class example has an agent getting 40% promises against 45% for people. That is 89% of the human rate, above our 80% bar. It puts cost per promise at Rs 35 against Rs 57. It also bills unanswered calls; Bolna docs say those are free, so check the first real bill.

## When it stops paying
| Assumption today | Saving disappears when |
| - | - |
| 20% of calls go to a human | Above 44% |
| 2-minute call | Above 2.9 minutes |
| Gets as many results as a human | Below 76% of the human result rate |

## Hard questions to expect
- **"We already have bots at one-third of human cost."** By our estimates this agent costs over half of a human call before transfers, so it is not cheaper than that. Aim it at reminder calls people still make, and win on safe behaviour.
- **"Why would a borrower give a stranger their date of birth?"** This call can look like a scam. The agent should say it is fine not to share it and to contact Bajaj Finance directly.
- **"Who knows their loan ID by heart?"** Few people. The case rules require it, so the agent should wait or offer a call back. In production, test the registered number plus date of birth with compliance.

## Priorities (impact x confidence / effort)
| Work | Score | Decision |
| - | - | - |
| Add the break-even limits to slide 8 | 4 x 5 / 1 = 20 | Done |
| Handle "is this a scam?" and "I don't have my loan ID" | 4 x 4 / 1 = 16 | Written, not tested |
| Test Hindi switching by voice | 5 x 4 / 2 = 10 | First voice test |
| Create the agent and run all test cases | 5 x 5 / 3 = 8.3 | Must do, whatever the score |
| Pull date, amount and outcome from each call | 3 x 4 / 2 = 6 | If time allows |
| Dashboard or a third language | 2 x 3 / 5 = 1.2 | Skip |

## Pilot
Four weeks. Start with EMIs that are not due yet, then add overdue ones. Split 4,000 answered calls evenly between the agent and people, with a similar mix of borrowers.
Go if the agent's cost per result is lower, it gets at least 80% of the human result rate, and there is no privacy breach.

## Verdict
**Go**, for a pilot only. Stop if a loan detail reaches the wrong person, or a promise is recorded without a yes.
