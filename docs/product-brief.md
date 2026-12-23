# Product brief: Bajaj Finance EMI reminder agent
Method: ECC `product-lens`, modes 1 (diagnostic) and 4 (prioritisation). 23 December 2026.

## Position
**The agent clears the easy reminder calls safely, so people can spend their time on borrowers in trouble.**

## Diagnostic
1. **Who is it for?** Buyer: head of customer support. User: a borrower with an EMI due or just missed.
2. **What is the pain?** Three kinds of borrower get the same call:
   - Forgot (Sanjay): needs a date and a link. Automate.
   - Short of money (Manoj, part payment): needs a flexible date. Automate, with a read-back.
   - In trouble or disputing: needs a person. Never automate.
3. **Why now?** RBI's new recovery conduct rules start on 1 January 2027.
4. **Ten-star version:** calls at the hour each borrower usually answers, in their language, already knowing what they said last time.
5. **Smallest proof:** English and Hindi, three tools, one transfer, no action before a clear yes.
6. **Not building:** negotiation, discounts, penalties, hard collections, a dashboard.
7. **How do we know it works?** Cost per result. A result is a recorded date or a payment link.

## When it stops paying (built on the deck's estimates)
| Assumption today | Saving disappears when |
| - | - |
| 20% of calls go to a human | Above 51% |
| 2-minute call | Above 3.3 minutes |
| Gets as many results as a human | Below 69% of the human result rate |

## Hard questions to expect
- **"We already have bots at one-third of human cost."** By our estimates this agent costs about half of a human call before transfers, so it is not cheaper than that. Aim it at reminder calls people still make, and win on safe behaviour.
- **"Why would a borrower give a stranger their date of birth?"** This call can look like a scam. The agent should say it is fine not to share it and to contact Bajaj Finance directly.
- **"Who knows their loan ID by heart?"** Few people. The case rules require it, so the agent should wait or offer a call back. In production, test the registered number plus date of birth with compliance.

## Priorities (impact x confidence / effort)
| Work | Score | Decision |
| - | - | - |
| Add the break-even limits to slide 8 | 4 x 5 / 1 = 20 | Do now |
| Handle "is this a scam?" and "I don't have my loan ID" | 4 x 4 / 1 = 16 | Do now |
| Test Hindi switching by voice | 5 x 4 / 2 = 10 | First voice test |
| Create the agent and run all test cases | 5 x 5 / 3 = 8.3 | Must do, whatever the score |
| Pull date, amount and outcome from each call | 3 x 4 / 2 = 6 | If time allows |
| Dashboard or a third language | 2 x 3 / 5 = 1.2 | Skip |

## Verdict
**Go**, for a pilot only. Stop if a loan detail reaches the wrong person, or a promise is recorded without a yes.
