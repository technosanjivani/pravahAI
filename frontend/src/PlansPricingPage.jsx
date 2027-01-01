
import React, { useMemo, useState } from "react";
import "./PlansPricingPage.css";

const modules = [
  ["Lead & Pre-Sales", "CRM pipeline, routing, SLAs & follow-ups", true, true, true],
  ["Inventory", "Tower stacking plan, holds & cost sheets", true, true, true],
  ["Sales & Post-Sales", "Bookings, CLP demands & collections", true, true, true],
  ["Construction Level", "Slab progress, DPRs, POs & QC tests", true, true, true],
  ["Channel Partner (CP)", "CP onboarding, tagging conflicts & payouts", true, true, true],
  ["Employee & Hierarchy", "Org tree, RBAC roles & lead transfer", true, true, true],
  ["Attendance & Field Tracking", "Selfie check-in, GPS map & geofencing", true, true, true],
  ["AI Calling Automation", "Outbound voice agents, transcripts & handoff", false, true, true],
  ["AI Monitoring & Reports", "Predictive delay, sentiment & conversion AI", false, true, true],
  ["Custom Workflows & Integrations", "Tailored ERP webhooks & custom modules", false, false, true],
];

const invoices = [
  { id: "INV-2026-012", period: "Jan 2027", plan: "Developer · Advanced", seats: 30, subtotal: 119970, gst: 21595, total: 141565, status: "Upcoming" },
  { id: "INV-2026-011", period: "Dec 2026", plan: "Developer · Advanced", seats: 30, subtotal: 119970, gst: 21595, total: 141565, status: "Pending" },
  { id: "INV-2026-010", period: "Nov 2026", plan: "Developer · Advanced", seats: 28, subtotal: 111972, gst: 20155, total: 132127, status: "Paid" },
  { id: "INV-2026-009", period: "Oct 2026", plan: "Developer · Advanced", seats: 26, subtotal: 103974, gst: 18715, total: 122689, status: "Paid" },
  { id: "INV-2026-008", period: "Sep 2026", plan: "Developer · Basic", seats: 25, subtotal: 74975, gst: 13496, total: 88471, status: "Paid" },
  { id: "INV-2026-007", period: "Aug 2026", plan: "Developer · Basic", seats: 22, subtotal: 65978, gst: 11876, total: 77854, status: "Paid" },
];

const historyBars = [
  { month: "Jul", total: 71, subtotal: 60.2, gst: 10.8 },
  { month: "Aug", total: 78, subtotal: 66.1, gst: 11.9 },
  { month: "Sep", total: 88, subtotal: 74.6, gst: 13.4 },
  { month: "Oct", total: 123, subtotal: 104.2, gst: 18.8 },
  { month: "Nov", total: 132, subtotal: 111.9, gst: 20.1 },
  { month: "Dec", total: 142, subtotal: 120.3, gst: 21.7 },
];

const money = (value) => "₹" + Math.round(value).toLocaleString("en-IN");
const formatGST = (value) => Math.round(value).toLocaleString("en-IN");

function StatusPill({ status }) {
  const cls = status === "Paid" ? "paid" : status === "Pending" ? "pending" : "upcoming";
  return <span className={`pp-pill ${cls}`}>{status}</span>;
}

function KPI({ icon, label, value, note, tone }) {
  return <div className={`pp-kpi ${tone}`}>
    <div className="pp-kpi-top"><span className="pp-kpi-icon">{icon}</span><span>{label}</span></div>
    <strong>{value}</strong><small>{note}</small>
  </div>;
}

function Donut({ value, color, label }) {
  return <div className="pp-donut-wrap">
    <div className="pp-donut" style={{ "--percent": `${value}%`, "--ring": color }}>
      <div><b>{value}%</b></div>
    </div>
    <strong>{label}</strong>
  </div>;
}

