# derankerchecker (score v2 checker)

simple site that estimates how many plays were submitted with **score v2** (since nov 2022) for a given osu user.

## setup

1) install deps

```bash
cd server
npm i
cd ..\client
npm i
```

2) fill in `.env` in the project root

- `OSU_CLIENT_ID`
- `OSU_CLIENT_SECRET`

3) run dev

```bash
cd server
npm run dev
```

in a second terminal:

```bash
cd client
npm run dev
```

open the url vite prints (usually `http://localhost:5173`).

## notes / math

using your formula:

- `v2PlaycountSinceNov2022 = sum(allPlayHistoryMonthsAllTime) - (std + mania + taiko + ctb)`
- `v2Percent = v2PlaycountSinceNov2022 * 100 / sum(allPlayHistoryMonthsSinceNov2022)`

monthly play history comes from the osu (std) profile **once**. the api returns the same `monthly_playcounts` on every mode — do not sum all 4 modes or the numbers get multiplied by ~4. months are filtered by `start_date >= 2022-11-01` for the "since nov 2022" sum.

