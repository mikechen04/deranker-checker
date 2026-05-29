import dotenv from "dotenv";
import path from "node:path";

// load env vars from either server/.env or root/.env
// (most people will put it in the root)
dotenv.config();
dotenv.config({ path: path.resolve(process.cwd(), "..", ".env") });
import express from "express";
import { osuGet, sumMonthlyPlaycounts, getMonthlySince } from "./osu.js";

const app = express();

const PORT = Number(process.env.PORT || 5174);

// cors so github pages / custom domain can hit this api
const allowedOrigins = [
  "https://deranker.aheriez.cafe",
  "https://mikechen04.github.io",
  "http://localhost:5173",
];
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.get("/health", (req, res) => {
  res.json({ ok: true });
});

app.get("/", (req, res) => {
  // just a friendly message so people dont think the server is broken
  res.type("text").send("backend is running. open http://localhost:5173 for the site. try /api/scorev2?username=somebody");
});

app.get("/api/scorev2", async (req, res) => {
  try {
    const username = String(req.query.username || "").trim();
    if (!username) {
      return res.status(400).json({ error: "missing username" });
    }

    // step 1: lookup user id (using key=username so people can type names)
    const lookup = await osuGet(`/users/${encodeURIComponent(username)}/osu?key=username`);
    const userId = lookup?.id;
    if (!userId) {
      return res.status(404).json({ error: "user not found" });
    }

    // step 2: fetch each mode. basic + readable, not fancy.
    const modes = ["osu", "taiko", "fruits", "mania"];
    const modeData = {};

    for (const mode of modes) {
      modeData[mode] = await osuGet(`/users/${userId}/${mode}`);
    }

    // your cutoff
    const sinceNov2022 = "2022-11-01";

    // sum(allPlayHistoryMonths) - count monthly history ONCE from osu profile
    // api returns the same monthly_playcounts on every mode, dont loop all 4 or you 4x it
    const allMonthsAllTime = sumMonthlyPlaycounts(modeData.osu, null);
    const allMonthsSinceNov2022 = sumMonthlyPlaycounts(modeData.osu, sinceNov2022);

    // std + mania + taiko + ctb playcounts from each mode
    const stdPlaycount = Number(modeData.osu?.statistics?.play_count || 0);
    const taikoPlaycount = Number(modeData.taiko?.statistics?.play_count || 0);
    const ctbPlaycount = Number(modeData.fruits?.statistics?.play_count || 0);
    const maniaPlaycount = Number(modeData.mania?.statistics?.play_count || 0);

    const playcountSum = stdPlaycount + maniaPlaycount + taikoPlaycount + ctbPlaycount;

    // sum(allPlayHistoryMonths) - (std + mania + taiko + ctb) = v2 plays since nov 2022
    const v2PlaycountSinceNov2022 = allMonthsAllTime - playcountSum;

    // v2 plays * 100 / sum(months since nov 2022) = v2 % of playcount
    const v2Percent =
      allMonthsSinceNov2022 > 0
        ? (v2PlaycountSinceNov2022 * 100) / allMonthsSinceNov2022
        : 0;

    // spread total v2 plays across months since nov 2022 for the graph
    const v2Ratio =
      allMonthsSinceNov2022 > 0 ? v2PlaycountSinceNov2022 / allMonthsSinceNov2022 : 0;
    const monthlySince = getMonthlySince(modeData.osu, sinceNov2022);
    const monthlyV2Graph = monthlySince.map((m) => ({
      date: m.date,
      count: Math.max(0, Math.round(m.count * v2Ratio))
    }));

    const globalRank = modeData.osu?.statistics?.global_rank ?? null;

    res.json({
      user: {
        id: userId,
        username: lookup.username,
        globalRank
      },
      inputs: {
        since: sinceNov2022
      },
      months: {
        allTime: allMonthsAllTime,
        sinceNov2022: allMonthsSinceNov2022
      },
      playcount: {
        std: stdPlaycount,
        taiko: taikoPlaycount,
        ctb: ctbPlaycount,
        mania: maniaPlaycount,
        sum: playcountSum
      },
      scorev2: {
        playcountSinceNov2022: v2PlaycountSinceNov2022,
        percentOfPlaysSinceNov2022: v2Percent
      },
      graph: {
        since: sinceNov2022,
        monthlyV2: monthlyV2Graph
      }
    });
  } catch (err) {
    res.status(500).json({ error: String(err?.message || err) });
  }
});

app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});

