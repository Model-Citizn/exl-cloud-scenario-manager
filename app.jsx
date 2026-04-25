// Main app — 3 scenarios (Base/Best/Worst). One is "Selected" (a.k.a. Live).
// Editing a scenario updates its drivers; switching the Selected Scenario changes what's projected on the dashboard.
const { useState: useS, useMemo: useM, useEffect: useE } = React;

function App() {
  const presets = window.SCENARIO_PRESETS;
  const groups = window.DRIVER_GROUPS;
  const scenarioNames = Object.keys(presets);

  // Editable driver state per scenario
  const initialStates = useM(() => {
    const states = {};
    for (const name of scenarioNames) {
      const flat = {};
      for (const g of groups) for (const dr of g.drivers) flat[dr.id] = dr.values[name];
      states[name] = flat;
    }
    return states;
  }, []);

  const [scenarioStates, setScenarioStates] = useS(initialStates);
  const [selected, setSelected]   = useS("Base");          // which scenario is Live
  const [editing,  setEditing]    = useS("Base");          // which scenario the sidebar edits
  const [view, setView] = useS("dashboard");
  const [dirty, setDirty] = useS({ Base: false, Best: false, Worst: false });

  const updateDriver = (id, v) => {
    setScenarioStates(s => ({ ...s, [editing]: { ...s[editing], [id]: v } }));
    setDirty(d => ({ ...d, [editing]: true }));
  };
  const resetScenario = (name) => {
    const flat = {};
    for (const g of groups) for (const dr of g.drivers) flat[dr.id] = dr.values[name];
    setScenarioStates(s => ({ ...s, [name]: flat }));
    setDirty(d => ({ ...d, [name]: false }));
  };

  const allProjs = useM(() => {
    const out = {};
    for (const n of scenarioNames) out[n] = window.runProjection(scenarioStates[n]);
    return out;
  }, [scenarioStates]);
  const liveProj = allProjs[selected];
  const editingDrivers = scenarioStates[editing];
  const editingColor = presets[editing].color;
  const liveColor = presets[selected].color;

  const [mc, setMc] = useS(null);
  const [mcRunning, setMcRunning] = useS(false);
  const runMC = () => {
    setMcRunning(true);
    setTimeout(() => {
      const out = window.runMonteCarlo(groups, scenarioStates, 1000);
      setMc(out); setMcRunning(false);
    }, 30);
  };

  return (
    <div className="app">
      <Header selected={selected} editing={editing} presets={presets} dirty={dirty}
              onSelect={setSelected} onEdit={setEditing} onReset={()=>resetScenario(editing)}
              view={view} onView={setView} liveProj={liveProj} />
      <div className="body">
        <aside className="sidebar">
          <div className="sb-head">
            <div className="sb-title">
              Edit Drivers — <span style={{color: editingColor}}>{editing}</span>
              {dirty[editing] && <span className="sb-dirty"> · modified</span>}
            </div>
            <div className="sb-sub">
              {selected === editing
                ? "This scenario is Live — changes apply to the dashboard immediately."
                : <>Editing <b>{editing}</b>. Live scenario is <b style={{color:liveColor}}>{selected}</b>.</>}
            </div>
            <div className="sb-tabs">
              {scenarioNames.map(n => (
                <button key={n} className={"sb-tab " + (editing===n?"active":"")} onClick={()=>setEditing(n)}
                        style={editing===n ? {borderColor: presets[n].color, color: presets[n].color}: null}>
                  <span className="dot" style={{background: presets[n].color}}></span>{n}
                  {dirty[n] && <span className="dirty">●</span>}
                </button>
              ))}
            </div>
          </div>
          <window.DriverPanel groups={groups} drivers={editingDrivers} onChange={updateDriver}
                              scenario={editing} scenarioColor={editingColor} />
        </aside>
        <main className="main">
          {view === "dashboard" && <Dashboard proj={liveProj} allProjs={allProjs} selected={selected} presets={presets} />}
          {view === "financials" && <Financials proj={liveProj} selected={selected} liveColor={liveColor} />}
          {view === "compare" && <window.CompareMatrix groups={groups} scenarioStates={scenarioStates} presets={presets} />}
          {view === "montecarlo" && <MonteCarlo mc={mc} runMC={runMC} running={mcRunning} />}
        </main>
        <aside className="rightbar">
          <window.OutputPanel proj={liveProj} scenarioColor={liveColor} selected={selected} />
        </aside>
      </div>
    </div>
  );
}

