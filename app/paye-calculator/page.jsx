"use client";

import { useState, useMemo } from "react";

const TAX_BRACKETS = [
  { min: 0,       max: 237100,  rate: 0.18, base: 0 },
  { min: 237101,  max: 370500,  rate: 0.26, base: 42678 },
  { min: 370501,  max: 512800,  rate: 0.31, base: 77362 },
  { min: 512801,  max: 673000,  rate: 0.36, base: 121475 },
  { min: 673001,  max: 857900,  rate: 0.39, base: 179147 },
  { min: 857901,  max: 1817000, rate: 0.41, base: 251258 },
  { min: 1817001, max: Infinity, rate: 0.45, base: 644489 },
];

const PRIMARY_REBATE   = 17235;
const SECONDARY_REBATE = 9444;
const TERTIARY_REBATE  = 3145;
const UIF_RATE         = 0.01;
const UIF_MAX_MONTHLY  = 177.12;

function calcAnnualTax(inc) {
  for (const b of TAX_BRACKETS) {
    if (inc <= b.max) return b.base + (inc - b.min) * b.rate;
  }
  return 0;
}

function getRebate(age) {
  if (age === "75plus") return PRIMARY_REBATE + SECONDARY_REBATE + TERTIARY_REBATE;
  if (age === "65to74") return PRIMARY_REBATE + SECONDARY_REBATE;
  return PRIMARY_REBATE;
}

function fmt(n) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR",
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);
}

