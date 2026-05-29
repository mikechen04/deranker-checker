import { useMemo, useState } from "react";
import { fetchScoreV2 } from "./api";
import PlayGraph from "./PlayGraph";

const FORMULA_LINES = [
  "sum(allPlayHistoryMonths) − (std + mania + taiko + ctb) = v2 playcount since Nov 2022",
  "v2 playcount × 100 ÷ sum(months since Nov 2022) = v2 percentage"
];

function formatInt(n) {
  const x = Number(n || 0);
  return x.toLocaleString();
}

function formatPct(n) {
  const x = Number(n || 0);
  return `${x.toFixed(2)}%`;
}

function formatUserLabel(user) {
  const rank = user.globalRank != null ? `#${user.globalRank.toLocaleString()}` : "unranked";
  return `${user.username} - ${rank}`;
}

function InfoIcon() {
  return (
    <svg className="info-icon-svg" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="9" cy="6" r="0.9" fill="currentColor" />
      <rect x="8.2" y="7.8" width="1.6" height="5.2" rx="0.8" fill="currentColor" />
    </svg>
  );
}

function FormulaTooltip() {
  return (
    <div className="info-tooltip">
      {FORMULA_LINES.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}

export default function App() {
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const canSubmit = useMemo(() => username.trim().length > 0 && !loading, [username, loading]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setResult(null);

    const name = username.trim();
    if (!name) return;

    setLoading(true);
    try {
      const data = await fetchScoreV2(name);
      setResult(data);
    } catch (err) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="shell">
        <h1 className="title">
          check score v2 playcount for any osu! player
          <span className="info-wrap">
            <button type="button" className="info-btn" aria-label="formula info">
              <InfoIcon />
            </button>
            <FormulaTooltip />
          </span>
        </h1>

        <p className="subtitle">
          enter an osu! username to estimate v2 playcount and percentage since november 2022.
        </p>

        <form className="form" onSubmit={onSubmit}>
          <input
            className="input"
            value={username}
            placeholder="username"
            onChange={(e) => setUsername(e.target.value)}
            autoComplete="off"
          />
          <button className="button primary" type="submit" disabled={!canSubmit}>
            {loading ? "checking..." : "check player"}
          </button>
        </form>

        {error ? <div className="error">{error}</div> : null}

        {result ? (
          <div className="results">
            <div className="user-pill">{formatUserLabel(result.user)}</div>

            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-label">score v2 plays since nov 2022</div>
                <div className="stat-value">{formatInt(result.scorev2.playcountSinceNov2022)}</div>
              </div>

              <div className="stat-card highlight">
                <div className="stat-label">% of sv2 plays compared to total playcount</div>
                <div className="stat-value big">{formatPct(result.scorev2.percentOfPlaysSinceNov2022)}</div>
              </div>
            </div>

            <PlayGraph monthlyV2={result.graph?.monthlyV2} />

            <details className="details">
              <summary>view breakdown</summary>
              <div className="breakdown">
                <div className="breakdown-row">
                  <span>all time playcount</span>
                  <span>{formatInt(result.months.allTime)}</span>
                </div>
                <div className="breakdown-row">
                  <span>total playcount from nov 2022 onwards</span>
                  <span>{formatInt(result.months.sinceNov2022)}</span>
                </div>
                <div className="breakdown-row">
                  <span>playcount (across all modes) excluding v2 plays</span>
                  <span>{formatInt(result.playcount.sum)}</span>
                </div>
                <div className="breakdown-row muted modes-row">
                  <span>
                    std {formatInt(result.playcount.std)} · taiko {formatInt(result.playcount.taiko)} · ctb{" "}
                    {formatInt(result.playcount.ctb)} · mania {formatInt(result.playcount.mania)}
                  </span>
                </div>
              </div>
            </details>
          </div>
        ) : null}

        <div className="footer">
          <p className="footer-text">✿ not affiliated with osu! ✿</p>
          <p className="footer-text">
            made by{" "}
            <a href="https://osu.ppy.sh/users/9632648" target="_blank" rel="noreferrer">
              aheriez
            </a>{" "}
            ·{" "}
            <a href="https://x.com/aherieznya" target="_blank" rel="noreferrer">
              @aherieznya
            </a>
          </p>
          <p className="footer-text">
            inspired from{" "}
            <a href="https://osu.ppy.sh/users/13097638" target="_blank" rel="noreferrer">
              juicy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
