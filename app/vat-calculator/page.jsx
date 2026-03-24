"use client";

import { useState, useCallback } from "react";

// 2025/2026 SA VAT rate
const VAT_RATE = 0.15;

function formatRand(value) {
  if (isNaN(value) || value === "") return "—";
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

function ResultRow({ label, value, highlight }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: highlight ? "14px 20px" : "11px 20px",
        background: highlight ? "var(--accent)" : "transparent",
        borderRadius: highlight ? "10px" : "0",
        marginBottom: highlight ? "0" : "0",
      }}
    >
      <span
        style={{
          fontSize: "13px",
          color: highlight ? "var(--accent-text)" : "var(--muted)",
          fontWeight: highlight ? "600" : "400",
          letterSpacing: highlight ? "0.02em" : "normal",
          textTransform: highlight ? "uppercase" : "none",
          fontFamily: highlight ? "'DM Mono', monospace" : "inherit",
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: highlight ? "22px" : "15px",
          fontWeight: highlight ? "700" : "500",
          color: highlight ? "var(--accent-text)" : "var(--text)",
          fontFamily: "'DM Mono', monospace",
          letterSpacing: "-0.02em",
        }}
      >
        {value}
      </span>
    </div>
  );
}

export default function VatCalculator() {
  const [amount, setAmount] = useState("");
  const [mode, setMode] = useState("add"); // "add" = excl→incl, "remove" = incl→excl

  const numAmount = parseFloat(amount.replace(/,/g, "")) || 0;

  const exclAmount = mode === "add" ? numAmount : numAmount / (1 + VAT_RATE);
  const vatAmount = exclAmount * VAT_RATE;
  const inclAmount = exclAmount + vatAmount;

  const hasValue = amount !== "" && numAmount > 0;

  const handleInput = useCallback((e) => {
    const raw = e.target.value.replace(/[^0-9.]/g, "");
    setAmount(raw);
  }, []);

  return (
    <>
      {/* Google Fonts */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #F5F2ED;
          --surface: #FFFFFF;
          --surface2: #F0EDE8;
          --text: #1A1714;
          --muted: #7A746E;
          --border: rgba(26,23,20,0.1);
          --accent: #1A1714;
          --accent-text: #F5F2ED;
          --green: #2D6A4F;
          --green-bg: #D8F3DC;
        }

        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #141210;
            --surface: #1E1B18;
            --surface2: #252119;
            --text: #F0EDE8;
            --muted: #8A847E;
            --border: rgba(240,237,232,0.1);
            --accent: #F0EDE8;
            --accent-text: #141210;
            --green: #52B788;
            --green-bg: #1B3A2B;
          }
        }

        body {
          background: var(--bg);
          font-family: 'Syne', sans-serif;
          color: var(--text);
          min-height: 100vh;
        }

        .page {
          min-height: 100vh;
          display: grid;
          grid-template-rows: auto 1fr auto;
          max-width: 720px;
          margin: 0 auto;
          padding: 0 20px;
        }

        /* --- Header --- */
        .header {
          padding: 32px 0 0;
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 16px;
        }
        .header-left {}
        .site-name {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--muted);
          font-family: 'DM Mono', monospace;
          margin-bottom: 10px;
        }
        .page-title {
          font-size: clamp(28px, 5vw, 42px);
          font-weight: 800;
          line-height: 1.05;
          letter-spacing: -0.03em;
          color: var(--text);
        }
        .rate-badge {
          flex-shrink: 0;
          margin-top: 4px;
          background: var(--green-bg);
          color: var(--green);
          font-size: 11px;
          font-weight: 600;
          font-family: 'DM Mono', monospace;
          padding: 6px 12px;
          border-radius: 99px;
          letter-spacing: 0.06em;
          white-space: nowrap;
        }

        /* --- Nav tabs (mode toggle) --- */
        .mode-nav {
          margin-top: 28px;
          display: flex;
          gap: 4px;
          background: var(--surface2);
          border-radius: 12px;
          padding: 4px;
        }
        .mode-btn {
          flex: 1;
          padding: 10px 16px;
          font-size: 13px;
          font-weight: 600;
          font-family: 'Syne', sans-serif;
          letter-spacing: 0.01em;
          background: transparent;
          border: none;
          border-radius: 9px;
          color: var(--muted);
          cursor: pointer;
          transition: all 0.18s ease;
          text-align: center;
        }
        .mode-btn.active {
          background: var(--surface);
          color: var(--text);
          box-shadow: 0 1px 4px rgba(0,0,0,0.08);
        }

        /* --- Input area --- */
        .input-section {
          margin-top: 24px;
        }
        .input-label {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
          font-family: 'DM Mono', monospace;
          margin-bottom: 10px;
          display: block;
        }
        .input-wrap {
          position: relative;
          display: flex;
          align-items: center;
          background: var(--surface);
          border: 1.5px solid var(--border);
          border-radius: 14px;
          overflow: hidden;
          transition: border-color 0.15s;
        }
        .input-wrap:focus-within {
          border-color: var(--text);
        }
        .currency-prefix {
          padding: 0 4px 0 20px;
          font-size: 22px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
          color: var(--muted);
          pointer-events: none;
          user-select: none;
        }
        .amount-input {
          flex: 1;
          padding: 18px 20px 18px 6px;
          font-size: 26px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
          letter-spacing: -0.02em;
          background: transparent;
          border: none;
          outline: none;
          color: var(--text);
          width: 100%;
        }
        .amount-input::placeholder {
          color: var(--muted);
          opacity: 0.5;
        }

        /* --- Results card --- */
        .results-card {
          margin-top: 16px;
          background: var(--surface);
          border: 1.5px solid var(--border);
          border-radius: 14px;
          overflow: hidden;
          transition: opacity 0.2s;
        }
        .results-card.empty {
          opacity: 0.45;
        }
        .results-inner {
          padding: 6px 0;
        }
        .divider-line {
          height: 1px;
          background: var(--border);
          margin: 4px 20px;
        }
        .result-highlight-wrap {
          padding: 6px 6px 8px;
        }

        /* --- Info strip --- */
        .info-strip {
          margin-top: 20px;
          background: var(--surface2);
          border-radius: 12px;
          padding: 14px 18px;
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }
        .info-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--muted);
          flex-shrink: 0;
          margin-top: 6px;
        }
        .info-text {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.6;
        }
        .info-text strong {
          color: var(--text);
          font-weight: 600;
        }

        /* --- Quick examples --- */
        .examples-title {
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--muted);
          font-family: 'DM Mono', monospace;
          margin: 24px 0 10px;
        }
        .examples-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 8px;
        }
        .example-btn {
          background: var(--surface);
          border: 1.5px solid var(--border);
          border-radius: 10px;
          padding: 10px 14px;
          cursor: pointer;
          text-align: left;
          transition: all 0.15s;
          font-family: 'Syne', sans-serif;
        }
        .example-btn:hover {
          border-color: var(--text);
          transform: translateY(-1px);
        }
        .example-val {
          font-size: 14px;
          font-weight: 700;
          font-family: 'DM Mono', monospace;
          color: var(--text);
          letter-spacing: -0.02em;
        }
        .example-label {
          font-size: 11px;
          color: var(--muted);
          margin-top: 2px;
        }

        /* --- Footer --- */
        .footer {
          padding: 32px 0 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-top: 1px solid var(--border);
          margin-top: 40px;
          gap: 12px;
          flex-wrap: wrap;
        }
        .footer-left {
          font-size: 11px;
          color: var(--muted);
          font-family: 'DM Mono', monospace;
          line-height: 1.6;
        }
        .footer-links {
          display: flex;
          gap: 16px;
        }
        .footer-link {
          font-size: 11px;
          color: var(--muted);
          text-decoration: none;
          font-family: 'DM Mono', monospace;
          transition: color 0.15s;
        }
        .footer-link:hover { color: var(--text); }

        /* --- SEO content below fold --- */
        .seo-content {
          padding: 32px 0 0;
          border-top: 1px solid var(--border);
          margin-top: 40px;
        }
        .seo-h2 {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          margin-bottom: 10px;
        }
        .seo-p {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.75;
          margin-bottom: 20px;
        }
        .seo-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
          margin-bottom: 32px;
        }
        .seo-card {
          background: var(--surface);
          border: 1.5px solid var(--border);
          border-radius: 12px;
          padding: 16px 18px;
        }
        .seo-card-title {
          font-size: 13px;
          font-weight: 700;
          margin-bottom: 6px;
        }
        .seo-card-body {
          font-size: 12px;
          color: var(--muted);
          line-height: 1.6;
        }
      `}</style>

      <div className="page">
        {/* ── Header ── */}
        <header className="header">
          <div className="header-left">
            <div className="site-name">sataxtools.co.za</div>
            <h1 className="page-title">VAT Calculator<br />South Africa</h1>
          </div>
          <div className="rate-badge">VAT 15% · 2025/26</div>
        </header>

        <main>
          {/* ── Mode toggle ── */}
          <nav className="mode-nav" aria-label="Calculation mode">
            <button
              className={`mode-btn ${mode === "add" ? "active" : ""}`}
              onClick={() => setMode("add")}
            >
              Add VAT
            </button>
            <button
              className={`mode-btn ${mode === "remove" ? "active" : ""}`}
              onClick={() => setMode("remove")}
            >
              Remove VAT
            </button>
          </nav>

          {/* ── Input ── */}
          <section className="input-section">
            <label className="input-label" htmlFor="amount-input">
              {mode === "add" ? "Price excluding VAT" : "Price including VAT"}
            </label>
            <div className="input-wrap">
              <span className="currency-prefix">R</span>
              <input
                id="amount-input"
                className="amount-input"
                type="text"
                inputMode="decimal"
                placeholder="0.00"
                value={amount}
                onChange={handleInput}
                autoComplete="off"
                aria-label="Amount in Rands"
              />
            </div>
          </section>

          {/* ── Results ── */}
          <div className={`results-card ${!hasValue ? "empty" : ""}`}>
            <div className="results-inner">
              <ResultRow
                label={mode === "add" ? "Price excl. VAT" : "Price excl. VAT"}
                value={hasValue ? formatRand(exclAmount) : "—"}
              />
              <div className="divider-line" />
              <ResultRow
                label="VAT (15%)"
                value={hasValue ? formatRand(vatAmount) : "—"}
              />
              <div className="divider-line" />
              <div className="result-highlight-wrap">
                <ResultRow
                  label={mode === "add" ? "Total incl. VAT" : "Price incl. VAT"}
                  value={hasValue ? formatRand(inclAmount) : "—"}
                  highlight
                />
              </div>
            </div>
          </div>

          {/* ── Info strip ── */}
          <div className="info-strip">
            <div className="info-dot" />
            <p className="info-text">
              South Africa&apos;s standard VAT rate is <strong>15%</strong>, raised
              from 14% in April 2018. Most goods and services are VAT-inclusive at
              point of sale. Zero-rated items include basic foodstuffs, exports, and
              certain financial services.{" "}
              <strong>
                The VAT formula: incl. price ÷ 1.15 = excl. price.
              </strong>
            </p>
          </div>

          {/* ── Quick examples ── */}
          <p className="examples-title">Quick examples</p>
          <div className="examples-grid">
            {[100, 500, 1000, 5000, 10000, 50000].map((val) => (
              <button
                key={val}
                className="example-btn"
                onClick={() => {
                  setAmount(String(val));
                  setMode("add");
                }}
              >
                <div className="example-val">R{val.toLocaleString()}</div>
                <div className="example-label">
                  → R{((val * 1.15)).toLocaleString("en-ZA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
              </button>
            ))}
          </div>

          {/* ── SEO content (below fold — helps Google) ── */}
          <section className="seo-content">
            <h2 className="seo-h2">How to calculate VAT in South Africa</h2>
            <p className="seo-p">
              South Africa&apos;s Value-Added Tax (VAT) rate is 15%. To add VAT to a
              price, multiply by 1.15. To remove VAT from a VAT-inclusive price,
              divide by 1.15. This calculator does both instantly — just type your
              amount and toggle the mode.
            </p>
            <div className="seo-grid">
              <div className="seo-card">
                <div className="seo-card-title">Adding VAT</div>
                <div className="seo-card-body">
                  Price × 1.15 = VAT-inclusive price.<br />
                  Example: R1,000 × 1.15 = R1,150
                </div>
              </div>
              <div className="seo-card">
                <div className="seo-card-title">Removing VAT</div>
                <div className="seo-card-body">
                  Price ÷ 1.15 = VAT-exclusive price.<br />
                  Example: R1,150 ÷ 1.15 = R1,000
                </div>
              </div>
              <div className="seo-card">
                <div className="seo-card-title">VAT only</div>
                <div className="seo-card-body">
                  Price × 0.15 = VAT portion only.<br />
                  Example: R1,000 × 0.15 = R150
                </div>
              </div>
            </div>

            <h2 className="seo-h2">When do you charge VAT?</h2>
            <p className="seo-p">
              You must register for VAT if your taxable turnover exceeds R1 million
              in any 12-month period. Voluntary registration is allowed from R50,000.
              Once registered, you charge 15% VAT on standard-rated supplies and
              submit VAT returns to SARS on a bi-monthly or monthly basis.
            </p>
          </section>
        </main>

        {/* ── Footer ── */}
        <footer className="footer">
          <div className="footer-left">
            Rates correct for 2025/2026 tax year.<br />
            Not financial or tax advice — verify with SARS.
          </div>
          <nav className="footer-links">
            <a href="/paye-calculator" className="footer-link">PAYE Calculator</a>
            <a href="/uif-calculator" className="footer-link">UIF Calculator</a>
            <a href="/provisional-tax" className="footer-link">Provisional Tax</a>
          </nav>
        </footer>
      </div>
    </>
  );
}
