// Scenario data extracted from the EXL Cloud 3-Way Driver-based Financial Model
// Columns: D=Live, E=Base, F=Best, G=Worst, H=Monte Carlo (sample), I=Bottom Range, J=Top Range
// All four user-editable scenarios start as identical to their preset values.

// Three editable scenarios. "Live" is not a scenario — it is whichever scenario
// is currently selected as live (mirrors Excel cell N34 "Scenario Selection").
window.SCENARIO_PRESETS = {
  Base:   { color: "#0EA5E9", label: "Base" },
  Best:   { color: "#10B981", label: "Best" },
  Worst:  { color: "#EF4444", label: "Worst" },
};
window.LIVE_COLOR = "#4F46E5";

// Driver definitions, grouped. Each driver has: id, label, group, format, range[min,max], values per scenario.
window.DRIVER_GROUPS = [
  {
    id: "valuation",
    title: "Valuation",
    drivers: [
      { id: "rev_mult_tv",  label: "Revenue Multiple — Terminal Value",       fmt: "x",   range: [2, 5],   values: { Base: 4,    Best: 5,    Worst: 3    } },
      { id: "ebitda_mult_tv", label: "EBITDA Multiple — Terminal Value",      fmt: "x",   range: [6, 10],  values: { Base: 7,    Best: 9,    Worst: 5.5  } },
      { id: "rev_mult_dr",  label: "Revenue Multiple — Discount Rate",        fmt: "%",   range: [0.15, 0.20], values: { Base: 0.17, Best: 0.16, Worst: 0.19 } },
      { id: "ebitda_mult_dr", label: "EBITDA Multiple — Discount Rate",       fmt: "%",   range: [0.15, 0.20], values: { Base: 0.17, Best: 0.16, Worst: 0.19 } },
    ]
  },
  {
    id: "interest",
    title: "Interest Rates",
    drivers: [
      { id: "int_cash",   label: "Interest on Cash (% p.a.)",   fmt: "%", range: [0.04, 0.07], values: { Base: 0.05, Best: 0.06, Worst: 0.04 } },
      { id: "int_debt_1", label: "Interest on Debt 1 (% p.a.)", fmt: "%", range: [0.04, 0.07], values: { Base: 0.05, Best: 0.04, Worst: 0.07 } },
      { id: "int_debt_2", label: "Interest on Debt 2 (% p.a.)", fmt: "%", range: [0.04, 0.07], values: { Base: 0.06, Best: 0.05, Worst: 0.08 } },
      { id: "int_debt_3", label: "Interest on Debt 3 (% p.a.)", fmt: "%", range: [0.04, 0.07], values: { Base: 0.07, Best: 0.06, Worst: 0.09 } },
    ]
  },
  {
    id: "rev_growth",
    title: "Revenue Growth",
    drivers: [
      { id: "g_sales",        label: "Sales Growth",                   fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_sales_p1",     label: "Sales — Placeholder 1",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_sales_p2",     label: "Sales — Placeholder 2",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_sales_p3",     label: "Sales — Placeholder 3",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_sales_p4",     label: "Sales — Placeholder 4",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_other_sales",  label: "Other Sales Growth",             fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_other_p1",     label: "Other Sales — Placeholder 1",    fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_other_p2",     label: "Other Sales — Placeholder 2",    fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_other_p3",     label: "Other Sales — Placeholder 3",    fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_other_p4",     label: "Other Sales — Placeholder 4",    fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
    ]
  },
  {
    id: "cogs_growth",
    title: "Cost of Goods Sold Growth",
    drivers: [
      { id: "g_cogs",     label: "COGS Growth",                   fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_cogs_p1",  label: "COGS — Placeholder 1",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_cogs_p2",  label: "COGS — Placeholder 2",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_cogs_p3",  label: "COGS — Placeholder 3",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_cogs_p4",  label: "COGS — Placeholder 4",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
    ]
  },
  {
    id: "exp_growth",
    title: "Operating Expenses Growth",
    drivers: [
      { id: "g_advertising", label: "Advertising",        fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_insurance",   label: "Insurance",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_licenses",    label: "Licenses & Permits", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_marketing",   label: "Marketing",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_opex",        label: "Operating Expenditure", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_prof_fees",   label: "Professional Fees",  fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_rent",        label: "Rent",               fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_sga",         label: "SG&A",               fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_travel",      label: "Travel & Entertainment", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_utilities",   label: "Utilities",          fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_exp_p1",      label: "Expense — Placeholder 1", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_exp_p2",      label: "Expense — Placeholder 2", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_exp_p3",      label: "Expense — Placeholder 3", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_exp_p4",      label: "Expense — Placeholder 4", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
      { id: "g_exp_p5",      label: "Expense — Placeholder 5", fmt: "%", range: [0.05, 0.15], values: { Base: 0.10, Best: 0.15, Worst: 0.05 } },
    ]
  },
  {
    id: "wc",
    title: "Working Capital (days)",
    drivers: [
      { id: "ar_a", label: "Receivable Profile A — Days Delay", fmt: "d", range: [1, 180], values: { Base: 30,  Best: 1,  Worst: 60  } },
      { id: "ar_b", label: "Receivable Profile B — Days Delay", fmt: "d", range: [1, 180], values: { Base: 60,  Best: 30, Worst: 90  } },
      { id: "ar_c", label: "Receivable Profile C — Days Delay", fmt: "d", range: [1, 180], values: { Base: 90,  Best: 60, Worst: 120 } },
      { id: "ar_d", label: "Receivable Profile D — Days Delay", fmt: "d", range: [1, 180], values: { Base: 120, Best: 90, Worst: 180 } },
      { id: "ap_a", label: "Payable Profile A — Days Delay",    fmt: "d", range: [1, 180], values: { Base: 30,  Best: 1,  Worst: 60  } },
      { id: "ap_b", label: "Payable Profile B — Days Delay",    fmt: "d", range: [1, 180], values: { Base: 60,  Best: 30, Worst: 90  } },
      { id: "ap_c", label: "Payable Profile C — Days Delay",    fmt: "d", range: [1, 180], values: { Base: 90,  Best: 60, Worst: 120 } },
      { id: "ap_d", label: "Payable Profile D — Days Delay",    fmt: "d", range: [1, 180], values: { Base: 120, Best: 90, Worst: 180 } },
      { id: "inv_a", label: "Inventory Profile A — Holding Days", fmt: "d", range: [1, 180], values: { Base: 30, Best: 1,  Worst: 60  } },
      { id: "inv_b", label: "Inventory Profile B — Holding Days", fmt: "d", range: [1, 180], values: { Base: 60, Best: 30, Worst: 90  } },
      { id: "inv_c", label: "Inventory Profile C — Holding Days", fmt: "d", range: [1, 180], values: { Base: 90, Best: 60, Worst: 120 } },
    ]
  },
];

// Reference month-1 actuals (Jan-23) used as the engine baseline.
window.BASELINE = {
  months: ["Jan-23","Feb-23","Mar-23","Apr-23","May-23","Jun-23","Jul-23","Aug-23","Sep-23","Oct-23","Nov-23","Dec-23"],
  // Live-scenario reference values (in $)
  // Calibrated so Jan-23 EBITDA matches Excel reference of ~39,491.
  // The Excel "Total Expenses" line is reported net of an offsetting other-revenue stream
  // (~$33k/mo) that we fold into the rev0 baseline.
  rev0: 115114,                    // sales revenue (for AR calc)
  otherIncome0: 33375,             // other income that flows into EBITDA but not AR
  cogs0: -43982,
  swPattern: [-23796,-26328,-42530,-45061,-45061,-38659,-53403,-53403,-53403,-53403,-53403,-38834],
  expBase: -40003,
  otherExpBase: -1217,
  cashOpen: 30000,                 // ~Jan close in Excel (gives realistic AR/AP roll-forward)
  arOpen: 96676,
  apOpen: 56452,
  invOpen: 6597,
  ppeOpen: 53000,
  debtOpen: 80000,
  equityOpen: 154530,
  depMonthly: -446,
  amortMonthly: -198,
  taxRate: 0.27,
};
