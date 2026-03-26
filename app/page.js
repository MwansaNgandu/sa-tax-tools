"use client";

import Link from "next/link";

const TOOLS = [
  {
    href: "/vat-calculator",
    title: "VAT Calculator",
    description: "Add or remove 15% VAT from any price instantly. Used by freelancers, small businesses, and accountants daily.",
    badge: "Most popular",
    highlight: true,
    stat: "15%",
    statLabel: "Current VAT rate",
  },
  {
    href: "/paye-calculator",
    title: "PAYE Calculator",
    description: "Calculate your monthly take-home pay after income tax and UIF. Supports all age groups and tax brackets.",
    badge: null,
    highlight: false,
    stat: "7 brackets",
    statLabel: "2025/26 tax year",
  },
  {
    href: "/uif-calculator",
    title: "UIF Calculator",
    description: "Find out exactly how much you and your employer contribute to the Unemployment Insurance Fund each month.",
    badge: null,
    highlight: false,
    stat: "1%",
    statLabel: "Capped at R177.12",
  },
  {
    href: "/provisional-tax",
    title: "Provisional Tax",
    description: "Estimate your provisional tax payments as a freelancer, contractor, or business owner. Two-payment breakdown included.",
    badge: null,
    highlight: false,
    stat: "2 payments",
    statLabel: "Aug & Feb deadlines",
  },
];

const FAQ = [
  {
    q: "What is the current VAT rate in South Africa?",
    a: "The standard VAT rate is 15%, raised from 14% in April 2018. Most goods and services are subject to VAT. Basic foodstuffs, exports, and certain financial services are zero-rated.",
  },
  {
    q: "How is PAYE calculated in South Africa?",
    a: "PAYE is calculated using progressive tax brackets ranging from 18% to 45%. Your employer deducts it monthly and pays it to SARS on your behalf. A primary rebate of R17,235 reduces the tax owed.",
  },
  {
    q: "Who needs to pay provisional tax?",
    a: "Anyone earning non-PAYE income above R30,000 per year — freelancers, contractors, rental income earners, and business owners. Provisional tax is paid in two instalments: 31 August and 28 February.",
  },
  {
    q: "Is UIF compulsory in South Africa?",
    a: "Yes — both employees and employers must contribute 1% of the employee's monthly salary to UIF, up to the ceiling of R17,712 per month. Certain workers (e.g. those working fewer than 24 hours/month) are exempt.",
  },
];

