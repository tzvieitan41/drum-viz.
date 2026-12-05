# Accuracy on song-like material (whole app, with drum separation)

60 songs, 23.8 minutes: real drumming from E-GMD (CC BY 4.0) with a generated accompaniment (bass, chords, guitar, voice), tolerance ±30 ms.

| | current | mix-v2.json | mix-v3.json |
|---|---|---|---|
| overall F1 | 57% | 71% | 70% |
| any-drum onsets found / correct | 66% / 89% | 71% / 90% | 71% / 89% |
| timing error median / 90% (ms) | 7.5 / 18.2 | 7.5 / 18.2 | 7.6 / 18.1 |
| snare: quiet (ghost) / loud found | 3% / 82% | 23% / 90% | 24% / 91% |

## current

| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |
|---|---|---|---|---|---|---|---|
| kick | 2399 | 1530 | 61% | 95% | 74% | 63% | nothing 523, hh closed 366, snare 106 |
| snare | 2965 | 2114 | 62% | 87% | 73% | 63% | nothing 877, hh closed 204, kick 72 |
| hh closed | 3240 | 4249 | 69% | 53% | 60% | 73% | nothing 703, snare 176, kick 63 |
| hh open | 109 | 18 | 2% | 11% | 3% | 2% | hh closed 44, snare 43, kick 35 |
| tom high | 47 | 149 | 2% | 1% | 1% | 2% | nothing 20, hh closed 18, snare 14 |
| tom mid | 34 | 86 | 0% | 0% | 0% | 0% | hh closed 15, snare 11, nothing 11 |
| tom floor | 71 | 160 | 3% | 1% | 2% | 3% | hh closed 44, snare 24, kick 17 |
| ride | 2025 | 135 | 1% | 10% | 1% | 1% | hh closed 1101, snare 553, nothing 437 |
| crash | 82 | 16 | 7% | 38% | 12% | 7% | kick 51, hh closed 25, snare 23 |

## mix-v2.json

| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |
|---|---|---|---|---|---|---|---|
| kick | 2399 | 2009 | 77% | 93% | 84% | 82% | nothing 366, hh closed 81, snare 57 |
| snare | 2965 | 2445 | 73% | 89% | 80% | 76% | nothing 618, hh closed 91, kick 90 |
| hh closed | 3240 | 3027 | 64% | 69% | 66% | 67% | nothing 659, snare 314, kick 210 |
| hh open | 109 | 128 | 50% | 43% | 46% | 52% | snare 21, nothing 15, kick 12 |
| tom high | 47 | 66 | 30% | 21% | 25% | 30% | nothing 19, snare 7, hh closed 5 |
| tom mid | 34 | 23 | 15% | 22% | 18% | 15% | nothing 13, snare 6, tom floor 6 |
| tom floor | 71 | 93 | 35% | 27% | 30% | 35% | snare 17, kick 15, nothing 12 |
| ride | 2025 | 1139 | 40% | 72% | 52% | 42% | nothing 417, hh closed 397, snare 313 |
| crash | 82 | 99 | 57% | 47% | 52% | 68% | nothing 16, kick 14, ride 12 |

## mix-v3.json

| drum | played | drawn | found | correct | F1 | found ±50 ms | missed hits drawn as |
|---|---|---|---|---|---|---|---|
| kick | 2399 | 2016 | 78% | 92% | 84% | 82% | nothing 381, hh closed 78, snare 58 |
| snare | 2965 | 2566 | 74% | 86% | 80% | 77% | nothing 601, kick 90, hh closed 87 |
| hh closed | 3240 | 3032 | 64% | 69% | 66% | 67% | nothing 665, snare 319, kick 209 |
| hh open | 109 | 62 | 37% | 65% | 47% | 38% | snare 30, nothing 19, kick 16 |
| tom high | 47 | 49 | 30% | 29% | 29% | 30% | nothing 20, snare 8, hh closed 5 |
| tom mid | 34 | 14 | 9% | 21% | 13% | 9% | nothing 16, snare 6, tom floor 6 |
| tom floor | 71 | 83 | 35% | 30% | 32% | 35% | snare 18, kick 15, nothing 12 |
| ride | 2025 | 737 | 29% | 79% | 42% | 30% | nothing 458, hh closed 444, snare 430 |
| crash | 82 | 90 | 57% | 52% | 55% | 66% | kick 15, nothing 15, ride 7 |


Commit: 18be07f
