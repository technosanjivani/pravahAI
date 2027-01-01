
import React, { useMemo, useState } from "react";
import "./ConstructionPage.css";

const towers = [
  {
    id: "A",
    name: "Tower A",
    project: "Skyline Residency",
    contractor: "Apex Infra",
    progress: 81,
    floors: 16,
    stages: [
      ["Fl 16–15", "RCC Structure", "RCC"],
      ["Fl 14–13", "Plaster & Flooring", "Plaster"],
      ["Fl 12–10", "MEP Rough-in", "MEP"],
      ["Fl 9–1", "Finishing & Ready", "Finishing"],
    ],
  },
  {
    id: "B",
    name: "Tower B",
    project: "Skyline Residency",
    contractor: "BuildCorp",
    progress: 60,
    floors: 16,
    stages: [
      ["Fl 16–15", "Not Started", "Not"],
      ["Fl 14", "RCC Structure", "RCC"],
      ["Fl 13–11", "Brickwork", "Brickwork"],
      ["Fl 10–8", "Plaster & Flooring", "Plaster"],
      ["Fl 7–5", "MEP Rough-in", "MEP"],
      ["Fl 4–1", "Finishing & Ready", "Finishing"],
    ],
  },
  {
    id: "C",
    name: "Tower C",
    project: "Emerald Heights Phase 2",
    contractor: "Sterling EPC",
    progress: 46,
    floors: 10,
    stages: [
      ["Fl 10–9", "RCC Structure", "RCC"],
      ["Fl 8–7", "Brickwork", "Brickwork"],
      ["Fl 6–4", "Plaster & Flooring", "Plaster"],
      ["Fl 3–1", "MEP Rough-in", "MEP"],
    ],
  },
  {
    id: "D",
    name: "Tower D",
    project: "Emerald Heights Phase 2",
    contractor: "Sterling EPC",
    progress: 24,
    floors: 10,
    stages: [
      ["Fl 10–9", "Not Started", "Not"],
      ["Fl 8–7", "RCC Structure", "RCC"],
      ["Fl 6–5", "Brickwork", "Brickwork"],
      ["Fl 4–1", "Plaster & Flooring", "Plaster"],
    ],
  },
  {
    id: "E",
    name: "Tower E",
    project: "Horizon Business Park",
    contractor: "Horizon Civil",
    progress: 77,
    floors: 6,
    stages: [
      ["Fl 6–5", "RCC Structure", "RCC"],
      ["Fl 4", "Brickwork", "Brickwork"],
      ["Fl 3–2", "MEP Rough-in", "MEP"],
      ["Fl 1", "Finishing & Ready", "Finishing"],
    ],
  },
  {
    id: "F",
    name: "Tower F",
    project: "Horizon Business Park",
    contractor: "Horizon Civil",
    progress: 57,
    floors: 6,
    stages: [
      ["Fl 6–5", "RCC Structure", "RCC"],
      ["Fl 4–3", "Brickwork", "Brickwork"],
      ["Fl 2", "Plaster & Flooring", "Plaster"],
      ["Fl 1", "MEP Rough-in", "MEP"],
    ],
  },
];

const alerts = [
  { tower: "Tower B", issue: "-12% Delayed", detail: "Skyline Residency · BuildCorp", type: "delay", action: "Inspect" },
  { tower: "Tower C", issue: "-18% Delayed", detail: "Emerald Heights Phase 2 · Sterling EPC", type: "delay", action: "Inspect" },
  { tower: "Tower D", issue: "-35% Delayed", detail: "Emerald Heights Phase 2 · Sterling EPC", type: "delay", action: "Inspect" },
  { tower: "Tower F", issue: "-7% Delayed", detail: "Horizon Business Park · Horizon Civil", type: "delay", action: "Inspect" },
  { tower: "TMT Steel (Fe550D)", issue: "Stock Alert", detail: "Tower D · 3 days left", type: "stock", action: "Urgent PO" },
  { tower: "NCR-204", issue: "Critical", detail: "Structural · Fl 4", type: "critical", action: "Review" },
  { tower: "Tower A", issue: "-3% Delayed", detail: "Skyline Residency · Apex Infra", type: "delay", action: "Inspect" },
];

