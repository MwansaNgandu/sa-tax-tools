"use client";

import { useState, useMemo } from "react";

// 2025/2026 SA Tax Brackets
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

const INCOME_TYPES = [
  { value: "freelance",   label: "Freelancer / contractor" },
  { value: "rental",     label: "Rental income" },
  { value: "investment", label: "Investment / interest" },
  { value: "business",   label: "Business owner" },
  { value: "other",      label: "Other non-PAYE income" },
];

export default function ProvisionalTaxCalculator() {
  const [grossInput,   setGrossInput]   = useState("");
  const [expensesInput,setExpensesInput]= useState("");
  const [payeInput,    setPayeInput]    = useState("");
  const [age,          setAge]          = useState("under65");
  const [incomeType,   setIncomeType]   = useState("freelance");
  const [step,         setStep]         = useState(1); // 1 or 2

  const results = useMemo(() => {
    const gross    = parseFloat(grossInput.replace(/,/g, ""))    || 0;
    const expenses = parseFloat(expensesInput.replace(/,/g, "")) || 0;
    const paidPaye = parseFloat(payeInput.replace(/,/g, ""))     || 0;
    if (!gross) return null;

    const taxableIncome  = Math.max(0, gross - expenses);
    const rebate         = getRebate(age);
    const annualTax      = Math.max(0, calcAnnualTax(taxableIncome) - rebate);
    const taxAfterPaye   = Math.max(0, annualTax - paidPaye);
    const firstPayment   = taxAfterPaye * 0.5;   // due 31 Aug
    const secondPayment  = taxAfterPaye;          // due 28 Feb (full balance)
    const effectiveRate  = taxableIncome > 0 ? (annualTax / taxableIncome) * 100 : 0;

    return {
      gross, expenses, taxableIncome, annualTax,
      paidPaye, taxAfterPaye,
      firstPayment, secondPayment,
      effectiveRate, rebate,
    };
  }, [grossInput, expensesInput, payeInput, age]);

  const hasValue = !!results;

  const handleInput = (setter) => (e) =>
    setter(e.target.value.replace(/[^0-9.]/g, ""));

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
          --blue: #1A4F8A; --blue-bg: #E0ECFB;
          --red-text: #9B2626;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #141210; --surface: #1E1B18; --surface2: #252119;
            --text: #F0EDE8; --muted: #8A847E;
            --border: rgba(240,237,232,0.1); --border2: rgba(240,237,232,0.18);
            --green: #52B788; --green-bg: #1B3A2B;
            --blue: #5BA3E8; --blue-bg: #0E2540;
            --red-text: #E07070;
          }
        }
        body { background: var(--bg); font-family: 'Syne', sans-serif; color: var(--text); min-height: 100vh; }
        .page { max-width: 720px; margin: 0 auto; padding: 0 20px 48px; }

        /* Header */
        .header { padding: 32px 0 0; display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
        .site-name { font-size: 12px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; margin-bottom: 10px; }
        .page-title { font-size: clamp(26px, 4.5vw, 40px); font-weight: 800; line-height: 1.05; letter-spacing: -0.03em; }
        .rate-badge { flex-shrink: 0; margin-top: 4px; background: var(--green-bg); color: var(--green); font-size: 11px; font-weight: 600; font-family: 'DM Mono', monospace; padding: 6px 12px; border-radius: 99px; letter-spacing: 0.06em; white-space: nowrap; }

        /* Step indicator */
        .steps { display: flex; gap: 0; margin-bottom: 24px; background: var(--surface2); border-radius: 12px; padding: 4px; }
        .step-btn { flex: 1; display: flex; align-items: center; gap: 8px; padding: 10px 14px; border: none; background: transparent; border-radius: 9px; cursor: pointer; transition: all 0.18s; font-family: 'Syne', sans-serif; }
        .step-btn.active { background: var(--surface); box-shadow: 0 1px 4px rgba(0,0,0,0.08); }
        .step-num { width: 22px; height: 22px; border-radius: 50%; background: var(--border2); display: flex; align-items: center; justify-content: center; font-size: 11px; font-weight: 700; color: var(--muted); flex-shrink: 0; font-family: 'DM Mono', monospace; }
        .step-btn.active .step-num { background: var(--text); color: var(--bg); }
        .step-label { font-size: 13px; font-weight: 600; color: var(--muted); }
        .step-btn.active .step-label { color: var(--text); }

        /* Form fields */
        .field { margin-bottom: 16px; }
        .field-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; display: block; margin-bottom: 8px; }
        .field-hint { font-size: 11px; color: var(--muted); margin-top: 5px; }
        .input-wrap { display: flex; align-items: center; background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; transition: border-color 0.15s; }
        .input-wrap:focus-within { border-color: var(--text); }
        .currency-prefix { padding: 0 4px 0 20px; font-size: 20px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--muted); pointer-events: none; user-select: none; }
        .amount-input { flex: 1; padding: 16px 20px 16px 6px; font-size: 22px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: -0.02em; background: transparent; border: none; outline: none; color: var(--text); width: 100%; }
        .amount-input::placeholder { color: var(--muted); opacity: 0.5; }
        .two-col { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .select-field { width: 100%; background: var(--surface2); border: 1.5px solid var(--border); border-radius: 12px; padding: 12px 14px; font-size: 13px; font-family: 'Syne', sans-serif; font-weight: 600; color: var(--text); outline: none; cursor: pointer; appearance: none; -webkit-appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%237A746E' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 14px center; }
        .select-field:focus { border-color: var(--text); }
        .next-btn { width: 100%; margin-top: 8px; padding: 14px; font-size: 14px; font-weight: 700; font-family: 'Syne', sans-serif; background: var(--text); color: var(--bg); border: none; border-radius: 14px; cursor: pointer; transition: opacity 0.15s; letter-spacing: 0.01em; }
        .next-btn:hover { opacity: 0.88; }
        .back-btn { background: transparent; border: 1.5px solid var(--border2); color: var(--text); margin-bottom: 12px; padding: 10px 16px; font-size: 13px; font-weight: 600; font-family: 'Syne', sans-serif; border-radius: 10px; cursor: pointer; transition: all 0.15s; }
        .back-btn:hover { background: var(--surface2); }

        /* Results */
        .payment-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 12px; }
        .payment-card { border-radius: 14px; padding: 16px; border: 1.5px solid var(--border); background: var(--surface); }
        .payment-card.first { background: var(--text); border-color: var(--text); }
        .payment-label { font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; font-family: 'DM Mono', monospace; color: var(--muted); margin-bottom: 6px; }
        .payment-card.first .payment-label { color: rgba(245,242,237,0.5); }
        .payment-value { font-size: 24px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: -0.02em; color: var(--text); }
        .payment-card.first .payment-value { color: var(--bg); }
        .payment-sub { font-size: 11px; color: var(--muted); margin-top: 4px; }
        .payment-card.first .payment-sub { color: rgba(245,242,237,0.45); }

        .breakdown { background: var(--surface); border: 1.5px solid var(--border); border-radius: 14px; overflow: hidden; margin-bottom: 12px; }
        .breakdown-title { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; padding: 12px 18px 10px; border-bottom: 1px solid var(--border); }
        .breakdown-row { display: flex; justify-content: space-between; align-items: center; padding: 11px 18px; border-bottom: 1px solid var(--border); font-size: 13px; }
        .breakdown-row:last-child { border-bottom: none; }
        .row-name { color: var(--muted); }
        .row-name.bold { color: var(--text); font-weight: 600; }
        .row-amount { font-family: 'DM Mono', monospace; font-weight: 500; color: var(--text); }
        .row-amount.positive { color: var(--green); }
        .row-amount.negative { color: var(--red-text); }
        .row-amount.bold { font-weight: 700; }

        /* Deadline strip */
        .deadline-strip { background: var(--blue-bg); border-radius: 12px; padding: 14px 18px; margin-bottom: 12px; }
        .deadline-title { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; font-family: 'DM Mono', monospace; color: var(--blue); margin-bottom: 10px; }
        .deadline-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .deadline-item { }
        .deadline-date { font-size: 13px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--blue); }
        .deadline-desc { font-size: 11px; color: var(--muted); margin-top: 2px; }
        .deadline-amount { font-size: 12px; font-weight: 600; font-family: 'DM Mono', monospace; color: var(--text); margin-top: 3px; }

        .rate-section { background: var(--surface2); border-radius: 14px; padding: 14px 18px; margin-bottom: 12px; }
        .rate-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
        .rate-label { font-size: 11px; font-weight: 600; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-family: 'DM Mono', monospace; }
        .rate-value { font-size: 16px; font-weight: 700; font-family: 'DM Mono', monospace; color: var(--text); }
        .rate-bar-bg { height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
        .rate-bar-fill { height: 100%; background: var(--text); border-radius: 3px; transition: width 0.4s ease; }

        .info-strip { background: var(--surface2); border-radius: 12px; padding: 14px 18px; display: flex; align-items: flex-start; gap: 10px; margin-bottom: 24px; }
        .info-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); flex-shrink: 0; margin-top: 6px; }
        .info-text { font-size: 12px; color: var(--muted); line-height: 1.6; }
        .info-text strong { color: var(--text); font-weight: 600; }

        /* SEO */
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
        {/* Header */}
        <header className="header">
          <div>
            <div className="site-name">sataxtools.co.za</div>
            <h1 className="page-title">Provisional Tax<br />Calculator</h1>
          </div>
          <div className="rate-badge">2025 / 2026</div>
        </header>

        {/* Step indicator */}
        <div className="steps">
          <button className={`step-btn ${step === 1 ? "active" : ""}`} onClick={() => setStep(1)}>
            <div className="step-num">1</div>
            <span className="step-label">Your income</span>
          </button>
          <button className={`step-btn ${step === 2 ? "active" : ""}`} onClick={() => hasValue && setStep(2)}>
            <div className="step-num">2</div>
            <span className="step-label">Your payments</span>
          </button>
        </div>

        {/* Step 1 — Income details */}
        {step === 1 && (
          <div>
            <div className="two-col">
              <div className="field">
                <span className="field-label">Income type</span>
                <select className="select-field" value={incomeType} onChange={(e) => setIncomeType(e.target.value)}>
                  {INCOME_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <span className="field-label">Age group</span>
                <select className="select-field" value={age} onChange={(e) => setAge(e.target.value)}>
                  <option value="under65">Under 65</option>
                  <option value="65to74">65 – 74</option>
                  <option value="75plus">75 and older</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="gross-input">Estimated annual gross income</label>
              <div className="input-wrap">
                <span className="currency-prefix">R</span>
                <input id="gross-input" className="amount-input" type="text" inputMode="decimal"
                  placeholder="0.00" value={grossInput} onChange={handleInput(setGrossInput)} autoComplete="off" />
              </div>
              <div className="field-hint">Your total income before any deductions for this tax year</div>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="expenses-input">
                Allowable business expenses <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
              </label>
              <div className="input-wrap">
                <span className="currency-prefix">R</span>
                <input id="expenses-input" className="amount-input" type="text" inputMode="decimal"
                  placeholder="0.00" value={expensesInput} onChange={handleInput(setExpensesInput)} autoComplete="off" />
              </div>
              <div className="field-hint">Legitimate deductions reduce your taxable income — e.g. home office, equipment, travel</div>
            </div>

            <button className="next-btn" onClick={() => { if (hasValue) setStep(2); }}>
              Calculate my tax →
            </button>
          </div>
        )}

        {/* Step 2 — Payments */}
        {step === 2 && results && (
          <div>
            <button className="back-btn" onClick={() => setStep(1)}>← Edit income</button>

            <div className="field">
              <label className="field-label" htmlFor="paye-input">
                PAYE already paid this year <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
              </label>
              <div className="input-wrap">
                <span className="currency-prefix">R</span>
                <input id="paye-input" className="amount-input" type="text" inputMode="decimal"
                  placeholder="0.00" value={payeInput} onChange={handleInput(setPayeInput)} autoComplete="off" />
              </div>
              <div className="field-hint">If some income was subject to PAYE, enter that amount to offset your provisional tax</div>
            </div>

            {/* Payment cards */}
            <div className="payment-grid">
              <div className="payment-card first">
                <div className="payment-label">1st payment due</div>
                <div className="payment-value">{fmt(results.firstPayment)}</div>
                <div className="payment-sub">Due 31 August 2025</div>
              </div>
              <div className="payment-card">
                <div className="payment-label">2nd payment due</div>
                <div className="payment-value">{fmt(results.taxAfterPaye)}</div>
                <div className="payment-sub">Due 28 February 2026</div>
              </div>
            </div>

            {/* Deadlines */}
            <div className="deadline-strip">
              <div className="deadline-title">Payment deadlines 2025/2026</div>
              <div className="deadline-grid">
                <div className="deadline-item">
                  <div className="deadline-date">31 Aug 2025</div>
                  <div className="deadline-desc">First provisional payment — 50% of estimated annual tax</div>
                  <div className="deadline-amount">{fmt(results.firstPayment)}</div>
                </div>
                <div className="deadline-item">
                  <div className="deadline-date">28 Feb 2026</div>
                  <div className="deadline-desc">Second provisional payment — remaining balance</div>
                  <div className="deadline-amount">{fmt(results.taxAfterPaye)}</div>
                </div>
              </div>
            </div>

            {/* Breakdown */}
            <div className="breakdown">
              <div className="breakdown-title">Full calculation</div>
              <div className="breakdown-row">
                <span className="row-name">Gross annual income</span>
                <span className="row-amount">{fmt(results.gross)}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Allowable expenses</span>
                <span className="row-amount positive">{results.expenses > 0 ? `− ${fmt(results.expenses)}` : "—"}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Taxable income</span>
                <span className="row-amount">{fmt(results.taxableIncome)}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Income tax (before rebate)</span>
                <span className="row-amount">{fmt(calcAnnualTax(results.taxableIncome))}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Tax rebate</span>
                <span className="row-amount positive">− {fmt(results.rebate)}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Annual tax liability</span>
                <span className="row-amount bold">{fmt(results.annualTax)}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name">Less PAYE already paid</span>
                <span className="row-amount positive">{results.paidPaye > 0 ? `− ${fmt(results.paidPaye)}` : "—"}</span>
              </div>
              <div className="breakdown-row">
                <span className="row-name bold">Provisional tax payable</span>
                <span className="row-amount bold">{fmt(results.taxAfterPaye)}</span>
              </div>
            </div>

            {/* Effective rate */}
            <div className="rate-section">
              <div className="rate-header">
                <span className="rate-label">Effective tax rate</span>
                <span className="rate-value">{results.effectiveRate.toFixed(1)}%</span>
              </div>
              <div className="rate-bar-bg">
                <div className="rate-bar-fill" style={{ width: `${Math.min(results.effectiveRate, 45)}%` }} />
              </div>
            </div>

            <div className="info-strip">
              <div className="info-dot" />
              <p className="info-text">
                Provisional tax is paid in <strong>two instalments</strong> — 50% by 31 August and the balance by 28 February. A third voluntary payment can be made by 30 September after tax year end to avoid interest penalties. These figures are estimates — confirm with a tax practitioner before submitting to SARS.
              </p>
            </div>
          </div>
        )}

        {/* SEO content */}
        <section className="seo-section">
          <h2 className="seo-h2">What is provisional tax in South Africa?</h2>
          <p className="seo-p">
            Provisional tax is a method of paying income tax in advance for taxpayers who earn income that is not subject to PAYE — such as freelancers, contractors, rental income earners, and business owners. Instead of paying all tax at year end, provisional taxpayers make two payments during the tax year based on their estimated taxable income.
          </p>

          <div className="facts-grid">
            <div className="fact-card">
              <div className="fact-title">Who must register?</div>
              <div className="fact-body">Anyone who earns non-PAYE income above R30,000 per year must register as a provisional taxpayer with SARS.</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Two payments</div>
              <div className="fact-body">First payment by 31 August (50% of estimated annual tax). Second payment by 28 February (remaining balance).</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Voluntary third payment</div>
              <div className="fact-body">A third payment can be made by 30 September after the tax year to avoid interest on any underpayment.</div>
            </div>
            <div className="fact-card">
              <div className="fact-title">Penalties for underpayment</div>
              <div className="fact-body">If your estimate is too low, SARS charges interest at the prescribed rate. Accurate estimates avoid penalties.</div>
            </div>
          </div>

          <h2 className="seo-h2">How is provisional tax calculated?</h2>
          <p className="seo-p">
            Your provisional tax is based on your estimated taxable income for the year — gross income minus allowable deductions. The normal income tax brackets apply, and your rebate is deducted. Any PAYE already withheld on a portion of your income offsets the amount owed. The remaining balance is split into two provisional payments.
          </p>
        </section>

        <footer className="footer">
          <div className="footer-left">
            Rates correct for 2025/2026 tax year.<br />
            Not financial or tax advice — verify with SARS.
          </div>
          <nav className="footer-links">
            <a href="/vat-calculator" className="footer-link">VAT Calculator</a>
            <a href="/paye-calculator" className="footer-link">PAYE Calculator</a>
            <a href="/uif-calculator" className="footer-link">UIF Calculator</a>
          </nav>
        </footer>
      </div>
    </>
  );
}