export default function PayeCalculator() {
  const [grossInput, setGrossInput] = useState("");
  const [period, setPeriod]         = useState("monthly");
  const [age, setAge]               = useState("under65");

  const results = useMemo(() => {
    const raw = parseFloat(grossInput.replace(/,/g, "")) || 0;
    if (!raw) return null;
    const annualGross = period === "monthly" ? raw * 12 : raw;
    const rebate      = getRebate(age);
    const annualTax   = Math.max(0, calcAnnualTax(annualGross) - rebate);
    const annualUIF   = Math.min(annualGross * UIF_RATE, UIF_MAX_MONTHLY * 12);
    const annualNet   = annualGross - annualTax - annualUIF;
    const div         = period === "monthly" ? 12 : 1;
    return {
      gross: raw,
      paye:  annualTax  / div,
      uif:   annualUIF  / div,
      net:   annualNet  / div,
      rebateMonthly: rebate / div,
      annualGross, annualTax, annualUIF, annualNet,
      effectiveRate: annualGross > 0 ? (annualTax / annualGross) * 100 : 0,
    };
  }, [grossInput, period, age]);

  const hasValue = !!results;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #F5F2ED; --surface: #FFFFFF; --surface2: #F0EDE8;
          --text: #1A1714; --muted: #7A746E;
          --border: rgba(26,23,20,0.1); --border2: rgba(26,23,20,0.18);
          --green: #2D6A4F; --green-bg: #D8F3DC;
          --red-text: #9B2626;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #141210; --surface: #1E1B18; --surface2: #252119;
            --text: #F0EDE8; --muted: #8A847E;
            --border: rgba(240,237,232,0.1); --border2: rgba(240,237,232,0.18);
            --green: #52B788; --green-bg: #1B3A2B;
            --red-text: #E07070;
          }
        }
        body { background: var(--bg); font-family: 'Syne', sans-serif; color: var(--text); min-height: 100vh; }
        .page { max-width: 720px; margin: 0 auto; padding: 0 20px 48px; }

        .header { padding: 32px 0 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
        .site-name { font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; margin-bottom: 10px; }
        .page-title { font-size: clamp(28px, 5vw, 42px); font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; color: var(--text); }
        .rate-badge { flex-shrink: 0; margin-top: 4px; background: var(--green-bg); color: var(--green); font-size: 11px; font-weight: 600; font-family: 'DM Mono', monospace; padding: 6px 12px; border-radius: 99px; letter-spacing: 0.06em; white-space: nowrap; }

        .controls-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 24px; margin-bottom: 16px; }
        .control-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; display: block; margin-bottom: 8px; }
        .seg-control { display: flex; background: var(--surface2); border-radius: 12px; padding: 4px; gap: 4px; }
        .seg-btn { flex: 1; padding: 9px 12px; font-size: 13px; font-weight: 600; font-family: 'Syne', sans-serif; background: transparent; border: none; border-radius: 9px; color: var(--muted); cursor: pointer; transition: all 0.18s; text-align: center; }
        .seg-btn.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
        .age-select { width: 100%; background: var(--surface2); border: 1.5px solid var(--border); border-radius: 12px; padding: 10px 14px; font-size: 13px; font-family: 'Syne', sans-serif; font-weight: 600; color: var(--text); outline: none; cursor: pointer; appearance: none; -webkit-appearance: none; }
        .age-select:focus { border-color: var(--text); }

        .input-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; display: block; margin-bottom: 10px; }
        .input-wrap { display: flex; align-items: center; background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; transition: border-color 0.15s; margin-bottom: 16px; }
        .input-wrap:focus-within { border-color: var(--text); }
        .currency-prefix { padding: 0 4px 0 20px; font-size: 22px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--muted); pointer-events: none; user-select: none; }
        .amount-input { flex: 1; padding: 18px 20px 18px 6px; font-size: 26px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: -0.02em; background: transparent; border: none; outline: none; color: var(--text); width: 100%; }
        .amount-input::placeholder { color: var(--muted); opacity: 0.5; }

        .summary-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 12px; }
        .summary-card { background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; padding: 14px 16px; transition: opacity 0.2s; }
        .summary-card.empty { opacity: 0.45; }
        .summary-card.highlight { grid-column: span 2; background: var(--text); border-color: var(--text); }
        .card-label { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; margin-bottom: 6px; }
        .summary-card.highlight .card-label { color: rgba(245,242,237,0.5); }
        .card-value { font-size: 20px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: -0.02em; color: var(--text); }
        .summary-card.highlight .card-value { font-size: 28px; color: var(--bg); }
        .card-sub { font-size: 11px; color: var(--muted); margin-top: 3px; }
        .summary-card.highlight .card-sub { color: rgba(245,242,237,0.4); }

        .breakdown { background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; margin-bottom: 12px; transition: opacity 0.2s; }
        .breakdown.empty { opacity: 0.45; }
        .breakdown-title { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; padding: 12px 18px 10px; border-bottom: 1px solid var(--border); }
        .breakdown-row { display: flex; justify-content: space-between; align-items: center; padding: 11px 18px; border-bottom: 1px solid var(--border); font-size: 13px; }
        .breakdown-row:last-child { border-bottom: none; }
        .row-name { color: var(--muted); }
        .row-name.bold { color: var(--text); font-weight: 600; }
        .row-amount { font-family: 'DM Mono', monospace; font-weight: 500; color: var(--text); }
        .row-amount.negative { color: var(--red-text); }
        .row-amount.positive { color: var(--green); }
        .row-amount.bold { font-weight: 700; }

        .rate-section { background: var(--surface2); border-radius: 14px; padding: 14px 18px; margin-bottom: 12px; transition: opacity 0.2s; }
        .rate-section.empty { opacity: 0.45; }
        .rate-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .rate-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; }
        .rate-value { font-size: 16px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--text); }
        .rate-bar-bg { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
        .rate-bar-fill { height: 100%; background: var(--text); border-radius: 3px; transition: width 0.4s ease; }

        .annual-section { background: var(--surface2); border-radius: 14px; padding: 14px 18px; margin-bottom: 16px; transition: opacity 0.2s; }
        .annual-section.empty { opacity: 0.45; }
        .annual-title { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; margin-bottom: 12px; }
        .annual-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
        .annual-label { font-size: 11px; color: var(--muted); margin-bottom: 3px; }
        .annual-value { font-size: 13px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--text); }

        .info-strip { background: var(--surface2); border-radius: 12px; padding: 14px 18px; display: flex; align-items: flex-start; gap: 10px; margin-bottom: 24px; }
        .info-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); flex-shrink: 0; margin-top: 6px; }
        .info-text { font-size: 12px; color: var(--muted); line-height: 1.6; }
        .info-text strong { color: var(--text); font-weight: 600; }

        .seo-section { border-top: 1px solid var(--border); padding-top: 32px; margin-top: 8px; }
        .seo-h2 { font-size: 20px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 10px; }
        .seo-p { font-size: 14px; color: var(--muted); line-height: 1.75; margin-bottom: 20px; }
        .bracket-table { width: 100%; border-collapse: collapse; font-size: 13px; margin-bottom: 24px; }
        .bracket-table th { text-align: left; padding: 9px 14px; background: var(--surface2); color: var(--muted); font-size: 11px; font-family: 'DM Mono', monospace; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 600; }
        .bracket-table td { padding: 10px 14px; border-bottom: 1px solid var(--border); color: var(--muted); font-family: 'DM Mono', monospace; }
        .bracket-table tr:last-child td { border-bottom: none; }
        .bracket-table td:last-child { color: var(--text); font-weight: 600; }

        .footer { padding: 24px 0 0; border-top: 1px solid var(--border); margin-top: 32px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
        .footer-left { font-size: 11px; color: var(--muted); font-family: 'DM Mono', monospace; line-height: 1.6; }
        .footer-links { display: flex; gap: 16px; }
        .footer-link { font-size: 11px; color: var(--muted); text-decoration: none; font-family: 'DM Mono', monospace; transition: color 0.15s; }
        .footer-link:hover { color: var(--text); }
      `}</style>

      <div className="page">
        <header className="header">
          <div>
            <div className="site-name">sataxtools.co.za</div>
            <h1 className="page-title">PAYE Calculator<br />South Africa</h1>
          </div>
          <div className="rate-badge">2025 / 2026</div>
        </header>

        <div className="controls-row">
          <div>
            <span className="control-label">Income period</span>
            <div className="seg-control">
              {["monthly","annual"].map((p) => (
                <button key={p} className={`seg-btn ${period === p ? "active" : ""}`} onClick={() => setPeriod(p)}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="control-label">Age group</span>
            <select className="age-select" value={age} onChange={(e) => setAge(e.target.value)}>
              <option value="under65">Under 65</option>
              <option value="65to74">65 – 74</option>
              <option value="75plus">75 and older</option>
            </select>
          </div>
        </div>

        <label className="input-label" htmlFor="gross-input">
          Gross {period === "monthly" ? "monthly" : "annual"} salary
        </label>
        <div className="input-wrap">
          <span className="currency-prefix">R</span>
          <input id="gross-input" className="amount-input" type="text" inputMode="decimal" placeholder="0.00"
            value={grossInput} onChange={(e) => setGrossInput(e.target.value.replace(/[^0-9.]/g, ""))} autoComplete="off" />
        </div>

        <div className="summary-grid">
          <div className={`summary-card highlight ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">Monthly take-home pay</div>
            <div className="card-value">{hasValue ? fmt(results.net) : "—"}</div>
            <div className="card-sub">After PAYE and UIF deductions</div>
          </div>
          <div className={`summary-card ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">PAYE tax</div>
            <div className="card-value">{hasValue ? fmt(results.paye) : "—"}</div>
            <div className="card-sub">per month</div>
          </div>
          <div className={`summary-card ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">UIF contribution</div>
            <div className="card-value">{hasValue ? fmt(results.uif) : "—"}</div>
            <div className="card-sub">per month (capped)</div>
          </div>
        </div>

        <div className={`breakdown ${!hasValue ? "empty" : ""}`}>
          <div className="breakdown-title">Monthly breakdown</div>
          <div className="breakdown-row"><span className="row-name">Gross salary</span><span className="row-amount">{hasValue ? fmt(results.gross) : "—"}</span></div>
          <div className="breakdown-row"><span className="row-name">PAYE income tax</span><span className="row-amount negative">{hasValue ? `− ${fmt(results.paye)}` : "—"}</span></div>
          <div className="breakdown-row"><span className="row-name">UIF (1%, employee)</span><span className="row-amount negative">{hasValue ? `− ${fmt(results.uif)}` : "—"}</span></div>
          <div className="breakdown-row"><span className="row-name">Tax rebate applied</span><span className="row-amount positive">{hasValue ? `+ ${fmt(results.rebateMonthly)}` : "—"}</span></div>
          <div className="breakdown-row"><span className="row-name bold">Net take-home</span><span className="row-amount bold">{hasValue ? fmt(results.net) : "—"}</span></div>
        </div>

        <div className={`rate-section ${!hasValue ? "empty" : ""}`}>
          <div className="rate-header">
            <span className="rate-label">Effective tax rate</span>
            <span className="rate-value">{hasValue ? `${results.effectiveRate.toFixed(1)}%` : "—"}</span>
          </div>
          <div className="rate-bar-bg">
            <div className="rate-bar-fill" style={{ width: hasValue ? `${Math.min(results.effectiveRate, 45)}%` : "0%" }} />
          </div>
        </div>

        <div className={`annual-section ${!hasValue ? "empty" : ""}`}>
          <div className="annual-title">Annual totals</div>
          <div className="annual-grid">
            <div><div className="annual-label">Gross income</div><div className="annual-value">{hasValue ? fmt(results.annualGross) : "—"}</div></div>
            <div><div className="annual-label">Total PAYE</div><div className="annual-value">{hasValue ? fmt(results.annualTax) : "—"}</div></div>
            <div><div className="annual-label">Take-home</div><div className="annual-value">{hasValue ? fmt(results.annualNet) : "—"}</div></div>
          </div>
        </div>

        <div className="info-strip">
          <div className="info-dot" />
          <p className="info-text">
            Uses <strong>SARS 2025/2026 tax brackets</strong> with the primary rebate of <strong>R17,235</strong> applied automatically.
            Does not include medical aid credits or retirement annuity deductions — verify with your employer or a tax practitioner.
          </p>
        </div>

        <section className="seo-section">
          <h2 className="seo-h2">2025/2026 SA income tax brackets</h2>
          <p className="seo-p">South Africa uses a progressive tax system — the more you earn, the higher the rate on each additional rand.</p>
          <table className="bracket-table">
            <thead><tr><th>Taxable income</th><th>Rate</th></tr></thead>
            <tbody>
              <tr><td>R0 – R237,100</td><td>18%</td></tr>
              <tr><td>R237,101 – R370,500</td><td>26%</td></tr>
              <tr><td>R370,501 – R512,800</td><td>31%</td></tr>
              <tr><td>R512,801 – R673,000</td><td>36%</td></tr>
              <tr><td>R673,001 – R857,900</td><td>39%</td></tr>
              <tr><td>R857,901 – R1,817,000</td><td>41%</td></tr>
              <tr><td>R1,817,001 and above</td><td>45%</td></tr>
            </tbody>
          </table>
          <h2 className="seo-h2">What is PAYE?</h2>
          <p className="seo-p">PAYE stands for Pay As You Earn — income tax withheld from your salary each month by your employer and paid to SARS on your behalf.</p>
          <h2 className="seo-h2">Tax rebates for 2025/2026</h2>
          <p className="seo-p">Every taxpayer receives a primary rebate of R17,235. Those aged 65–74 get an additional R9,444. Those 75+ get a further R3,145 — meaning zero tax is owed below R95,750 annual income (under 65).</p>
        </section>

        <footer className="footer">
          <div className="footer-left">Rates correct for 2025/2026 tax year.<br />Not financial or tax advice — verify with SARS.</div>
          <nav className="footer-links">
            <a href="/vat-calculator" className="footer-link">VAT Calculator</a>
            <a href="/uif-calculator" className="footer-link">UIF Calculator</a>
            <a href="/provisional-tax" className="footer-link">Provisional Tax</a>
          </nav>
        </footer>
      </div>
    </>
  );
}