const billsInitial = [
  { id: "RA-108", contractor: "Apex Infra", amount: "₹1.85 Cr", status: "Pending Approval", action: "Approve" },
  { id: "RA-107", contractor: "BuildCorp", amount: "₹1.42 Cr", status: "Paid", action: "Paid" },
  { id: "RA-106", contractor: "Sterling EPC", amount: "₹1.18 Cr", status: "Pending Payment", action: "Mark Paid" },
  { id: "RA-105", contractor: "Sterling EPC", amount: "₹0.84 Cr", status: "On Hold", action: "Hold" },
  { id: "RA-104", contractor: "Horizon Civil", amount: "₹1.26 Cr", status: "Pending Approval", action: "Approve" },
];

const dprInitial = [
  { time: "10:42 AM", tower: "Tower A", title: "RCC slab casting completed", detail: "Floor 16 · 42 workers", status: "Completed" },
  { time: "10:18 AM", tower: "Tower C", title: "Brickwork progress updated", detail: "Floor 8 · 18 workers", status: "Updated" },
  { time: "09:55 AM", tower: "Tower D", title: "Material shortage reported", detail: "TMT Steel Fe550D · 3 days stock", status: "Alert" },
  { time: "09:30 AM", tower: "Tower B", title: "Safety inspection completed", detail: "Site safety · 0 critical observations", status: "Completed" },
  { time: "09:05 AM", tower: "Tower F", title: "MEP installation in progress", detail: "Floor 1 · 12 workers", status: "In Progress" },
];

const towerPerformance = [
  { name: "Tower A", planned: 88, actual: 81 },
  { name: "Tower B", planned: 72, actual: 60 },
  { name: "Tower C", planned: 64, actual: 46 },
  { name: "Tower D", planned: 59, actual: 24 },
  { name: "Tower E", planned: 82, actual: 77 },
  { name: "Tower F", planned: 65, actual: 57 },
];

const stages = [
  { name: "RCC Structure", value: 100, color: "#2563EB" },
  { name: "Brickwork", value: 86, color: "#F59E0B" },
  { name: "Plaster & Flooring", value: 73, color: "#6366F1" },
  { name: "MEP Rough-in", value: 63, color: "#38BDF8" },
  { name: "Finishing & Ready", value: 47, color: "#00C292" },
  { name: "External Development", value: 25, color: "#94A3B8" },
];

function SectionTitle({ title, subtitle, right }) {
  return (
    <div className="construction-section-heading">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {right && <div>{right}</div>}
    </div>
  );
}

function Donut({ value, color, label }) {
  return (
    <div className="construction-donut-wrap">
      <div
        className="construction-donut"
        style={{ background: `conic-gradient(${color} ${value * 3.6}deg, #E8EDF4 0deg)` }}
      >
        <div className="construction-donut-inner">
          <strong>{value}%</strong>
        </div>
      </div>
      <span>{label}</span>
    </div>
  );
}

