// Reusable visual primitives + small charts (no external deps).
const { useEffect, useRef, useState, useMemo } = React;

window.fmtMoney = function (n, opts = {}) {
  if (n == null || isNaN(n)) return "—";
  const sign = n < 0 ? "-" : "";
  const abs = Math.abs(n);
  if (opts.short) {
    if (abs >= 1e6) return sign + "$" + (abs/1e6).toFixed(2) + "M";
    if (abs >= 1e3) return sign + "$" + (abs/1e3).toFixed(1) + "k";
    return sign + "$" + abs.toFixed(0);
  }
  return sign + "$" + abs.toLocaleString(undefined, { maximumFractionDigits: 0 });
};
window.fmtPct = (n) => (n == null || isNaN(n)) ? "—" : (n*100).toFixed(1) + "%";
window.fmtX = (n) => (n == null || isNaN(n)) ? "—" : n.toFixed(2) + "x";
window.fmtDays = (n) => (n == null || isNaN(n)) ? "—" : Math.round(n) + " d";
window.fmtVal = (n, fmt) => fmt === "%" ? fmtPct(n) : fmt === "x" ? fmtX(n) : fmt === "d" ? fmtDays(n) : fmtMoney(n);

window.Sparkline = function ({ data, color = "#4F46E5", h = 36, fill = true }) {
  const w = 120;
  const min = Math.min(...data, 0);
  const max = Math.max(...data, 0);
  const range = max - min || 1;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * w;
    const y = h - ((v - min) / range) * h;
    return [x, y];
  });
  const path = "M " + pts.map(([x,y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ");
  const fillPath = path + ` L ${w} ${h} L 0 ${h} Z`;
  return (
    <svg width={w} height={h} style={{ display: "block" }}>
      {fill && <path d={fillPath} fill={color} fillOpacity="0.10" />}
      <path d={path} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
};

window.LineChart = function ({ series, months, height = 260, format = "money" }) {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => setW(ref.current.clientWidth));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const padL = 56, padR = 12, padT = 14, padB = 26;
  const innerW = Math.max(50, w - padL - padR);
  const innerH = height - padT - padB;
  const allVals = series.flatMap(s => s.data);
  let min = Math.min(...allVals, 0);
  let max = Math.max(...allVals, 0);
  if (min === max) max = min + 1;
  const pad = (max - min) * 0.08;
  min -= pad; max += pad;

  const x = (i) => padL + (i / (months.length - 1)) * innerW;
  const y = (v) => padT + innerH - ((v - min) / (max - min)) * innerH;

  // y ticks
  const ticks = 4;
  const tickVals = [];
  for (let i = 0; i <= ticks; i++) tickVals.push(min + (max-min)*i/ticks);
  const fmt = format === "pct" ? (v)=>fmtPct(v) : (v)=>fmtMoney(v, {short: true});

  return (
    <div ref={ref} style={{ width: "100%" }}>
      <svg width={w} height={height} style={{ display: "block" }}>
        {/* grid */}
        {tickVals.map((v, i) => (
          <g key={i}>
            <line x1={padL} x2={w-padR} y1={y(v)} y2={y(v)} stroke="#E5E7EB" strokeDasharray="2,3" />
            <text x={padL-8} y={y(v)+4} fontSize="10" fill="#6B7280" textAnchor="end" style={{fontFamily:"JetBrains Mono, monospace"}}>{fmt(v)}</text>
          </g>
        ))}
        {/* x labels */}
        {months.map((m, i) => i % 2 === 0 && (
          <text key={i} x={x(i)} y={height-8} fontSize="10" fill="#6B7280" textAnchor="middle">{m.replace("-23","")}</text>
        ))}
        {/* zero line */}
        {min < 0 && max > 0 && (
          <line x1={padL} x2={w-padR} y1={y(0)} y2={y(0)} stroke="#9CA3AF" strokeWidth="1" />
        )}
        {/* lines + areas */}
        {series.map((s, si) => {
          const path = "M " + s.data.map((v, i) => `${x(i)} ${y(v)}`).join(" L ");
          const area = path + ` L ${x(s.data.length-1)} ${y(min)} L ${x(0)} ${y(min)} Z`;
          return (
            <g key={si}>
              {s.fill !== false && <path d={area} fill={s.color} fillOpacity="0.06" />}
              <path d={path} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
              {s.data.map((v, i) => (
                <circle key={i} cx={x(i)} cy={y(v)} r="2.5" fill="#fff" stroke={s.color} strokeWidth="1.5" />
              ))}
            </g>
          );
        })}
      </svg>
    </div>
  );
};

// Stacked bar chart for monthly cash flow contributors
window.BarChart = function ({ data, months, color = "#4F46E5", height = 200 }) {
  const ref = useRef(null);
  const [w, setW] = useState(600);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => setW(ref.current.clientWidth));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const padL = 56, padR = 12, padT = 14, padB = 26;
  const innerW = Math.max(50, w - padL - padR);
  const innerH = height - padT - padB;
  let min = Math.min(...data, 0), max = Math.max(...data, 0);
  if (min === max) max = min + 1;
  const range = max - min;
  const y = (v) => padT + innerH - ((v - min) / range) * innerH;
  const bw = innerW / data.length * 0.6;
  return (
    <div ref={ref} style={{ width: "100%" }}>
      <svg width={w} height={height} style={{display:"block"}}>
        <line x1={padL} x2={w-padR} y1={y(0)} y2={y(0)} stroke="#9CA3AF" />
        {data.map((v, i) => {
          const cx = padL + (i + 0.5) * (innerW / data.length);
          const top = v >= 0 ? y(v) : y(0);
          const h = Math.abs(y(v) - y(0));
          return <rect key={i} x={cx-bw/2} y={top} width={bw} height={h} fill={v>=0?color:"#EF4444"} rx="2" />;
        })}
        {months.map((m, i) => i % 2 === 0 && (
          <text key={i} x={padL + (i + 0.5) * (innerW / data.length)} y={height-8} fontSize="10" fill="#6B7280" textAnchor="middle">{m.replace("-23","")}</text>
        ))}
        <text x={padL-8} y={y(max)+4} fontSize="10" fill="#6B7280" textAnchor="end" style={{fontFamily:"JetBrains Mono, monospace"}}>{fmtMoney(max,{short:true})}</text>
        <text x={padL-8} y={y(min)+4} fontSize="10" fill="#6B7280" textAnchor="end" style={{fontFamily:"JetBrains Mono, monospace"}}>{fmtMoney(min,{short:true})}</text>
        <text x={padL-8} y={y(0)+4} fontSize="10" fill="#6B7280" textAnchor="end" style={{fontFamily:"JetBrains Mono, monospace"}}>0</text>
      </svg>
    </div>
  );
};

// Histogram
window.Histogram = function ({ values, color = "#4F46E5", height = 140, bins = 24, format = "money" }) {
  const ref = useRef(null);
  const [w, setW] = useState(400);
  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver(() => setW(ref.current.clientWidth));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  const min = Math.min(...values), max = Math.max(...values);
  const buckets = new Array(bins).fill(0);
  values.forEach(v => {
    const idx = Math.min(bins-1, Math.floor(((v-min)/(max-min))*bins));
    buckets[idx]++;
  });
  const top = Math.max(...buckets);
  const padL = 8, padR = 8, padT = 8, padB = 22;
  const innerW = Math.max(50, w - padL - padR);
  const innerH = height - padT - padB;
  const bw = innerW / bins;
  const fmt = format === "pct" ? fmtPct : (v)=>fmtMoney(v,{short:true});
  return (
    <div ref={ref} style={{width:"100%"}}>
      <svg width={w} height={height} style={{display:"block"}}>
        {buckets.map((c, i) => {
          const h = (c/top) * innerH;
          return <rect key={i} x={padL + i*bw + 1} y={padT + innerH - h} width={bw-2} height={h} fill={color} fillOpacity={0.85} rx="1.5" />;
        })}
        <text x={padL} y={height-6} fontSize="10" fill="#6B7280" style={{fontFamily:"JetBrains Mono, monospace"}}>{fmt(min)}</text>
        <text x={w-padR} y={height-6} fontSize="10" fill="#6B7280" textAnchor="end" style={{fontFamily:"JetBrains Mono, monospace"}}>{fmt(max)}</text>
      </svg>
    </div>
  );
};
