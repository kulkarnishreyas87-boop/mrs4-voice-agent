# Build and test runbook

## Bolna settings to start from
| Tab | Setting | Start value |
| - | - | - |
| Intelligence | Model | GPT-4.1 mini, temperature 0.2, 300 tokens |
| Languages | English | Deepgram nova-3 |
| Languages | Hindi | Sarvam saaras:v4 |
| Languages | Voice, both languages | Sarvam Bulbul v3, Priya |
| Languages | Switch | Requested or auto detected |
| Languages | Keywords | Bajaj Finance, EMI, loan ID, LN |
| Engine | Endpointing | 250 ms. Raise it if it cuts off the loan ID or date of birth |
| Engine | Words before interrupting | 2 |
| Engine | Hang up on silence | 10 seconds |
| Engine | Call time limit | 300 seconds. The API default is 90 |
| Calling | Hours | 8 AM to 7 PM |
| Calling | Noise cancellation | On |
| Extractions | Fields | ptp_date, ptp_amount, call_outcome, transfer_reason |

## Create the agent
Fill BOLNA_API_KEY in `.env`, then run `node scripts/create-agent.mjs --create`.
It sets the prompt, 3 tools, both languages and the backup providers.
Bolna documents only the transfer tool for its API, so open the Tools tab after creating and check all 3 loan tools. If one is missing, paste it from `build/bajaj/`.

## Known traps
- Save the agent before each test.
- Transfer is spoken: the agent says why, then the call must end by itself. Check that it does not hang up mid-sentence or wait for a reply.
- Provider fallbacks are set through Bolna's API only. The dashboard does not show them.
- If a tool error gets no useful reply, add the header `X-Mesa-Soft-Errors: 1` to the tool.
- Bolna's web widget only runs on the domains listed on its key.
- Test 16 needs a copy of the agent with a wrong key. Never break the live agent.

## Marks (domain pack)
Working agent 25, tool calls 20, conversation 15, latency 10, pitch 20, proof and pilot 10.

## Clock
| Time | Do |
| - | - |
| By 11:20 | Submit the pitch deck and eval set. Testing visits need both. |
| 11:20 to 1:30 | Testing window: 3 visits of 20 minutes at most |
| 1:30 to 2:00 | Final fixes and submission |

## Submit by 2:00 PM
- [ ] Name, section, roll number, use case
- [ ] Bolna agent ID
- [ ] Bolna API key with 30-day expiry, in the submission sheet only
- [ ] Web-call or test phone link, tested in a private window
- [ ] Pitch deck with view access
- [ ] Eval set
- [ ] Public GitHub repo with prompt, tool JSON and test log
- [ ] One-page note
- [ ] Claude history link