function Header({ selected, editing, presets, dirty, onSelect, onEdit, onReset, view, onView, liveProj }) {
  return (
    <header className="header">
      <div className="brand">
        <div className="brand-mark"></div>
        <div>
          <div className="brand-name">Cloud 3-Way Model</div>
          <div className="brand-sub">Scenario Manager · EXL Cloud</div>
        </div>
      </div>
      <nav className="topnav">
        {[["dashboard","Dashboard"],["financials","Financials"],["compare","Compare"],["montecarlo","Monte Carlo"]].map(([k,l])=>(
          <button key={k} className={"nav-btn "+(view===k?"active":"")} onClick={()=>onView(k)}>{l}</button>
        ))}
      </nav>
      <div className="header-right">
        <div className="live-picker">
          <span className="lp-label">Live Scenario</span>
          <div className="scenario-tabs">
            {Object.keys(presets).map(n => {
              const p = presets[n];
              const isLive = n === selected;
              return (
                <button key={n} className={"scn-tab " + (isLive?"active":"")} onClick={()=>onSelect(n)}
                        style={isLive ? { borderColor: p.color, color: p.color, borderWidth: "1.5px" } : null}>
                  <span className="dot" style={{background: p.color}}></span>
                  <span>{n}</span>
                  {dirty[n] && <span className="dirty" title="Modified from preset">●</span>}
                </button>
              );
            })}
          </div>
        </div>
        <button className="reset-btn" onClick={onReset} title={`Reset ${editing} to preset values`}>Reset {editing}</button>
      </div>
    </header>
  );
}