export default function ConstructionPage() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [attentionOpen, setAttentionOpen] = useState(true);
  const [selectedTower, setSelectedTower] = useState(null);
  const [activeModal, setActiveModal] = useState("");
  const [toast, setToast] = useState("");
  const [bills, setBills] = useState(billsInitial);
  const [dprFeed, setDprFeed] = useState(dprInitial);
  const [snags, setSnags] = useState([
    { id: "NCR-204", title: "Structural crack observation", location: "Tower D · Floor 4", severity: "Critical" },
    { id: "NCR-203", title: "Plaster finish variation", location: "Tower B · Floor 9", severity: "Major" },
    { id: "NCR-202", title: "MEP sleeve alignment", location: "Tower C · Floor 5", severity: "Minor" },
  ]);
  const [filterTower, setFilterTower] = useState("All Towers");
  const [newSnag, setNewSnag] = useState({ title: "", tower: "Tower A", severity: "Major" });
  const [newDpr, setNewDpr] = useState({ tower: "Tower A", title: "", detail: "" });

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__constructionToastTimer);
    window.__constructionToastTimer = window.setTimeout(() => setToast(""), 2600);
  };

  const filteredTowers = useMemo(() => {
    let result = towers;
    if (filterTower !== "All Towers") {
      result = result.filter((tower) => tower.name === filterTower);
    }
    if (activeFilter === "On Track") result = result.filter((tower) => tower.progress >= 75);
    if (activeFilter === "Delayed") result = result.filter((tower) => tower.progress < 75);
    if (activeFilter === "Material Low") result = result.filter((tower) => ["D", "F"].includes(tower.id));
    if (activeFilter === "Pending QC") result = result.filter((tower) => ["B", "C", "D"].includes(tower.id));
    return result;
  }, [activeFilter, filterTower]);

  const inspectAlert = (alert) => {
    const tower = towers.find((item) => item.name === alert.tower);
    if (tower) setSelectedTower(tower);
    else setActiveModal(alert.action === "Urgent PO" ? "po" : "snag");
  };

  const updateBill = (id, action) => {
    setBills((current) =>
      current.map((bill) => {
        if (bill.id !== id) return bill;
        if (action === "Approve") return { ...bill, status: "Approved", action: "Approved" };
        if (action === "Mark Paid") return { ...bill, status: "Paid", action: "Paid" };
        if (action === "Hold") return { ...bill, status: "On Hold", action: "Hold" };
        return bill;
      })
    );
    showToast(`${id} updated successfully`);
  };

  const addSnag = (event) => {
    event.preventDefault();
    if (!newSnag.title.trim()) return;
    const id = `NCR-${205 + snags.length - 3}`;
    setSnags((items) => [
      { id, title: newSnag.title, location: `${newSnag.tower} · Site`, severity: newSnag.severity },
      ...items,
    ]);
    setNewSnag({ title: "", tower: "Tower A", severity: "Major" });
    setActiveModal("");
    showToast("New snag added successfully");
  };

  const addDpr = (event) => {
    event.preventDefault();
    if (!newDpr.title.trim()) return;
    setDprFeed((items) => [
      { time: "Just now", tower: newDpr.tower, title: newDpr.title, detail: newDpr.detail || "Daily progress update", status: "Updated" },
      ...items,
    ]);
    setNewDpr({ tower: "Tower A", title: "", detail: "" });
    setActiveModal("");
    showToast("DPR update added successfully");
  };

  const exportCsv = () => {
    const rows = [
      ["Tower", "Project", "Contractor", "Progress", "Floors"],
      ...towers.map((t) => [t.name, t.project, t.contractor, `${t.progress}%`, t.floors]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "construction-tower-progress.csv";
    link.click();
    URL.revokeObjectURL(url);
    showToast("Construction report exported");
  };

  return (
    <div className="construction-page">
      <div className="construction-page-header">
        <div>
          <div className="construction-breadcrumb">Real Estate <span>/</span> Construction</div>
          <h1>Construction Management</h1>
          <p>Monitor project execution, site progress, quality and contractor performance.</p>
        </div>
        <div className="construction-header-actions">
          <span className="construction-admin-badge">OWNER ADMIN</span>
          <button className="construction-btn construction-btn-outline" onClick={exportCsv}>↓ Export Report</button>
          <button className="construction-btn construction-btn-primary" onClick={() => setActiveModal("dpr")}>＋ Add Site DPR</button>
        </div>
      </div>

      {/* KPI BANNERS */}
      <section className="construction-kpi-grid">
        <div className="construction-kpi-card kpi-mint">
          <span>OVERALL COMPLETION</span>
          <strong>58.7%</strong>
          <small>-10.1% vs Plan</small>
        </div>
        <div className="construction-kpi-card kpi-blue">
          <span>FLOORS RCC+ / MILESTONES</span>
          <strong>55 / 64</strong>
          <small>86% Active/Done</small>
        </div>
        <div className="construction-kpi-card kpi-coral">
          <span>OPEN SNAGS & STOCK ALERTS</span>
          <strong>6</strong>
          <small>1 Critical</small>
        </div>
        <div className="construction-kpi-card kpi-amber">
          <span>BUDGET SPENT VS TOTAL</span>
          <strong>₹18.7 / ₹26.2 Cr</strong>
          <small>71.4% Utilized</small>
        </div>
      </section>

      {/* FILTERS */}
      <section className="construction-filter-row">
        <div className="construction-filter-pills">
          {["All", "On Track", "Delayed", "Material Low", "Pending QC"].map((filter) => (
            <button
              key={filter}
              className={`construction-filter-pill ${activeFilter === filter ? "active" : ""}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter}
            </button>
          ))}
        </div>
        <select value={filterTower} onChange={(e) => setFilterTower(e.target.value)}>
          <option>All Towers</option>
          {towers.map((tower) => <option key={tower.id}>{tower.name}</option>)}
        </select>
      </section>

      {/* ATTENTION STRIP */}
      <section className="construction-panel attention-panel">
        <div className="attention-heading">
          <div>
            <span className="attention-pulse"></span>
            <h3>Critical Site Attention</h3>
            <span className="attention-count">7 Alerts</span>
          </div>
          <button className="construction-text-btn" onClick={() => setAttentionOpen((value) => !value)}>
            {attentionOpen ? "Collapse −" : "Expand +"}
          </button>
        </div>
        {attentionOpen && (
          <div className="construction-alert-grid">
            {alerts.map((alert, index) => (
              <div className="construction-alert-card" key={`${alert.tower}-${index}`}>
                <div className="alert-main">
                  <div className="alert-title-row">
                    <strong>{alert.tower}</strong>
                    {alert.type === "delay" && <span className="alert-pill alert-delay">{alert.issue}</span>}
                    {alert.type === "stock" && <span className="alert-pill alert-stock">Stock Alert</span>}
                    {alert.type === "critical" && <span className="alert-pill alert-critical">Critical</span>}
                  </div>
                  <p className={alert.type === "stock" ? "alert-stock-detail" : ""}>{alert.detail}</p>
                </div>
                <button
                  className={`alert-action ${alert.action === "Urgent PO" ? "alert-action-amber" : alert.action === "Review" ? "alert-action-light" : ""}`}
                  onClick={() => inspectAlert(alert)}
                >
                  {alert.action}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ROW A: S CURVE + STACKED CARDS */}
      <section className="construction-analytics-row row-a">
        <div className="construction-panel s-curve-panel">
          <SectionTitle title="Planned vs Actual Progress S-Curve" subtitle="Cumulative project progress · Jan–Dec 2026" right={<span className="chart-live-badge">● LIVE</span>} />
          <div className="construction-stat-grid">
            <div><span>SPENT TO DATE</span><strong>₹18.7 Cr</strong></div>
            <div><span>WORKFORCE</span><strong>48 active+</strong></div>
            <div><span>BUILT-UP AREA</span><strong>1.14 L</strong></div>
            <div><span>QC PASS RATE</span><strong>93.1%</strong></div>
          </div>
          <div className="s-curve-legend">
            <span><i className="legend-dot planned-dot"></i> Planned</span>
            <span><i className="legend-dot actual-dot"></i> Actual</span>
          </div>
          <div className="s-curve-chart">
            <svg viewBox="0 0 700 220" role="img" aria-label="Planned and actual progress chart">
              {[35, 75, 115, 155, 195].map((y) => <line key={y} x1="38" y1={y} x2="685" y2={y} className="chart-grid-line" />)}
              <polyline points="38,190 92,180 146,165 200,145 254,120 308,95 362,75 416,57 470,45 524,35 578,27 632,20 680,15" className="chart-line planned-line" />
              <polyline points="38,195 92,188 146,180 200,165 254,151 308,135 362,118 416,105 470,91 524,78 578,65 632,55 680,48" className="chart-line actual-line" />
              {["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].map((month, i) => (
                <text key={month} x={40 + i * 57} y="215" className="chart-axis-label">{month}</text>
              ))}
            </svg>
          </div>
        </div>

        <div className="construction-side-analytics">
          <div className="construction-panel mini-stat-card">
            <div className="mini-stat-icon workforce-icon">♙</div>
            <div><span>Workforce Today</span><strong>271</strong><small>Across 6 active towers</small></div>
            <b className="mini-stat-trend">+8.2%</b>
          </div>
          <div className="construction-panel mini-stat-card">
            <div className="mini-stat-icon qc-icon">✓</div>
            <div><span>QC Pass Rate</span><strong>87.3%</strong><small>Last 30 days</small></div>
            <b className="mini-stat-trend">+2.4%</b>
          </div>
          <div className="construction-panel readiness-card">
            <SectionTitle title="Readiness & Stock Health" />
            <div className="readiness-donuts">
              <Donut value={77} color="#2563EB" label="Site Readiness" />
              <Donut value={60} color="#00C292" label="Stock Health" />
            </div>
          </div>
        </div>
      </section>

      {/* ROW B: TOWER + STAGE ANALYTICS */}
      <section className="construction-analytics-row row-b">
        <div className="construction-panel">
          <SectionTitle title="Tower-wise Planned vs Actual" subtitle="Progress comparison by tower" />
          <div className="tower-chart-legend">
            <span><i className="legend-dot planned-dot"></i> Planned</span>
            <span><i className="legend-dot actual-dot"></i> Actual</span>
          </div>
          <div className="tower-bar-chart">
            {towerPerformance.map((tower) => (
              <div className="tower-bar-group" key={tower.name}>
                <div className="tower-bars">
                  <div className="tower-bar planned-bar" style={{ height: `${tower.planned}%` }} title={`Planned ${tower.planned}%`}></div>
                  <div className="tower-bar actual-bar" style={{ height: `${tower.actual}%` }} title={`Actual ${tower.actual}%`}></div>
                </div>
                <strong>{tower.actual}%</strong>
                <span>{tower.name}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="construction-panel">
          <SectionTitle title="Stage-wise Completion Breakdown" subtitle="Overall construction stage progress" />
          <div className="stage-progress-list">
            {stages.map((stage) => (
              <div className="stage-progress-item" key={stage.name}>
                <div><span>{stage.name}</span><strong>{stage.value}%</strong></div>
                <div className="stage-progress-track">
                  <span style={{ width: `${stage.value}%`, background: stage.color }}></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ROW C: AI RISK BANNER */}
      <section className="construction-ai-banner">
        <div className="ai-banner-icon">✦</div>
        <div className="ai-banner-copy">
          <span>AI PREDICTIVE INTELLIGENCE</span>
          <h3>AI Predictive Delay & Risk Intelligence</h3>
          <p>Tower D is at high delay risk. Reallocating 12 workers and prioritizing TMT steel procurement may help recover the schedule.</p>
        </div>
        <div className="ai-banner-actions">
          <button className="construction-btn construction-btn-primary" onClick={() => showToast("Reallocation simulation started")}>Simulate Reallocation</button>
          <button className="construction-btn construction-btn-amber" onClick={() => setActiveModal("po")}>Raise Urgent PO</button>
          <button className="construction-btn construction-btn-ghost" onClick={(e) => e.currentTarget.closest(".construction-ai-banner").remove()}>Dismiss</button>
        </div>
      </section>

      {/* FLOOR MATRIX */}
      <section className="construction-panel floor-matrix-panel">
        <SectionTitle
          title="Floor-by-Floor Elevation Matrix"
          subtitle="Live construction status across all project towers"
          right={<span className="matrix-total">6 Towers · 64 Floors</span>}
        />
        <div className="floor-matrix-grid">
          {filteredTowers.map((tower) => (
            <button className="tower-matrix-card" key={tower.id} onClick={() => setSelectedTower(tower)}>
              <div className="tower-matrix-header">
                <div><strong>{tower.name}</strong><span>{tower.project}</span></div>
                <b>{tower.progress}%</b>
              </div>
              <div className="tower-matrix-progress"><span style={{ width: `${tower.progress}%` }}></span></div>
              <div className="tower-matrix-meta">
                <span>{tower.floors} Floors</span>
                <span>{tower.contractor}</span>
              </div>
              <div className="tower-stage-pills">
                {tower.stages.map((stage, index) => (
                  <div className={`tower-stage-pill stage-${stage[2].toLowerCase()}`} key={`${stage[0]}-${index}`}>
                    <span>{stage[0]}</span><strong>{stage[1]}</strong>
                  </div>
                ))}
              </div>
              <span className="tower-card-open">View tower details →</span>
            </button>
          ))}
        </div>
        {filteredTowers.length === 0 && <div className="construction-empty">No towers match this filter.</div>}
        <div className="stage-color-legend">
          <span><i className="stage-swatch not-swatch"></i>Not Started</span>
          <span><i className="stage-swatch rcc-swatch"></i>RCC Structure</span>
          <span><i className="stage-swatch brick-swatch"></i>Brickwork</span>
          <span><i className="stage-swatch plaster-swatch"></i>Plaster & Flooring</span>
          <span><i className="stage-swatch mep-swatch"></i>MEP Rough-in</span>
          <span><i className="stage-swatch finish-swatch"></i>Finishing & Ready</span>
        </div>
      </section>

      {/* BOTTOM ROW */}
      <section className="construction-bottom-grid">
        <div className="construction-panel">
          <SectionTitle title="Contractor Billing & RA Bills" subtitle="Running account bills and payment approvals" right={<button className="construction-link-btn" onClick={() => showToast("Showing all RA bills")}>View all →</button>} />
          <div className="ra-bill-list">
            {bills.map((bill) => (
              <div className="ra-bill-row" key={bill.id}>
                <div className="ra-bill-id"><strong>{bill.id}</strong><span>{bill.contractor}</span></div>
                <strong className="ra-bill-amount">{bill.amount}</strong>
                <div className="ra-bill-action-wrap">
                  <span className={`ra-status ${bill.status === "Paid" ? "status-paid" : bill.status === "On Hold" ? "status-hold" : "status-pending"}`}>{bill.status}</span>
                  <button
                    className={`ra-action-btn ${bill.action === "Paid" || bill.action === "Approved" ? "ra-done-btn" : ""}`}
                    disabled={bill.action === "Paid" || bill.action === "Approved"}
                    onClick={() => updateBill(bill.id, bill.action)}
                  >
                    {bill.action}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="construction-panel">
          <SectionTitle title="Live Site DPR Feed" subtitle="Daily progress reports from site teams" right={<button className="construction-btn construction-btn-primary construction-btn-small" onClick={() => setActiveModal("dpr")}>＋ Add DPR</button>} />
          <div className="dpr-feed-list">
            {dprFeed.slice(0, 7).map((item, index) => (
              <div className="dpr-feed-item" key={`${item.time}-${index}`}>
                <div className="dpr-feed-time">{item.time}</div>
                <div className="dpr-feed-marker"></div>
                <div className="dpr-feed-content">
                  <div><strong>{item.title}</strong><span className={`dpr-status dpr-${item.status.toLowerCase().replaceAll(" ", "-")}`}>{item.status}</span></div>
                  <p>{item.tower} · {item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODALS */}
      {activeModal && (
        <div className="construction-modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setActiveModal(""); }}>
          <div className="construction-modal">
            <div className="construction-modal-header">
              <div>
                <span>CONSTRUCTION MANAGEMENT</span>
                <h3>{activeModal === "snag" ? "Add New Site Snag" : activeModal === "dpr" ? "Add Daily Progress Report" : "Raise Urgent Purchase Order"}</h3>
              </div>
              <button onClick={() => setActiveModal("")}>×</button>
            </div>

            {activeModal === "snag" && (
              <form onSubmit={addSnag} className="construction-form">
                <label>Snag Description<input required value={newSnag.title} onChange={(e) => setNewSnag({ ...newSnag, title: e.target.value })} placeholder="Enter snag description" /></label>
                <div className="construction-form-row">
                  <label>Tower<select value={newSnag.tower} onChange={(e) => setNewSnag({ ...newSnag, tower: e.target.value })}>{towers.map((t) => <option key={t.id}>{t.name}</option>)}</select></label>
                  <label>Severity<select value={newSnag.severity} onChange={(e) => setNewSnag({ ...newSnag, severity: e.target.value })}><option>Critical</option><option>Major</option><option>Minor</option></select></label>
                </div>
                <button className="construction-btn construction-btn-primary" type="submit">Create Snag</button>
              </form>
            )}

            {activeModal === "dpr" && (
              <form onSubmit={addDpr} className="construction-form">
                <label>Tower<select value={newDpr.tower} onChange={(e) => setNewDpr({ ...newDpr, tower: e.target.value })}>{towers.map((t) => <option key={t.id}>{t.name}</option>)}</select></label>
                <label>Work Update<input required value={newDpr.title} onChange={(e) => setNewDpr({ ...newDpr, title: e.target.value })} placeholder="What work was completed today?" /></label>
                <label>Details<input value={newDpr.detail} onChange={(e) => setNewDpr({ ...newDpr, detail: e.target.value })} placeholder="Floor, workers, materials..." /></label>
                <button className="construction-btn construction-btn-primary" type="submit">Publish DPR</button>
              </form>
            )}

            {activeModal === "po" && (
              <form onSubmit={(e) => { e.preventDefault(); setActiveModal(""); showToast("Urgent purchase order request raised"); }}>
                <div className="po-alert-note">TMT Steel (Fe550D) · Tower D · Estimated stock: 3 days</div>
                <div className="construction-form">
                  <label>Material<input defaultValue="TMT Steel (Fe550D)" /></label>
                  <div className="construction-form-row">
                    <label>Project<select defaultValue="Emerald Heights Phase 2"><option>Emerald Heights Phase 2</option><option>Skyline Residency</option><option>Horizon Business Park</option></select></label>
                    <label>Priority<select defaultValue="Urgent"><option>Urgent</option><option>High</option><option>Normal</option></select></label>
                  </div>
                  <label>Quantity<input placeholder="Enter required quantity" /></label>
                  <button className="construction-btn construction-btn-primary" type="submit">Raise Purchase Order</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* TOWER DRAWER */}
      {selectedTower && (
        <div className="construction-drawer-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedTower(null); }}>
          <aside className="construction-drawer">
            <div className="construction-drawer-header">
              <div><span>TOWER OVERVIEW</span><h2>{selectedTower.name}</h2><p>{selectedTower.project}</p></div>
              <button onClick={() => setSelectedTower(null)}>×</button>
            </div>
            <div className="drawer-progress-card">
              <div><span>Overall Completion</span><strong>{selectedTower.progress}%</strong></div>
              <div className="tower-matrix-progress"><span style={{ width: `${selectedTower.progress}%` }}></span></div>
              <p>{selectedTower.floors} floors · {selectedTower.contractor}</p>
            </div>
            <h3 className="drawer-section-title">Floor-wise Stage Status</h3>
            <div className="drawer-stage-list">
              {selectedTower.stages.map((stage, index) => (
                <div key={`${stage[0]}-${index}`}>
                  <span>{stage[0]}</span>
                  <strong className={`drawer-stage-label stage-${stage[2].toLowerCase()}`}>{stage[1]}</strong>
                </div>
              ))}
            </div>
            <h3 className="drawer-section-title">Project Information</h3>
            <div className="drawer-info-grid">
              <div><span>Project</span><strong>{selectedTower.project}</strong></div>
              <div><span>Contractor</span><strong>{selectedTower.contractor}</strong></div>
              <div><span>Total Floors</span><strong>{selectedTower.floors}</strong></div>
              <div><span>Progress</span><strong>{selectedTower.progress}%</strong></div>
            </div>
            <button className="construction-btn construction-btn-primary drawer-full-btn" onClick={() => { setSelectedTower(null); setActiveModal("dpr"); }}>＋ Add Site Update</button>
          </aside>
        </div>
      )}

      {toast && <div className="construction-toast">✓ {toast}</div>}
    </div>
  );
}