export default function PlansPricingPage() {
  const [seats, setSeats] = useState(30);
  const [pricingMode, setPricingMode] = useState("customer");
  const [segment, setSegment] = useState("Developer");
  const [customOpen, setCustomOpen] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(null);
  const [quote, setQuote] = useState({ name: "", phone: "", email: "", seats: 30, details: "" });
  const [toast, setToast] = useState("");

  const rate = segment === "CP"
    ? { basicBase: 1000, basicSales: 1499, advancedBase: 2000, advancedSales: 2999 }
    : { basicBase: 2000, basicSales: 2999, advancedBase: 3000, advancedSales: 3999 };

  const basicPrice = pricingMode === "customer" ? rate.basicSales : rate.basicBase;
  const advancedPrice = pricingMode === "customer" ? rate.advancedSales : rate.advancedBase;
  const basicSubtotal = seats * rate.basicSales;
  const basicGST = Math.round(basicSubtotal * .18);
  const advancedSubtotal = seats * rate.advancedSales;
  const advancedGST = Math.round(advancedSubtotal * .18);
  const total = advancedSubtotal + advancedGST;
  const activePercent = Math.round(24 / seats * 100);
  const currentInvoice = invoiceOpen || invoices[0];

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__ppToast);
    window.__ppToast = window.setTimeout(() => setToast(""), 2800);
  };

  const tierCards = useMemo(() => [
    {
      title: "BASIC TOOL INCLUSION",
      price: rate.basicSales,
      base: rate.basicBase,
      subtotal: basicSubtotal,
      gst: basicGST,
      total: basicSubtotal + basicGST,
      features: ["Lead & Pre-Sales Management", "Inventory Management", "Sales & Post-Sales Management", "Construction Level Management", "Channel Partner (CP) Management", "Employee & Hierarchy Management", "Employee Attendance & Field Tracking"],
      button: "Switch / Preview Tier",
      kind: "basic",
    },
    {
      title: "BASIC + ADVANCED TOOL",
      price: rate.advancedSales,
      base: rate.advancedBase,
      subtotal: advancedSubtotal,
      gst: advancedGST,
      total,
      features: ["All Basic Tool Inclusion", "AI Calling Automation", "AI Monitoring & Reports"],
      button: "Current Plan Active",
      kind: "advanced",
    },
  ], [rate, basicSubtotal, basicGST, advancedSubtotal, advancedGST, total]);

  const downloadInvoice = () => {
    const content = [
      "SAMVIX AI TECHNOLOGIES",
      "TAX INVOICE (SAMPLE)",
      `Invoice: ${currentInvoice.id}`,
      `Period: ${currentInvoice.period}`,
      `Plan: ${currentInvoice.plan}`,
      `Seats: ${currentInvoice.seats}`,
      `Subtotal: ${money(currentInvoice.subtotal)}`,
      `CGST (9%): ${money(currentInvoice.gst / 2)}`,
      `SGST (9%): ${money(currentInvoice.gst / 2)}`,
      `Grand Total: ${money(currentInvoice.total)}`,
      "GSTIN: 23AABCS1234F1Z5",
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${currentInvoice.id}-invoice.txt`;
    a.click();
    URL.revokeObjectURL(url);
    notify("Sample invoice downloaded.");
  };

  const submitQuote = (event) => {
    event.preventDefault();
    if (!quote.name.trim() || !quote.phone.trim() || !quote.email.trim()) {
      notify("Please fill all required fields.");
      return;
    }
    setCustomOpen(false);
    setQuote({ name: "", phone: "", email: "", seats, details: "" });
    notify("Quote request submitted in this demo.");
  };

  return (
    <main className="plans-page">
      <header className="pp-header">
        <div>
          <div className="pp-title-line"><h1>Plans &amp; Pricing</h1><span className="pp-owner">OWNER ADMIN</span></div>
          <p>Samvix AI · Subscription, Feature Matrix &amp; Billing (Real Estate Developer)</p>
        </div>
        <div className="pp-search"><span>⌕</span><input placeholder="Search modules, invoices..." /></div>
      </header>

      <div className="pp-info-strip">
        <span>Developer Workspace</span><span>● Subscription Active</span>
        <span className="pp-info-right">Developer · Advanced <b>LIVE</b></span>
      </div>

      <section className="pp-kpi-grid">
        <KPI icon="♧" label="CURRENT PLAN & RATE" value={money(rate.advancedSales)} note="Advanced" tone="mint" />
        <KPI icon="♙" label="ACTIVE SEATS USED" value={`24 / ${seats}`} note={`${activePercent}% Utilized`} tone="blue" />
        <KPI icon="₹" label="EST. MONTHLY TOTAL" value={money(total)} note={`GST ${money(advancedGST)}`} tone="coral" />
        <KPI icon="▣" label="NEXT RENEWAL / INVOICE" value="01 Jan 2027" note="Auto-Debit Ready" tone="amber" />
      </section>

      <section className="pp-control-card">
        <div className="pp-mode-switch">
          <button className={pricingMode === "customer" ? "active" : ""} onClick={() => setPricingMode("customer")}>Customer View</button>
          <button className={pricingMode === "internal" ? "active" : ""} onClick={() => setPricingMode("internal")}>Internal Reference</button>
        </div>
        <div className="pp-seat-control">
          <label>Segment: <select value={segment} onChange={(e) => setSegment(e.target.value)}><option value="Developer">Real Estate Developer</option><option value="Mandate">Mandate</option><option value="CP">Channel Partner (CP)</option></select></label>
          <div className="pp-slider-row">
            <strong>Seats</strong>
            <button onClick={() => setSeats((v) => Math.max(5, v - 1))} aria-label="Decrease seats">−</button>
            <input type="range" min="5" max="100" value={seats} onChange={(e) => setSeats(Number(e.target.value))} />
            <button onClick={() => setSeats((v) => Math.min(100, v + 1))} aria-label="Increase seats">+</button>
            <span className="pp-seat-badge">{seats} usr</span>
          </div>
        </div>
      </section>

      <section className="pp-tier-grid">
        {tierCards.map((tier) => <article className={`pp-tier-card ${tier.kind === "advanced" ? "current" : ""}`} key={tier.kind}>
          {tier.kind === "advanced" && <span className="pp-current-pill">CURRENT PLAN</span>}
          <h2>{tier.title}</h2>
          {pricingMode === "internal" && <p className="pp-base-price">Base Pricing: {money(tier.base)} per user + GST</p>}
          <div className="pp-price">{money(tier.price)} <small>per user + GST</small></div>
          {pricingMode === "internal" && <p className="pp-sales-price">Sales Pricing · {money(tier.price)} per user + GST</p>}
          <div className="pp-tier-summary">
            <div><span>{seats} users × {money(tier.price)}</span><b>{money(tier.subtotal)}</b></div>
            <div><span>GST (18%)</span><b>{money(tier.gst)}</b></div>
            <div className="pp-tier-total"><span>Est. Monthly</span><b>{money(tier.total)}</b></div>
          </div>
          <ul>{tier.features.map((feature) => <li key={feature}><i>✓</i>{feature}</li>)}</ul>
          <button className={tier.kind === "advanced" ? "pp-current-button" : "pp-switch-button"} onClick={() => tier.kind === "basic" ? notify("Basic tier preview selected (demo).") : notify("Advanced is your current plan.")}>{tier.button}</button>
        </article>)}

        <article className="pp-tier-card custom-tier">
          <h2>BASIC + ADVANCED + CUSTOMIZATION</h2>
          <div className="pp-price custom-price">Price as per customization</div>
          <p className="pp-custom-subtitle">Tailored enterprise quote + GST</p>
          <div className="pp-custom-note">Includes custom workflow design, dedicated ERP webhooks, and priority SLA onboarding.</div>
          <ul>
            <li><i>✓</i>All Basic Tool Inclusion</li>
            <li><i>✓</i>AI Calling Automation</li>
            <li><i>✓</i>Customization as per request</li>
          </ul>
          <button className="pp-quote-button" onClick={() => { setQuote((q) => ({ ...q, seats })); setCustomOpen(true); }}>Request Custom Quote</button>
        </article>
      </section>

      <section className="pp-card pp-matrix">
        <div className="pp-section-heading"><div><h2>Feature Comparison Matrix — Real Estate Developer</h2><p>All 10 Samvix AI platform modules mapped across tiers for the active segment.</p></div><span>10 Modules</span></div>
        <div className="pp-table-scroll">
          <table className="pp-table matrix-table">
            <thead><tr><th>PLATFORM MODULE</th><th>BASIC TOOL INCLUSION</th><th>BASIC + ADVANCED TOOL</th><th>BASIC + ADVANCED + CUSTOM</th></tr></thead>
            <tbody>{modules.map((row) => <tr key={row[0]}><td><b>{row[0]}</b><small>{row[1]}</small></td>{row.slice(2).map((enabled, i) => <td key={i} className="matrix-check">{enabled ? <span>✓</span> : <em>—</em>}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>

      <section className="pp-usage-grid">
        <div className="pp-card pp-usage-card">
          <h2>Seat Utilization &amp; AI Minutes Usage</h2><p>Current billing cycle telemetry (Dec 2026).</p>
          <div className="pp-donut-pair"><Donut value={80} color="#2563EB" label="SEATS" /><Donut value={72} color="#00C292" label="AI MINS" /></div>
          <div className="pp-stat-boxes"><div><span>Active Seats</span><b>24 / 30</b></div><div><span>AI Call Minutes</span><b>3,600 / 5,000</b></div></div>
        </div>
        <div className="pp-card pp-billing-chart">
          <h2>Monthly Billing &amp; GST Trend</h2><p>Jul – Dec 2026 · Amounts in ₹ thousands</p>
          <div className="pp-chart-legend"><span><i />Subtotal</span><span><i />18% GST</span></div>
          <div className="pp-bar-chart">
            <div className="pp-chart-y"><span>₹160k</span><span>₹106k</span><span>₹53k</span><span>₹0k</span></div>
            <div className="pp-bars">{historyBars.map((bar) => <div className="pp-bar-column" key={bar.month}>
              <div className="pp-bar-total" title={`${bar.total}k total`}><div className="pp-bar-subtotal" style={{ height: `${bar.subtotal / 160 * 145}px` }} /><div className="pp-bar-gst" style={{ height: `${bar.gst / 160 * 145}px` }} /></div><span>{bar.month}</span>
            </div>)}</div>
          </div>
        </div>
      </section>

      <section className="pp-card pp-invoice-section">
        <div className="pp-section-heading"><div><h2>Billing History &amp; GST Invoices</h2><p>Subscription billing records and tax invoices.</p></div><span>6 Invoices</span></div>
        <div className="pp-table-scroll">
          <table className="pp-table invoice-table">
            <thead><tr><th>INVOICE ID ↕</th><th>BILLING PERIOD</th><th>PLAN</th><th>SEATS ↕</th><th>SUBTOTAL ↕</th><th>18% GST</th><th>TOTAL ↕</th><th>STATUS</th><th>ACTION</th></tr></thead>
            <tbody>{invoices.map((invoice) => <tr key={invoice.id}>
              <td><b className="pp-invoice-id">{invoice.id}</b></td><td>{invoice.period}</td><td>{invoice.plan}</td><td>{invoice.seats}</td><td>{money(invoice.subtotal)}</td><td>{money(invoice.gst)}</td><td><b>{money(invoice.total)}</b></td><td><StatusPill status={invoice.status} /></td><td><button className="pp-view-invoice" onClick={() => setInvoiceOpen(invoice)}>View Invoice</button></td>
            </tr>)}</tbody>
          </table>
        </div>
      </section>

      {invoiceOpen && <div className="pp-overlay" onClick={() => setInvoiceOpen(null)}>
        <aside className="pp-invoice-drawer" onClick={(e) => e.stopPropagation()}>
          <header className="pp-drawer-header"><button onClick={() => setInvoiceOpen(null)}>×</button><small>TAX INVOICE (SAMPLE)</small><h2>{currentInvoice.id}</h2><p>{currentInvoice.period} · Issued 01 Jan 2027</p></header>
          <div className="pp-drawer-body">
            <div className="pp-invoice-total-row"><div><small>STATUS</small><StatusPill status={currentInvoice.status} /></div><div><small>TOTAL AMOUNT</small><strong>{money(currentInvoice.total)}</strong></div></div>
            <div className="pp-address-grid">
              <div><small>BILLED BY</small><b>Samvix AI Technologies</b><span>GSTIN: 23AABCS1234F1Z5</span></div>
              <div><small>BILLED TO</small><b>Samvix Realty Workspace</b><span>Indore, Madhya Pradesh</span></div>
            </div>
            <div className="pp-tax-table">
              <div><span>{currentInvoice.plan} ({currentInvoice.seats} seats × {money(3999)})</span><b>{money(currentInvoice.subtotal)}</b></div>
              <div><span>CGST (9%)</span><b>{money(currentInvoice.gst / 2)}</b></div>
              <div><span>SGST (9%)</span><b>{money(currentInvoice.gst / 2)}</b></div>
              <div className="pp-grand-total"><strong>Grand Total</strong><strong>{money(currentInvoice.total)}</strong></div>
            </div>
            <button className="pp-download-invoice" onClick={downloadInvoice}>⇩ Download GST Invoice PDF</button>
            <p className="pp-demo-note">Sample invoice preview. Download creates a sample text invoice, not a legally issued GST PDF.</p>
          </div>
        </aside>
      </div>}

      {customOpen && <div className="pp-overlay" onClick={() => setCustomOpen(false)}>
        <section className="pp-quote-modal" onClick={(e) => e.stopPropagation()}>
          <header><h2>Request Custom Enterprise Quote</h2><button onClick={() => setCustomOpen(false)}>×</button></header>
          <form onSubmit={submitQuote}>
            <div className="pp-quote-banner">Segment: Real Estate {segment} · Target Seats: {seats}</div>
            <div className="pp-form-grid">
              <label>Full Name *<input required value={quote.name} onChange={(e) => setQuote({ ...quote, name: e.target.value })} placeholder="Enter full name" /></label>
              <label>Phone (+91) *<input required value={quote.phone} onChange={(e) => setQuote({ ...quote, phone: e.target.value })} placeholder="Mobile number" /></label>
              <label>Work Email *<input type="email" required value={quote.email} onChange={(e) => setQuote({ ...quote, email: e.target.value })} placeholder="name@company.com" /></label>
              <label>Seats<input type="number" min="5" max="100" value={quote.seats} onChange={(e) => setQuote({ ...quote, seats: Number(e.target.value) })} /></label>
            </div>
            <label className="pp-details-label">Describe required customizations (ERP integrations, custom workflows, WhatsApp flows)...
              <textarea rows="4" value={quote.details} onChange={(e) => setQuote({ ...quote, details: e.target.value })} placeholder="Tell us what your business needs..." />
            </label>
            <footer><button type="button" onClick={() => setCustomOpen(false)}>Cancel</button><button type="submit">Submit Quote Request</button></footer>
          </form>
        </section>
      </div>}
      {toast && <div className="pp-toast">{toast}</div>}
    </main>
  );
}
