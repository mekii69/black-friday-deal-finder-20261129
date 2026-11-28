[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/mekii69/black-friday-deal-finder-20261129/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/mekii69/black-friday-deal-finder-20261129/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

Built for the [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01) on make.fun.

# Bargain Beacon — Black Friday deal finder

A static deal finder for Black Friday and Cyber Monday 2026: 33 deals, each
with its product, store, store link, sale price, usual price, discount and
check time, plus an honest "is it really a deal" verdict with the evidence.

Every deal was found and checked by reading a deals roundup that names the
store, on 28 Nov 2026 (20:05 UTC). Prices, stores and links were not
invented; each deal page cites its source roundup and the check time. The
store's live price is always the final word.

## Use it

Serve `app/` with any static server, e.g. `node serve.ts`, then open
http://localhost:8080. Search, filter by category, store and minimum
discount, sort by verdict / saving / percent / price, or tick "Only new
lows". Click a deal for its detail page: evidence, same-product prices at
other stores, and the store link.

## Layout

- `app/index.html` — the single page shell
- `app/deals.js` — the checked deal data (one record per deal)
- `app/filters.js` — filtering, sorting and verdict helpers (no DOM)
- `app/views.js` — HTML for the list and detail pages
- `app/main.js` — hash routing and control wiring
- `app/style.css` — all styling, desktop and phone
- `main.ts` — copies `app/` + `screenshots/` to `/output` and writes
  `dossier.json` with the vendored `vendor/makefun-frontend.ts` (unchanged)
- `screenshots/` — renders of this site in a browser (see `shots.json`)

No network requests: the site loads only its own files. No build step.
