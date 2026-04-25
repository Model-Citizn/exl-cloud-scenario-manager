// Projection engine — runs a 12-month 3-statement projection from driver values.
// Driver shape: flat object of { driver_id: number }
// Returns: { months[], rev[], cogs[], sw[], opex[], otherExp[], ebitda[], dep[], amort[], ebt[], tax[], npat[],
//            ar[], ap[], inv[], ppe[], cash[], debt[], equity[], totalAssets[], totalLiab[], totalEquity[],
//            valuation: { revMultEV, ebitdaMultEV, peakCash, peakCashMonth, lowCash, lowCashMonth }}

window.runProjection = function runProjection(d) {
  const B = window.BASELINE;
  const N = 12;
  const months = B.months.slice();

  // Compose blended growth rates from sub-drivers (simple average of group)
  const avg = (ids) => ids.reduce((s,k)=>s+(d[k]||0),0)/ids.length;
  const gRev = avg(["g_sales","g_sales_p1","g_sales_p2","g_sales_p3","g_sales_p4",
                    "g_other_sales","g_other_p1","g_other_p2","g_other_p3","g_other_p4"]);
  const gCogs = avg(["g_cogs","g_cogs_p1","g_cogs_p2","g_cogs_p3","g_cogs_p4"]);
  const gExp  = avg(["g_advertising","g_insurance","g_licenses","g_marketing","g_opex",
                     "g_prof_fees","g_rent","g_sga","g_travel","g_utilities",
                     "g_exp_p1","g_exp_p2","g_exp_p3","g_exp_p4","g_exp_p5"]);

  // Convert annual growth to monthly compounding
  const mRev = Math.pow(1 + gRev, 1/12) - 1;
  const mCogs = Math.pow(1 + gCogs, 1/12) - 1;
  const mExp = Math.pow(1 + gExp, 1/12) - 1;

  const rev=[], cogs=[], sw=[], opex=[], otherExp=[], ebitda=[], dep=[], amort=[], ebt=[], tax=[], npat=[];
  const ar=[], ap=[], inv=[], ppe=[], cash=[], debt=[], equity=[];
  const totalAssets=[], totalLiab=[], totalEquity=[];

  // Working capital — average of profile days from group
  const arDays = (d.ar_a + d.ar_b + d.ar_c + d.ar_d) / 4;
  const apDays = (d.ap_a + d.ap_b + d.ap_c + d.ap_d) / 4;
  const invDays = (d.inv_a + d.inv_b + d.inv_c) / 3;

  // Calibrate opening WC so first-month change in WC ≈ 0 (matches steady-state in Excel)
  const arOpenCal = (B.rev0 * arDays) / 30;
  const apOpenCal = (-B.cogs0 * apDays) / 30;
  const invOpenCal = (-B.cogs0 * invDays) / 30;
  let cashPrev = B.cashOpen;
  let arPrev = arOpenCal;
  let apPrev = apOpenCal;
  let invPrev = invOpenCal;
  let ppePrev = B.ppeOpen;
  let debtPrev = B.debtOpen;
  let equityPrev = B.equityOpen;

  for (let i=0; i<N; i++) {
    const r = B.rev0 * Math.pow(1+mRev, i);
    const oi = (B.otherIncome0 || 0) * Math.pow(1+mRev, i);
    const c = B.cogs0 * Math.pow(1+mCogs, i);
    const sWage = B.swPattern[i];
    const e = B.expBase * Math.pow(1+mExp, i);
    const oe = B.otherExpBase * Math.pow(1+mExp, i);
    const eb = r + oi + c + sWage + e + oe;
    const dp = B.depMonthly;
    const am = B.amortMonthly;

    // Interest income on cash, expense on debt (apply blended debt rate)
    const intCash = (cashPrev * (d.int_cash || 0)) / 12;
    const debtRate = ((d.int_debt_1||0) + (d.int_debt_2||0) + (d.int_debt_3||0)) / 3;
    const intDebt = -(debtPrev * debtRate) / 12;

    const ebtVal = eb + dp + am + intCash + intDebt;
    const taxVal = ebtVal > 0 ? -ebtVal * B.taxRate : 0;
    const np = ebtVal + taxVal;

    // BS roll-forward — AR/AP/Inv from days (use sales-rev only for AR)
    const arNew = (r * arDays) / 30;
    const apNew = (-c * apDays) / 30;           // AP ≈ monthly COGS × days/30
    const invNew = (-c * invDays) / 30;
    const ppeNew = ppePrev + dp + am;           // depreciation reduces PPE

    // Working capital change → cash
    const wcChange = (arNew - arPrev) - (apNew - apPrev) + (invNew - invPrev);
    const cashNew = cashPrev + np - dp - am - wcChange;
    const debtNew = debtPrev;                   // assume flat
    const equityNew = equityPrev + np;

    rev.push(r + oi); cogs.push(c); sw.push(sWage); opex.push(e); otherExp.push(oe);
    ebitda.push(eb); dep.push(dp); amort.push(am);
    ebt.push(ebtVal); tax.push(taxVal); npat.push(np);
    ar.push(arNew); ap.push(apNew); inv.push(invNew); ppe.push(ppeNew);
    cash.push(cashNew); debt.push(debtNew); equity.push(equityNew);

    const ta = cashNew + arNew + invNew + ppeNew;
    const tl = apNew + debtNew;
    totalAssets.push(ta); totalLiab.push(tl); totalEquity.push(ta - tl);

    cashPrev=cashNew; arPrev=arNew; apPrev=apNew; invPrev=invNew;
    ppePrev=ppeNew; debtPrev=debtNew; equityPrev=equityNew;
  }

  // Valuation — terminal-year (annualized run-rate) × multiple, discounted
  const annRev = rev.reduce((a,b)=>a+b,0);
  const annEbitda = ebitda.reduce((a,b)=>a+b,0);
  const revMult = d.rev_mult_tv || 0;
  const ebitMult = d.ebitda_mult_tv || 0;
  const revDR = d.rev_mult_dr || 0;
  const ebitDR = d.ebitda_mult_dr || 0;
  // Simple 5-year-out terminal value discounted to today
  const grow5 = Math.pow(1+gRev, 5);
  const growEb5 = Math.pow(1+gRev*0.95, 5); // EBITDA modestly trails rev growth
  const revMultEV = (annRev * grow5 * revMult) / Math.pow(1+revDR, 5);
  const ebitdaMultEV = (annEbitda * growEb5 * ebitMult) / Math.pow(1+ebitDR, 5);

  // Peak / Lowest cash
  let peakCash = -Infinity, peakCashMonth = 0, lowCash = Infinity, lowCashMonth = 0;
  cash.forEach((v, i) => {
    if (v > peakCash) { peakCash = v; peakCashMonth = i; }
    if (v < lowCash) { lowCash = v; lowCashMonth = i; }
  });

  return {
    months, rev, cogs, sw, opex, otherExp, ebitda, dep, amort, ebt, tax, npat,
    ar, ap, inv, ppe, cash, debt, equity, totalAssets, totalLiab, totalEquity,
    annRev, annEbitda,
    valuation: { revMultEV, ebitdaMultEV, peakCash, peakCashMonth, lowCash, lowCashMonth }
  };
};

// Monte Carlo: sample uniformly between Worst and Best for each driver, run N sims, return distributions
window.runMonteCarlo = function (driverGroups, scenarios, nSims = 500) {
  const evs = [], peaks = [], lows = [], npats = [];
  for (let s = 0; s < nSims; s++) {
    const d = {};
    for (const g of driverGroups) {
      for (const dr of g.drivers) {
        const lo = Math.min(dr.values.Best, dr.values.Worst);
        const hi = Math.max(dr.values.Best, dr.values.Worst);
        d[dr.id] = lo + Math.random() * (hi - lo);
      }
    }
    const r = window.runProjection(d);
    evs.push(r.valuation.ebitdaMultEV);
    peaks.push(r.valuation.peakCash);
    lows.push(r.valuation.lowCash);
    npats.push(r.npat.reduce((a,b)=>a+b,0));
  }
  return { evs, peaks, lows, npats };
};
