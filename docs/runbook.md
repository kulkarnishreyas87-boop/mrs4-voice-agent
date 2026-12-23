# Exam runbook

## When the problem statement arrives
1. Save the domain pack in this folder. Give its path to Claude.
2. Correct the field names in `specs/[domain].json`. Add the notify and handoff tools. Set `confirmed` to true.
3. Write `evals/[domain]-api.json` from the seed records and run the API test.
4. Rebuild tools and prompt, then paste them in Bolna.

## Bolna settings to start from (Phase 1 deck, slide 27)
| Setting | Start value | Why |
| - | - | - |
| Language model | GPT-4.1 mini, temperature 0.2 to 0.3 | Fast and steady. Bolna requires temperature 1 on GPT-5 models. |
| Speech to text | Deepgram nova-3 for English, Sarvam for Indian languages | Deck advice |
| Voice | Sarvam for Indian languages | Native voices |
| Language switch | Requested or auto detected | Caller can switch mid-call |
| Endpointing | 250 ms; raise if it cuts off numbers | Speed against interruptions |
| Words before interrupt | 2 | Ignores coughs |
| Call time limit | Check it: the API default is 90 seconds | A full claim or rebooking takes longer |
| Noise cancellation | On | Graders may call from a noisy room |

## Known traps
- Save the agent before each test.
- Transfer Call needs a real phone call. Test it by phone, not web call.
- Provider fallbacks can only be set through Bolna's API. The dashboard does not show them.
- If tool errors give no useful reply, add header `X-Mesa-Soft-Errors: 1` (Phase 2 deck, slide 20).
- The web widget only runs on domains listed on its key.

## Clock
| Time | Do |
| - | - |
| 10:20 to 11:00 | Arvind takes questions |
| By 11:20 | Pitch deck and eval set submitted. You cannot go out to test without them. |
| 11:20 to 1:30 | Testing window: 3 visits of 20 minutes at most |
| 1:30 to 2:00 | Final fixes and submission |

## Submit by 2:00 PM
- [ ] Use case
- [ ] Bolna agent ID
- [ ] Bolna API key, in the form only
- [ ] Call link, tested in a private window
- [ ] Pitch deck
- [ ] Eval set
- [ ] GitHub repo, public
- [ ] One-pager folder: prompt, tool JSON, test log
- [ ] Claude history link
