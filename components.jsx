// Driver panel — left sidebar with collapsible groups + sliders/inputs
const { useState: uS, useMemo: uM, useEffect: uE, useRef: uR } = React;

window.DriverPanel = function ({ groups, drivers, onChange, scenario, onSelect, scenarioColor }) {
  const [open, setOpen] = uS(() => Object.fromEntries(groups.map(g => [g.id, g.id === "valuation" || g.id === "interest"])));
  return (
    <div className="driver-panel">
      {groups.map(g => {
        const isOpen = open[g.id];
        return (
          <div key={g.id} className="driver-group">
            <button className="group-head" onClick={() => setOpen(o => ({...o, [g.id]: !o[g.id]}))}>
              <span className={"chev " + (isOpen?"open":"")}>▸</span>
              <span className="g-title">{g.title}</span>
              <span className="g-count">{g.drivers.length}</span>
            </button>
            {isOpen && (
              <div className="group-body">
                {g.drivers.map(dr => (
                  <DriverRow key={dr.id} dr={dr} value={drivers[dr.id]} onChange={(v)=>onChange(dr.id, v)} scenarioColor={scenarioColor} />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

function DriverRow({ dr, value, onChange, scenarioColor }) {
  const [lo, hi] = dr.range;
  const step = dr.fmt === "%" ? 0.005 : dr.fmt === "x" ? 0.1 : 1;
  const display = window.fmtVal(value, dr.fmt);
  return (
    <div className="driver-row">
      <div className="driver-label" title={dr.label}>{dr.label}</div>
      <div className="driver-control">
        <input
          type="range"
          min={lo} max={hi} step={step} value={value}
          onChange={(e)=>onChange(parseFloat(e.target.value))}
          style={{ accentColor: scenarioColor }}
        />
        <div className="driver-value">{display}</div>
      </div>
    </div>
  );
}

// KPI tile
window.Kpi = function ({ label, value, sub, color, trend }) {
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-value" style={{color: color || "#0F172A"}}>{value}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
      {trend && <div className="kpi-trend">{trend}</div>}
    </div>
  );
};

// Scenario tabs / picker
window.ScenarioTabs = function ({ presets, current, onSelect, dirty }) {
  return (
    <div className="scenario-tabs">
      {Object.keys(presets).map(name => {
        const p = presets[name];
        const isActive = name === current;
        const isDirty = dirty[name];
        return (
          <button key={name}
            className={"scn-tab " + (isActive?"active":"")}
            onClick={()=>onSelect(name)}
            style={isActive ? { borderColor: p.color, color: p.color } : null}
          >
            <span className="dot" style={{background: p.color}}></span>
            <span>{p.label}</span>
            {isDirty && <span className="dirty" title="Modified">●</span>}
          </button>
        );
      })}
    </div>
  );
};

// Compact financial table — shows monthly projection
window.FinTable = function ({ proj, months }) {
  const rows = [
    { label: "Revenue", data: proj.rev, bold: true },
    { label: "Cost of Goods Sold", data: proj.cogs },
    { label: "Salaries & Wages", data: proj.sw },
    { label: "Operating Expenses", data: proj.opex },
    { label: "Other Expenses", data: proj.otherExp },
    { label: "EBITDA", data: proj.ebitda, bold: true, divider: true },
    { label: "Depreciation", data: proj.dep },
    { label: "Amortisation", data: proj.amort },
    { label: "EBT", data: proj.ebt },
    { label: "Tax", data: proj.tax },
    { label: "Net Profit After Tax", data: proj.npat, bold: true, highlight: true },
    { label: "—", separator: true },
    { label: "Cash / Bank", data: proj.cash, bold: true },
    { label: "Accounts Receivable", data: proj.ar },
    { label: "Accounts Payable", data: proj.ap },
    { label: "Inventory", data: proj.inv },
    { label: "Total Assets", data: proj.totalAssets, bold: true },
    { label: "Total Liabilities", data: proj.totalLiab },
    { label: "Total Equity", data: proj.totalEquity, bold: true },
  ];
  return (
    <div className="fin-table-wrap">
      <table className="fin-table">
        <thead>
          <tr>
            <th className="rowname"></th>
            {months.map(m => <th key={m}>{m.replace("-23","")}</th>)}
            <th className="total">FY</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            if (r.separator) return <tr key={i} className="sep"><td colSpan={14}></td></tr>;
            const total = r.data ? r.data.reduce((a,b)=>a+b,0) : 0;
            return (
              <tr key={i} className={(r.bold?"bold ":"") + (r.highlight?"highlight ":"") + (r.divider?"divider":"")}>
                <td className="rowname">{r.label}</td>
                {r.data.map((v, j) => (
                  <td key={j} className={v < 0 ? "neg" : ""}>{window.fmtMoney(v, {short:true})}</td>
                ))}
                <td className={"total " + (total<0?"neg":"")}>{window.fmtMoney(total,{short:true})}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// Drivers compare matrix (Live, Base, Best, Worst — static defaults)
window.CompareMatrix = function ({ groups, scenarioStates, presets }) {
  return (
    <div className="compare-wrap">
      {groups.map(g => (
        <div key={g.id} className="compare-group">
          <div className="cmp-title">{g.title}</div>
          <table className="cmp-table">
            <thead>
              <tr>
                <th></th>
                {Object.keys(presets).map(n => (
                  <th key={n}><span className="dot" style={{background: presets[n].color}}></span> {n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.drivers.map(dr => (
                <tr key={dr.id}>
                  <td className="rowname">{dr.label}</td>
                  {Object.keys(presets).map(n => (
                    <td key={n}>{window.fmtVal(scenarioStates[n][dr.id], dr.fmt)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
};

// Output side panel — valuation & cash insights
window.OutputPanel = function ({ proj, scenarioColor }) {
  const v = proj.valuation;
  const months = proj.months;
  return (
    <div className="output-panel">
      <div className="op-section">
        <div className="op-title">Enterprise Valuation</div>
        <div className="op-grid">
          <window.Kpi label="Revenue Multiple EV" value={window.fmtMoney(v.revMultEV, {short:true})} color={scenarioColor}/>
          <window.Kpi label="EBITDA Multiple EV" value={window.fmtMoney(v.ebitdaMultEV, {short:true})} color={scenarioColor}/>
        </div>
      </div>
      <div className="op-section">
        <div className="op-title">Cash Position</div>
        <div className="op-grid">
          <window.Kpi label="Peak Cash" value={window.fmtMoney(v.peakCash, {short:true})} sub={months[v.peakCashMonth]} color="#10B981"/>
          <window.Kpi label="Lowest Cash" value={window.fmtMoney(v.lowCash, {short:true})} sub={months[v.lowCashMonth]} color={v.lowCash < 0 ? "#EF4444" : "#0F172A"}/>
        </div>
      </div>
      <div className="op-section">
        <div className="op-title">FY Totals</div>
        <div className="op-grid">
          <window.Kpi label="Revenue" value={window.fmtMoney(proj.annRev, {short:true})}/>
          <window.Kpi label="EBITDA" value={window.fmtMoney(proj.annEbitda, {short:true})}/>
          <window.Kpi label="Net Profit" value={window.fmtMoney(proj.npat.reduce((a,b)=>a+b,0), {short:true})} color={proj.npat.reduce((a,b)=>a+b,0)>=0?"#10B981":"#EF4444"}/>
          <window.Kpi label="EBITDA Margin" value={window.fmtPct(proj.annEbitda/proj.annRev)}/>
        </div>
      </div>
    </div>
  );
};
