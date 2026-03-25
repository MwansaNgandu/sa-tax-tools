"use client";

import { useState, useMemo } from "react";

// 2025/2026 UIF constants
const UIF_RATE        = 0.01;   // 1% employee, 1% employer
const UIF_MAX_MONTHLY = 177.12; // monthly cap (ceiling wage * 1%)
const UIF_CEILING     = 17712;  // monthly remuneration ceiling

function fmt(n) {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency", currency: "ZAR",
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(n);
}

export default function UifCalculator() {
  const [grossInput, setGrossInput] = useState("");
  const [period, setPeriod]         = useState("monthly");

  const results = useMemo(() => {
    const raw = parseFloat(grossInput.replace(/,/g, "")) || 0;
    if (!raw) return null;
    const monthly      = period === "monthly" ? raw : raw / 12;
    const capped       = Math.min(monthly, UIF_CEILING);
    const employee     = capped * UIF_RATE;
    const employer     = capped * UIF_RATE;
    const total        = employee + employer;
    const isCapped     = monthly >= UIF_CEILING;
    const annEmployee  = employee * 12;
    const annEmployer  = employer * 12;
    const annTotal     = total * 12;
    return { monthly, capped, employee, employer, total, isCapped, annEmployee, annEmployer, annTotal };
  }, [grossInput, period]);

  const hasValue = !!results;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #F5F2ED; --surface: #FFFFFF; --surface2: #F0EDE8;
          --text: #1A1714; --muted: #7A746E;
          --border: rgba(26,23,20,0.1);
          --green: #2D6A4F; --green-bg: #D8F3DC;
          --amber: #92600A; --amber-bg: #FEF3DB;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #141210; --surface: #1E1B18; --surface2: #252119;
            --text: #F0EDE8; --muted: #8A847E;
            --border: rgba(240,237,232,0.1);
            --green: #52B788; --green-bg: #1B3A2B;
            --amber: #D4A84B; --amber-bg: #2C2110;
          }
        }
        body { background: var(--bg); font-family: 'Syne', sans-serif; color: var(--text); min-height: 100vh; }
        .page { max-width: 720px; margin: 0 auto; padding: 0 20px 48px; }

        .header { padding: 32px 0 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; }
        .site-name { font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; margin-bottom: 10px; }
        .page-title { font-size: clamp(28px, 5vw, 42px); font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; }
        .rate-badge { flex-shrink: 0; margin-top: 4px; background: var(--green-bg); color: var(--green); font-size: 11px; font-weight: 600; font-family: 'DM Mono', monospace; padding: 6px 12px; border-radius: 99px; letter-spacing: 0.06em; white-space: nowrap; }

        .period-nav { margin-top: 24px; margin-bottom: 16px; display: flex; gap: 4px; background: var(--surface2); border-radius: 12px; padding: 4px; max-width: 280px; }
        .period-btn { flex: 1; padding: 9px 14px; font-size: 13px; font-weight: 600; font-family: 'Syne', sans-serif; background: transparent; border: none; border-radius: 9px; color: var(--muted); cursor: pointer; transition: all 0.18s; text-align: center; }
        .period-btn.active { background: var(--surface); color: var(--text); box-shadow: 0 1px 4px rgba(0,0,0,0.08); }

        .input-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; display: block; margin-bottom: 10px; }
        .input-wrap { display: flex; align-items: center; background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; transition: border-color 0.15s; margin-bottom: 16px; }
        .input-wrap:focus-within { border-color: var(--text); }
        .currency-prefix { padding: 0 4px 0 20px; font-size: 22px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--muted); pointer-events: none; user-select: none; }
        .amount-input { flex: 1; padding: 18px 20px 18px 6px; font-size: 26px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: -0.02em; background: transparent; border: none; outline: none; color: var(--text); width: 100%; }
        .amount-input::placeholder { color: var(--muted); opacity: 0.5; }

        .cap-notice { display: flex; align-items: flex-start; gap: 10px; background: var(--amber-bg); border-radius: 10px; padding: 11px 14px; margin-bottom: 14px; font-size: 12px; color: var(--amber); line-height: 1.55; }
        .cap-notice-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--amber); flex-shrink: 0; margin-top: 5px; }
        .cap-notice.hidden { display: none; }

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
        .row-amount.bold { font-weight: 700; }
        .row-amount.green { color: var(--green); }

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
        .facts-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-bottom: 24px; }
        .fact-card { background: var(--surface); border: 1.5px solid var(--border); border-radius: 12px; padding: 16px 18px; }
        .fact-title { font-size: 13px; font-weight: 700; margin-bottom: 6px; }
        .fact-body { font-size: 12px; color: var(--muted); line-height: 1.6; }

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
            <h1 className="page-title">UIF Calculator<br />South Africa</h1>
          </div>
          <div className="rate-badge">1% · Capped</div>
        </header>

        <nav className="period-nav">
          {["monthly", "annual"].map((p) => (
            <button key={p} className={`period-btn ${period === p ? "active" : ""}`} onClick={() => setPeriod(p)}>
              {p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </nav>

        <label className="input-label" htmlFor="gross-input">
          Gross {period === "monthly" ? "monthly" : "annual"} salary
        </label>
        <div className="input-wrap">
          <span className="currency-prefix">R</span>
          <input
            id="gross-input"
            className="amount-input"
            type="text"
            inputMode="decimal"
            placeholder="0.00"
            value={grossInput}
            onChange={(e) => setGrossInput(e.target.value.replace(/[^0-9.]/g, ""))}
            autoComplete="off"
          />
        </div>

        {/* Cap notice */}
        <div className={`cap-notice ${!hasValue || !results.isCapped ? "hidden" : ""}`}>
          <div className="cap-notice-dot" />
          <span>
            Your salary exceeds the UIF ceiling of <strong>R17,712/month</strong>. UIF is calculated on R17,712 only — contributions are capped at R177.12/month per party.
          </span>
        </div>

        {/* Summary cards */}
        <div className="summary-grid">
          <div className={`summary-card highlight ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">Your monthly UIF contribution</div>
            <div className="card-value">{hasValue ? fmt(results.employee) : "—"}</div>
            <div className="card-sub">Deducted from your pay by your employer</div>
          </div>
          <div className={`summary-card ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">Employer also pays</div>
            <div className="card-value">{hasValue ? fmt(results.employer) : "—"}</div>
            <div className="card-sub">Matched contribution to UIF</div>
          </div>
          <div className={`summary-card ${!hasValue ? "empty" : ""}`}>
            <div className="card-label">Total to UIF fund</div>
            <div className="card-value">{hasValue ? fmt(results.total) : "—"}</div>
            <div className="card-sub">Combined monthly contribution</div>
          </div>
        </div>

        {/* Breakdown */}
        <div className={`breakdown ${!hasValue ? "empty" : ""}`}>
          <div className="breakdown-title">Monthly breakdown</div>
          <div className="breakdown-row">
            <span className="row-name">Gross salary</span>
            <span className="row-amount">{hasValue ? fmt(results.monthly) : "—"}</span>
          </div>
          <div className="breakdown-row">
            <span className="row-name">UIF remuneration ceiling</span>
            <span className="row-amount">{fmt(UIF_CEILING)}</span>
          </div>
          <div className="breakdown-row">
            <span className="row-name">Contributable amount</span>
            <span className="row-amount">{hasValue ? fmt(results.capped) : "—"}</span>
          </div>
          <div className="breakdown-row">
            <span className="row-name">Employee contribution (1%)</span>
            <span className="row-amount">{hasValue ? fmt(results.employee) : "—"}</span>
          </div>
          <div className="breakdown-row">
            <span className="row-name">Employer contribution (1%)</span>
            <span className="row-amount green">{hasValue ? fmt(results.employer) : "—"}</span>
          </div>
          <div className="breakdown-row">
            <span className="row-name bold">Total UIF contribution</span>
            <span className="row-amount bold">{hasValue ? fmt(results.total) : "—"}</span>
          </div>
        </div>

        {/* Annual totals */}
        <div className={`annual-section ${!hasValue ? "empty" : ""}`}>
          <div className="annual-title">Annual totals</div>
          <div className="annual-grid">
            <div>
              <div className="annual-label">You contribute</div>
              <div className="annual-value">{hasValue ? fmt(results.annEmployee) : "—"}</div>
            </div>
            <div>
              <div className="annual-label">Employer contributes</div>
              <div className="annual-value">{hasValue ? fmt(results.annEmployer) : "—"}</div>
            </div>
            <div>
              <div className="annual-label">Total to UIF</div>
              <div className="annual-value">{hasValue ? fmt(results.annTotal) : "—"}</div>
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="info-strip">
          <div className="info-dot" />
          <p className="info-text">
            UIF contributions are <strong>1% from the employee</strong> and <strong>1% from the employer</strong>, calculated on the lesser of your actual salary or the monthly ceiling of <strong>R17,712</strong>. Contributions are paid to the Department of Employment and Labour and fund unemployment, illness, maternity, and dependant benefits.
          </p>
        </div>

        {/* SEO content */}
        <section className="seo-section">
          <h2 className="seo-h2">What is UIF in South Africa?</h2>
          <p className="seo-p">
            The Unemployment Insurance Fund (UIF) is a South African government fund that provides short-term relief to workers who become unemployed, unable to work due to illness or maternity, or whose dependants have lost income due to the worker&apos;s death. Both employees and employers contribute 1% of the employee&apos;s monthly remuneration, up to the monthly ceiling.
          </p>

          <div className="facts-grid">
            <div className="fact-card">
              <div className="fact-title">Employee contribution</div>
              <div className="fact-body">1% of your monthly salary, up to a maximum of R177.12 per month. Deducted automatically by your employer.</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Employer contribution</div>
              <div className="fact-body">Your employer contributes a matching 1% on your behalf — this does not come out of your salary. It is an additional cost to your employer.</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Monthly ceiling</div>
              <div className="fact-body">Contributions are capped at a remuneration ceiling of R17,712/month. If you earn more, UIF is still only calculated on R17,712.</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Who is exempt?</div>
              <div className="fact-body">Workers employed for less than 24 hours a month, learners, public servants, and non-SA residents on contract are generally exempt from UIF.</div>
            </div>
          </div>

          <h2 className="seo-h2">How much UIF can you claim?</h2>
          <p className="seo-p">
            When you become unemployed, you can claim UIF benefits for up to 238 days (about 8 months). The benefit amount is calculated as a percentage of your previous salary using an income replacement rate that ranges from 38% to 58% — lower earners receive a higher percentage. You must have contributed to UIF for at least 13 weeks in the 4 years before your claim.
          </p>
        </section>

        <footer className="footer">
          <div className="footer-left">
            Rates correct for 2025/2026 tax year.<br />
            Not financial or tax advice — verify with SARS or DoEL.
          </div>
          <nav className="footer-links">
            <a href="/vat-calculator" className="footer-link">VAT Calculator</a>
            <a href="/paye-calculator" className="footer-link">PAYE Calculator</a>
            <a href="/provisional-tax" className="footer-link">Provisional Tax</a>
          </nav>
        </footer>
      </div>
    </>
  );
}