function Dashboard({ proj, allProjs, selected, presets }) {
  const months = proj.months;
  const cashSeries = Object.keys(presets).map(n => ({
    name: n, color: presets[n].color, data: allProjs[n].cash, fill: n === selected
  }));
  return (
    <div className="dash">
      <div className="live-banner" style={{borderColor: presets[selected].color}}>
        <span className="lb-dot" style={{background: presets[selected].color}}></span>
        Showing <b style={{color:presets[selected].color}}>{selected}</b> scenario as Live · use the Live Scenario picker (top right) to switch.
      </div>
      <div className="dash-row dash-kpis">
        <window.Kpi label="FY Revenue" value={window.fmtMoney(proj.annRev, {short:true})} sub="12-month projection" />
        <window.Kpi label="FY EBITDA" value={window.fmtMoney(proj.annEbitda, {short:true})} sub={window.fmtPct(proj.annEbitda/proj.annRev)+" margin"} color="#0EA5E9"/>
        <window.Kpi label="Net Profit" value={window.fmtMoney(proj.npat.reduce((a,b)=>a+b,0), {short:true})} color={proj.npat.reduce((a,b)=>a+b,0)>=0?"#10B981":"#EF4444"} />
        <window.Kpi label="Closing Cash" value={window.fmtMoney(proj.cash[proj.cash.length-1], {short:true})} sub={months[months.length-1]} />
        <window.Kpi label="Lowest Cash" value={window.fmtMoney(proj.valuation.lowCash, {short:true})} sub={months[proj.valuation.lowCashMonth]} color={proj.valuation.lowCash<0?"#EF4444":"#0F172A"} />
      </div>

      <div className="dash-row two-col">
        <div className="card">
          <div className="card-head">
            <div className="card-title">Cash Position — Scenario Comparison</div>
            <div className="card-sub">Closing bank balance across all three scenarios</div>
          </div>
          <window.LineChart series={cashSeries} months={months} height={260} />
          <div className="legend">
            {cashSeries.map(s => (
              <div key={s.name} className="legend-item">
                <span className="dot" style={{background:s.color}}></span>{s.name}{s.name===selected?" (Live)":""}
                <span className="legend-val">{window.fmtMoney(s.data[s.data.length-1],{short:true})}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="card-head">
            <div className="card-title">Revenue vs EBITDA</div>
            <div className="card-sub">Live scenario · monthly</div>
          </div>
          <window.LineChart
            series={[
              { name: "Revenue", color: "#0F172A", data: proj.rev },
              { name: "EBITDA", color: presets[selected].color, data: proj.ebitda },
            ]}
            months={months} height={260}
          />
          <div className="legend">
            <div className="legend-item"><span className="dot" style={{background:"#0F172A"}}></span>Revenue<span className="legend-val">{window.fmtMoney(proj.annRev,{short:true})}</span></div>
            <div className="legend-item"><span className="dot" style={{background:presets[selected].color}}></span>EBITDA<span className="legend-val">{window.fmtMoney(proj.annEbitda,{short:true})}</span></div>
          </div>
        </div>
      </div>

      <div className="dash-row two-col">
        <div className="card">
          <div className="card-head">
            <div className="card-title">Monthly Net Profit</div>
            <div className="card-sub">After-tax, by month</div>
          </div>
          <window.BarChart data={proj.npat} months={months} color={presets[selected].color} height={200}/>
        </div>
        <div className="card">
          <div className="card-head">
            <div className="card-title">Working Capital</div>
            <div className="card-sub">AR · AP · Inventory</div>
          </div>
          <window.LineChart
            series={[
              { name: "AR", color: "#0EA5E9", data: proj.ar },
              { name: "AP", color: "#F59E0B", data: proj.ap },
              { name: "Inventory", color: "#10B981", data: proj.inv },
            ]}
            months={months} height={200}
          />
          <div className="legend">
            <div className="legend-item"><span className="dot" style={{background:"#0EA5E9"}}></span>AR</div>
            <div className="legend-item"><span className="dot" style={{background:"#F59E0B"}}></span>AP</div>
            <div className="legend-item"><span className="dot" style={{background:"#10B981"}}></span>Inventory</div>
          </div>
        </div>
      </div>

      <div className="dash-row">
        <div className="card">
          <div className="card-head">
            <div className="card-title">Summary Income Statement & Balance Sheet</div>
            <div className="card-sub">{selected} scenario · 12-month detail</div>
          </div>
          <window.FinTable proj={proj} months={months}/>
        </div>
      </div>
    </div>
  );
}

function Financials({ proj, selected, liveColor }) {
  return (
    <div className="financials">
      <div className="card">
        <div className="card-head">
          <div className="card-title">Full Financial Projection — <span style={{color:liveColor}}>{selected}</span></div>
          <div className="card-sub">Income statement, cash flow & balance sheet by month</div>
        </div>
        <window.FinTable proj={proj} months={proj.months} />
      </div>
    </div>
  );
}

function MonteCarlo({ mc, runMC, running }) {
  const stat = (arr) => {
    if (!arr || !arr.length) return null;
    const sorted = [...arr].sort((a,b)=>a-b);
    const p = (q) => sorted[Math.floor(q*sorted.length)];
    const mean = arr.reduce((a,b)=>a+b,0)/arr.length;
    return { mean, p10: p(0.1), p50: p(0.5), p90: p(0.9), min: sorted[0], max: sorted[sorted.length-1] };
  };
  const evStat = mc && stat(mc.evs);
  const peakStat = mc && stat(mc.peaks);
  const lowStat = mc && stat(mc.lows);
  const npStat = mc && stat(mc.npats);

  return (
    <div className="mc">
      <div className="card">
        <div className="card-head">
          <div className="card-title">Monte Carlo Simulation</div>
          <div className="card-sub">1,000 random draws between Best/Worst bounds for every driver</div>
          <button className="run-btn" onClick={runMC} disabled={running}>
            {running ? "Running…" : mc ? "Re-run" : "Run 1,000 simulations"}
          </button>
        </div>
        {!mc && !running && <div className="mc-empty">Click <strong>Run</strong> to simulate. Each run samples each driver uniformly between its Best and Worst bound, then projects 12 months and the terminal valuation.</div>}
        {mc && (
          <div className="mc-grid">
            <McTile title="Enterprise Value (EBITDA mult.)" stat={evStat} values={mc.evs} color="#4F46E5"/>
            <McTile title="Peak Cash" stat={peakStat} values={mc.peaks} color="#10B981"/>
            <McTile title="Lowest Cash" stat={lowStat} values={mc.lows} color="#F59E0B"/>
            <McTile title="FY Net Profit" stat={npStat} values={mc.npats} color="#0EA5E9"/>
          </div>
        )}
      </div>
    </div>
  );
}

function McTile({ title, stat, values, color }) {
  return (
    <div className="mc-tile">
      <div className="mct-title">{title}</div>
      <window.Histogram values={values} color={color} height={120}/>
      <div className="mct-stats">
        <div><span>P10</span><b>{window.fmtMoney(stat.p10,{short:true})}</b></div>
        <div><span>Median</span><b>{window.fmtMoney(stat.p50,{short:true})}</b></div>
        <div><span>Mean</span><b>{window.fmtMoney(stat.mean,{short:true})}</b></div>
        <div><span>P90</span><b>{window.fmtMoney(stat.p90,{short:true})}</b></div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
