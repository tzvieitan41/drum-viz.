# Accuracy on real human drumming (E-GMD sample)

240 performances, 104.1 minutes, tolerance ±30 ms. Clean drum recordings (no other instruments).

| | rules | network | app (both passes) |
|---|---|---|---|
| overall F1 | 64% | 82% | 82% |
| any-drum onsets found / correct | 74% / 95% | 78% / 94% | 78% / 94% |
| timing error median / 90% (ms) | 6.7 / 14.5 | 7.0 / 15.4 | 7.0 / 15.4 |
| snare: quiet (ghost) / loud found | 2% / 86% | 26% / 95% | 26% / 95% |

## App, per drum

| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |
|---|---|---|---|---|---|---|---|
| kick | 10979 | 10094 | 88% | 95% | 91% | 91% | nothing 926, hh closed 248, snare 77 |
| snare | 10817 | 8497 | 72% | 92% | 81% | 75% | nothing 2333, hh closed 450, kick 289 |
| hh closed | 19283 | 17337 | 77% | 85% | 81% | 77% | nothing 1988, snare 1695, kick 892 |
| hh open | 518 | 294 | 40% | 70% | 51% | 41% | kick 123, hh closed 117, snare 92 |
| tom high | 416 | 421 | 74% | 73% | 74% | 76% | nothing 76, snare 14, tom floor 9 |
| tom mid | 186 | 57 | 13% | 44% | 21% | 13% | nothing 76, tom high 42, tom floor 25 |
| tom floor | 416 | 423 | 69% | 68% | 68% | 69% | nothing 61, snare 40, tom mid 13 |
| ride | 2725 | 1923 | 64% | 91% | 75% | 64% | snare 403, nothing 241, kick 239 |
| crash | 223 | 236 | 65% | 61% | 63% | 70% | kick 42, nothing 32, snare 23 |

## App, overall F1 per kit

- Dark Hybrid: 64%
- Compact Lite (w/ Tambourine HH): 65%
- Arena Stage: 72%
- Deep Daft: 76%
- Ele-Drum: 76%
- Cassette (Lo-Fi Compress): 76%
- Live Fusion: 76%
- 808 Simple: 77%
- Big Room (Layered): 77%
- 909 Simple: 77%
- Warmer Funk: 78%
- Raw Dnb (Layered Hybrid): 79%
- Dry & Heavy (Folk Rock): 79%
- Custom3: 80%
- Unplugged: 80%
- JingleStacks (2nd Hi-Hat): 81%
- Shuffle (Blues): 81%
- Super Boom (Layered): 81%
- Tight Prog: 83%
- Modern Funk: 83%
- Heavy Metal: 83%
- Speed Metal: 83%
- Jazz: 84%
- Live Rock: 84%
- More Cowbell (Pop-Rock): 84%
- Second Line: 84%
- Classic Rock: 85%
- Nu RNB: 85%
- Jazz Funk: 85%
- Custom1: 85%
- ClassicMetal (80s-90s): 86%
- Alternative (Rock): 86%
- West Coast (FUNK): 86%
- Bigga Bop (Jazz): 86%
- Custom2: 86%
- Studio (Live Room): 86%
- Funk Rock: 86%
- 60s Rock: 87%
- Acoustic Kit: 88%
- Alternative (METAL): 89%
- Rockin Gate (80s): 89%
- Pop-Rock (Studio): 89%
- Fat Rock (Power Toms): 90%

Commit: 0f44271
