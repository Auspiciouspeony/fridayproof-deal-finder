# fridayproof-deal-finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Auspiciouspeony/fridayproof-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Auspiciouspeony/fridayproof-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

FridayProof is a Black Friday deal finder with 41 real deals, each checked on 27 Nov 2026 at its store, with an honest verdict — REAL DEAL, STRONG DEAL or ROUTINE SALE — on whether it is really a deal. Search and filter by category, store and discount, sort by biggest cut or saving, and open any deal at its store.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser. The site is plain static files under app/ — no build step, no network requests at run time. To hand it in, run `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, which copies app/ and screenshots/ to out/ and writes out/dossier.json.

---

<sub>Entered on [make.fun](https://make.fun/?ref=wa0stw5e&utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
