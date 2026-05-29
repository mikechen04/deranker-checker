// simple line graph styled like osu play history
export default function PlayGraph({ monthlyV2 }) {
  const points = monthlyV2 || [];

  if (points.length === 0) {
    return (
      <div className="play-graph">
        <div className="play-graph-header">
          <span className="play-graph-bar" />
          <span className="play-graph-title">score v2 history</span>
        </div>
        <div className="play-graph-empty">no data</div>
      </div>
    );
  }

  const width = 520;
  const height = 200;
  const padLeft = 44;
  const padRight = 12;
  const padTop = 12;
  const padBottom = 36;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxCount = Math.max(...points.map((p) => p.count), 1);

  // round y axis max up to a nice step
  let yMax = maxCount;
  const step = yMax <= 500 ? 100 : yMax <= 2000 ? 500 : yMax <= 5000 ? 1000 : 2000;
  yMax = Math.ceil(yMax / step) * step;
  if (yMax === 0) yMax = step;

  const yTicks = [];
  for (let v = 0; v <= yMax; v += step) {
    yTicks.push(v);
  }

  function xPos(i) {
    if (points.length === 1) return padLeft + chartW / 2;
    return padLeft + (i / (points.length - 1)) * chartW;
  }

  function yPos(count) {
    return padTop + chartH - (count / yMax) * chartH;
  }

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xPos(i).toFixed(1)} ${yPos(p.count).toFixed(1)}`)
    .join(" ");

  // january labels only (like osu play history)
  const yearLabels = [];
  const seen = new Set();

  for (let i = 0; i < points.length; i++) {
    const d = points[i].date;
    const [y, m] = d.split("-");

    if (m === "01") {
      const label = `jan ${y}`;
      if (!seen.has(label)) {
        seen.add(label);
        yearLabels.push({ x: xPos(i), label });
      }
    }
  }

  return (
    <div className="play-graph">
      <div className="play-graph-header">
        <span className="play-graph-bar" />
        <span className="play-graph-title">score v2 history</span>
      </div>

      <svg className="play-graph-svg" viewBox={`0 0 ${width} ${height}`} role="img">
        {yTicks.map((v) => {
          const y = yPos(v);
          return (
            <g key={v}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                className="play-graph-grid"
              />
              <text x={padLeft - 6} y={y + 4} className="play-graph-y-label" textAnchor="end">
                {v.toLocaleString()}
              </text>
            </g>
          );
        })}

        {yearLabels.map((l) => (
          <line
            key={l.label}
            x1={l.x}
            y1={padTop}
            x2={l.x}
            y2={padTop + chartH}
            className="play-graph-grid-v"
          />
        ))}

        <path d={linePath} className="play-graph-line" fill="none" />

        {yearLabels.map((l) => (
          <text
            key={`x-${l.label}`}
            x={l.x}
            y={height - 6}
            className="play-graph-x-label"
            textAnchor="middle"
          >
            {l.label}
          </text>
        ))}
      </svg>
    </div>
  );
}