export default function HomePage() {
  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #F5F2ED; --surface: #FFFFFF; --surface2: #F0EDE8; --surface3: #EAE7E1;
          --text: #1A1714; --muted: #7A746E;
          --border: rgba(26,23,20,0.1); --border2: rgba(26,23,20,0.18);
          --green: #2D6A4F; --green-bg: #D8F3DC;
        }
        @media (prefers-color-scheme: dark) {
          :root {
            --bg: #141210; --surface: #1E1B18; --surface2: #252119; --surface3: #2C2820;
            --text: #F0EDE8; --muted: #8A847E;
            --border: rgba(240,237,232,0.1); --border2: rgba(240,237,232,0.18);
            --green: #52B788; --green-bg: #1B3A2B;
          }
        }
        body { background: var(--bg); font-family: 'Syne', sans-serif; color: var(--text); min-height: 100vh; }
        .page { max-width: 720px; margin: 0 auto; padding: 0 20px 64px; }

        /* Nav */
        .nav { padding: 24px 0 0; display: flex; align-items: center; justify-content: space-between; margin-bottom: 56px; }
        .nav-logo { font-size: 13px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: 0.06em; color: var(--text); text-decoration: none; }
        .nav-tag { font-size: 11px; font-family: 'DM Mono', monospace; color: var(--muted); background: var(--surface2); padding: 4px 10px; border-radius: 99px; }

        /* Hero */
        .hero { margin-bottom: 52px; }
        .hero-eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; font-family: 'DM Mono', monospace; color: var(--muted); margin-bottom: 16px; display: flex; align-items: center; gap: 8px; }
        .eyebrow-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--green); }
        .hero-title { font-size: clamp(36px, 7vw, 60px); font-weight: 800; line-height: 1.02; letter-spacing: -0.03em; margin-bottom: 20px; }
        .hero-title em { font-style: normal; color: var(--muted); }
        .hero-sub { font-size: 16px; color: var(--muted); line-height: 1.7; max-width: 520px; margin-bottom: 28px; }
        .hero-pills { display: flex; flex-wrap: wrap; gap: 8px; }
        .hero-pill { font-size: 12px; font-family: 'DM Mono', monospace; font-weight: 500; color: var(--muted); background: var(--surface); border: 1.5px solid var(--border); border-radius: 99px; padding: 5px 13px; }

        /* Tools grid */
        .section-label { font-size: 11px; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; font-family: 'DM Mono', monospace; color: var(--muted); margin-bottom: 16px; }
        .tools-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 52px; }
        @media (max-width: 480px) { .tools-grid { grid-template-columns: 1fr; } }
        .tool-card { display: block; text-decoration: none; background: var(--surface); border: 1.5px solid var(--border); border-radius: 16px; padding: 20px; transition: all 0.18s; position: relative; overflow: hidden; }
        .tool-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 4px 16px rgba(26,23,20,0.06); }
        .tool-card.featured { background: var(--text); border-color: var(--text); grid-column: span 2; display: grid; grid-template-columns: 1fr auto; align-items: start; gap: 16px; }
        @media (max-width: 480px) { .tool-card.featured { grid-column: span 1; grid-template-columns: 1fr; } }
        .tool-card.featured:hover { box-shadow: 0 4px 20px rgba(26,23,20,0.2); }
        .card-badge { display: inline-block; font-size: 10px; font-weight: 600; font-family: 'DM Mono', monospace; letter-spacing: 0.08em; text-transform: uppercase; background: var(--green-bg); color: var(--green); padding: 3px 9px; border-radius: 99px; margin-bottom: 10px; }
        .tool-card.featured .card-badge { background: rgba(245,242,237,0.15); color: rgba(245,242,237,0.7); }
        .card-title { font-size: 17px; font-weight: 700; color: var(--text); margin-bottom: 8px; letter-spacing: -0.01em; }
        .tool-card.featured .card-title { font-size: 20px; color: var(--bg); }
        .card-desc { font-size: 13px; color: var(--muted); line-height: 1.6; }
        .tool-card.featured .card-desc { color: rgba(245,242,237,0.55); }
        .card-stat { text-align: right; }
        .stat-value { font-size: 28px; font-weight: 800; font-family: 'DM Mono', monospace; letter-spacing: -0.03em; color: var(--text); line-height: 1; }
        .tool-card.featured .stat-value { color: rgba(245,242,237,0.9); }
        .stat-label { font-size: 11px; color: var(--muted); margin-top: 4px; font-family: 'DM Mono', monospace; }
        .tool-card.featured .stat-label { color: rgba(245,242,237,0.45); }
        .card-arrow { font-size: 16px; margin-top: 14px; color: var(--muted); display: inline-block; transition: transform 0.15s; }
        .tool-card:hover .card-arrow { transform: translateX(3px); }
        .tool-card.featured .card-arrow { color: rgba(245,242,237,0.5); }

        /* Why section */
        .why-section { margin-bottom: 52px; }
        .why-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
        @media (max-width: 520px) { .why-grid { grid-template-columns: 1fr; } }
        .why-card { background: var(--surface2); border-radius: 14px; padding: 18px; }
        .why-icon { font-size: 20px; margin-bottom: 10px; }
        .why-title { font-size: 13px; font-weight: 700; margin-bottom: 6px; }
        .why-body { font-size: 12px; color: var(--muted); line-height: 1.6; }

        /* FAQ */
        .faq-section { margin-bottom: 52px; }
        .faq-item { border-bottom: 1px solid var(--border); padding: 18px 0; }
        .faq-item:first-child { border-top: 1px solid var(--border); }
        .faq-q { font-size: 14px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.01em; }
        .faq-a { font-size: 13px; color: var(--muted); line-height: 1.7; }

        /* Footer */
        .footer { padding-top: 32px; border-top: 1px solid var(--border); display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 20px; }
        .footer-brand { }
        .footer-logo { font-size: 13px; font-weight: 700; font-family: 'DM Mono', monospace; letter-spacing: 0.06em; color: var(--text); margin-bottom: 6px; }
        .footer-tagline { font-size: 12px; color: var(--muted); line-height: 1.5; }
        .footer-links-col { }
        .footer-col-title { font-size: 10px; font-weight: 600; letter-spacing: 0.12em; text-transform: uppercase; font-family: 'DM Mono', monospace; color: var(--muted); margin-bottom: 10px; }
        .footer-link-list { display: flex; flex-direction: column; gap: 7px; }
        .footer-link { font-size: 12px; color: var(--muted); text-decoration: none; font-family: 'DM Mono', monospace; transition: color 0.15s; }
        .footer-link:hover { color: var(--text); }
        .footer-bottom { margin-top: 28px; padding-top: 20px; border-top: 1px solid var(--border); font-size: 11px; color: var(--muted); font-family: 'DM Mono', monospace; }
      `}</style>

      <div className="page">
        {/* Nav */}
        <nav className="nav">
          <Link href="/" className="nav-logo">sataxtools.co.za</Link>
          <span className="nav-tag">2025 / 2026 tax year</span>
        </nav>

        {/* Hero */}
        <section className="hero">
          <div className="hero-eyebrow">
            <span className="eyebrow-dot" />
            Free SA tax calculators
          </div>
          <h1 className="hero-title">
            South African<br />
            tax tools, <em>simplified.</em>
          </h1>
          <p className="hero-sub">
            Fast, accurate calculators for VAT, PAYE, UIF, and provisional tax.
            Built for South African freelancers, businesses, and employees.
            No sign-up. No ads. Always free.
          </p>
          <div className="hero-pills">
            <span className="hero-pill">Updated for 2025/2026</span>
            <span className="hero-pill">SARS tax brackets</span>
            <span className="hero-pill">Instant results</span>
            <span className="hero-pill">Mobile friendly</span>
          </div>
        </section>

        {/* Tools */}
        <div className="section-label">Calculators</div>
        <div className="tools-grid">
          {TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className={`tool-card ${tool.highlight ? "featured" : ""}`}>
              <div>
                {tool.badge && <div className="card-badge">{tool.badge}</div>}
                <div className="card-title">{tool.title}</div>
                <div className="card-desc">{tool.description}</div>
                <div className="card-arrow">→</div>
              </div>
              <div className="card-stat">
                <div className="stat-value">{tool.stat}</div>
                <div className="stat-label">{tool.statLabel}</div>
              </div>
            </Link>
          ))}
        </div>

        {/* Why section */}
        <section className="why-section">
          <div className="section-label">Why use this site</div>
          <div className="why-grid">
            <div className="why-card">
              <div className="why-icon">⚡</div>
              <div className="why-title">Instant results</div>
              <div className="why-body">All calculations happen in your browser as you type — no waiting, no loading.</div>
            </div>
            <div className="why-card">
              <div className="why-icon">✓</div>
              <div className="why-title">SARS accurate</div>
              <div className="why-body">Updated for the 2025/2026 tax year using the latest SARS brackets and rebates.</div>
            </div>
            <div className="why-card">
              <div className="why-icon">◎</div>
              <div className="why-title">Always free</div>
              <div className="why-body">No account required, no paywalls, no ads interrupting your work.</div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="faq-section">
          <div className="section-label">Common questions</div>
          {FAQ.map((item, i) => (
            <div key={i} className="faq-item">
              <div className="faq-q">{item.q}</div>
              <div className="faq-a">{item.a}</div>
            </div>
          ))}
        </section>

        {/* Footer */}
        <footer className="footer">
          <div className="footer-brand">
            <div className="footer-logo">sataxtools.co.za</div>
            <div className="footer-tagline">
              Free South African tax calculators.<br />
              Updated annually after the budget speech.
            </div>
          </div>
          <div className="footer-links-col">
            <div className="footer-col-title">Calculators</div>
            <div className="footer-link-list">
              <Link href="/vat-calculator" className="footer-link">VAT Calculator</Link>
              <Link href="/paye-calculator" className="footer-link">PAYE Calculator</Link>
              <Link href="/uif-calculator" className="footer-link">UIF Calculator</Link>
              <Link href="/provisional-tax" className="footer-link">Provisional Tax</Link>
            </div>
          </div>
        </footer>
        <div className="footer-bottom">
          Rates correct for 2025/2026 tax year. Not financial or tax advice — verify with SARS.
        </div>
      </div>
    </>
  );
}
