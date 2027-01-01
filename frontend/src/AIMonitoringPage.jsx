
import React, { useMemo, useState } from "react";
import "./AIMonitoringPage.css";

const callsData = [
  { id: 1, name: "Aarav Sharma", phone: "+91 98260 44120", campaign: "Riya — 3BHK Qualifier", intent: "Site Visit Request", confidence: 94, sentiment: "Positive", duration: "02:48", outcome: "Visit Booked", flagged: false },
  { id: 2, name: "Rajesh Tiwari", phone: "+91 98272 65093", campaign: "Arjun — Site Visit Booker", intent: "Visit Confirmation", confidence: 92, sentiment: "Positive", duration: "01:32", outcome: "Visit Booked", flagged: false },
  { id: 3, name: "Apex Realty Desk", phone: "+91 98260 11402", campaign: "Meera — CP Follow-up", intent: "Tagging Conflict Check", confidence: 90, sentiment: "Positive", duration: "01:44", outcome: "Resolved by AI", flagged: false },
  { id: 4, name: "Meera Deshmukh", phone: "+91 98930 11284", campaign: "Arjun — Site Visit Booker", intent: "Carpet Area Comparison", confidence: 87, sentiment: "Positive", duration: "01:54", outcome: "Brochure Sent", flagged: false },
  { id: 5, name: "Devendra Patidar", phone: "+91 98261 90412", campaign: "Kabir — Commercial Desk", intent: "ROI Yield Inquiry", confidence: 85, sentiment: "Neutral", duration: "02:11", outcome: "Brochure Sent", flagged: false },
  { id: 6, name: "Pooja Agarwal", phone: "+91 97520 44198", campaign: "Riya — 3BHK Qualifier", intent: "EMI / Subvention Plan", confidence: 81, sentiment: "Neutral", duration: "01:28", outcome: "Callback Scheduled", flagged: false },
  { id: 7, name: "Siddharth Jain", phone: "+91 94250 77812", campaign: "Kabir — Commercial Desk", intent: "Bulk Discount Negotiation", confidence: 76, sentiment: "Negative", duration: "03:18", outcome: "Human Handoff", flagged: true },
  { id: 8, name: "Ananya Gupta", phone: "+91 97555 20341", campaign: "Riya — 3BHK Qualifier", intent: "Video Walkthrough", confidence: 64, sentiment: "Neutral", duration: "02:06", outcome: "Callback Scheduled", flagged: true },
];

const reports = [
  { title: "Daily Pre-Sales AI Summary", format: "CSV / PDF", schedule: "Daily · 09:00 AM", scope: "All Active Campaigns", date: "18 Dec 2026" },
  { title: "Weekly Source ROI Attribution", format: "CSV", schedule: "Weekly · Mon 08:30 AM", scope: "99acres, MagicBricks, Meta, Google", date: "14 Dec 2026" },
  { title: "CP Lead Qualification Audit", format: "CSV / PDF", schedule: "Weekly · Fri 06:00 PM", scope: "Channel Partner Network", date: "11 Dec 2026" },
  { title: "Monthly AI vs Human Benchmark", format: "PDF", schedule: "Monthly · 1st 09:00 AM", scope: "Full Organization", date: "01 Dec 2026" },
];

const agents = [
  { name: "Riya", role: "3BHK Qualifier", language: "Hindi + English", calls: "1,840 calls", pickup: 86, qualification: 64, aht: "02:14", color: "#2563EB" },
  { name: "Arjun", role: "Site Visit Booker", language: "Hinglish", calls: "1,120 calls", pickup: 91, qualification: 72, aht: "01:42", color: "#00C292" },
  { name: "Meera", role: "CP Follow-up", language: "Hindi + English", calls: "760 calls", pickup: 88, qualification: 69, aht: "01:55", color: "#38BDF8" },
  { name: "Kabir", role: "Commercial Desk", language: "English", calls: "560 calls", pickup: 79, qualification: 58, aht: "02:48", color: "#6366F1" },
];

const initialAlerts = [
  { id: 1, title: "Escalation Guardrail", severity: "Critical", status: "Open", description: "Siddharth Jain demanded unapproved 6% bulk discount; AI immediately triggered Human Handoff.", ref: "MON-103 · 08:22 AM" },
  { id: 2, title: "Fallback / Low Confidence", severity: "Warning", status: "Open", description: "Regional phrasing + background traffic caused 64% confidence score on Ananya Gupta call.", ref: "MON-104 · 08:11 AM" },
  { id: 3, title: "TRAI DND Auto-Block", severity: "Info", status: "Acknowledged", description: "42 phone numbers matched NDNC/DND registry and were scrubbed before dialing.", ref: "Batch #84 · 07:50 AM" },
  { id: 4, title: "SLA Breach Log", severity: "Warning", status: "Resolved", description: "Callback latency spiked to 4.1s between 06:00–06:15 PM due to peak portal webhook burst.", ref: "Gateway · Yesterday" },
];

function Pill({ children, type = "neutral" }) {
  return <span className={`am-pill ${type}`}>{children}</span>;
}

function Donut({ value, color, label }) {
  return (
    <div className="am-donut-item">
      <div className="am-donut" style={{ "--donut-value": `${value}%`, "--donut-color": color }}>
        <div className="am-donut-center">{value}%</div>
      </div>
      <span>{label}</span>
    </div>
  );
}

function Toast({ message, type }) {
  if (!message) return null;
  return <div className={`am-toast ${type || "success"}`}>{message}</div>;
}

function Waveform({ playing }) {
  const heights = [12, 19, 26, 15, 32, 22, 38, 18, 29, 42, 24, 34, 17, 39, 27, 14, 31, 20, 42, 25, 16, 35, 22, 29, 14, 37, 19, 28, 13, 34, 23, 17, 39, 25, 15, 30, 20, 36, 14, 26];
  return (
    <div className={`am-waveform ${playing ? "playing" : ""}`}>
      {heights.map((height, i) => <span key={i} style={{ height: `${height}px` }} />)}
    </div>
  );
}

export default function AIMonitoringPage() {
  const [activeTab, setActiveTab] = useState("Live Monitoring & QA");
  const [calls, setCalls] = useState(callsData);
  const [selectedCall, setSelectedCall] = useState(null);
  const [sort, setSort] = useState({ key: "name", direction: "asc" });
  const [playing, setPlaying] = useState(false);
  const [qaNote, setQaNote] = useState("");
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [alerts, setAlerts] = useState(initialAlerts);
  const [search, setSearch] = useState("");
  const [reportPreview, setReportPreview] = useState(null);
  const [period, setPeriod] = useState("Monthly");

  const notify = (message, type = "success") => {
    setToast({ message, type });
    window.setTimeout(() => setToast({ message: "", type: "success" }), 2600);
  };

  const visibleCalls = useMemo(() => {
    const filtered = calls.filter((call) =>
      `${call.name} ${call.phone} ${call.campaign} ${call.intent}`.toLowerCase().includes(search.toLowerCase())
    );
    return [...filtered].sort((a, b) => {
      const first = a[sort.key];
      const second = b[sort.key];
      const result = typeof first === "number"
        ? first - second
        : String(first).localeCompare(String(second));
      return sort.direction === "asc" ? result : -result;
    });
  }, [calls, search, sort]);

  const changeSort = (key) => {
    setSort((old) => ({
      key,
      direction: old.key === key && old.direction === "asc" ? "desc" : "asc",
    }));
  };

  const toggleFlag = (id) => {
    setCalls((old) => old.map((call) => call.id === id ? { ...call, flagged: !call.flagged } : call));
    notify("QA flag status updated.");
  };

  const acknowledgeAlert = (id) => {
    setAlerts((old) => old.map((alert) => alert.id === id && alert.status === "Open"
      ? { ...alert, status: "Acknowledged" }
      : alert
    ));
    notify("Alert acknowledged.");
  };

  const resolveAlert = (id) => {
    setAlerts((old) => old.map((alert) => alert.id === id ? { ...alert, status: "Resolved" } : alert));
    notify("Alert resolved successfully.");
  };

  const downloadReport = (report) => {
    const content = [
      "SAMVIX AI — REPORT PREVIEW",
      `Report: ${report.title}`,
      `Schedule: ${report.schedule}`,
      `Scope: ${report.scope}`,
      `Last Generated: ${report.date}`,
      "",
      "Demo report generated from frontend mock data.",
    ].join("\n");
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${report.title.toLowerCase().replaceAll(" ", "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify("Demo report downloaded.");
  };

  const closeDrawer = () => {
    setSelectedCall(null);
    setPlaying(false);
    setQaNote("");
  };

  const currentCall = selectedCall
    ? calls.find((call) => call.id === selectedCall.id) || selectedCall
    : null;

  return (
    <div className="am-page">
      <div className="am-page-header">
        <div>
          <div className="am-heading-line">
            <h1>AI Monitoring &amp; Reports</h1>
            <span className="am-owner">OWNER ADMIN</span>
          </div>
          <p>Samvix AI · Real Estate Developer Workspace</p>
        </div>
        <div className="am-search">
          <span>⌕</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search calls, agents, reports..." />
        </div>
      </div>

      <section className="am-kpi-grid">
        <div className="am-kpi mint">
          <div className="am-kpi-top"><span className="am-kpi-icon">✓</span><span className="am-kpi-trend">+4.2% vs last mo</span></div>
          <div className="am-kpi-label">AI RESOLUTION RATE</div>
          <div className="am-kpi-value">86.4%</div>
        </div>
        <div className="am-kpi blue">
          <div className="am-kpi-top"><span className="am-kpi-icon">☎</span><span className="am-kpi-trend">+18.5%</span></div>
          <div className="am-kpi-label">TOTAL AI CALLS MONITORED</div>
          <div className="am-kpi-value">4,280</div>
        </div>
        <div className="am-kpi coral">
          <div className="am-kpi-top"><span className="am-kpi-icon">♙</span><span className="am-kpi-trend">-1.8% improved</span></div>
          <div className="am-kpi-label">HUMAN HANDOFF RATE</div>
          <div className="am-kpi-value">9.2%</div>
        </div>
        <div className="am-kpi amber">
          <div className="am-kpi-top"><span className="am-kpi-icon">▣</span><span className="am-kpi-trend">+14.7%</span></div>
          <div className="am-kpi-label">QUALIFIED VISITS GENERATED</div>
          <div className="am-kpi-value">314</div>
        </div>
      </section>

      <section className="am-analytics-grid">
        <div className="am-card am-velocity-card">
          <div className="am-card-heading">
            <div>
              <h2>AI Performance Velocity</h2>
              <p>December 2026 AI monitoring &amp; qualification velocity</p>
            </div>
            <select value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option>Monthly</option><option>Weekly</option><option>Daily</option>
            </select>
          </div>
          <div className="am-inline-stats">
            <div><span>CALLS AUDITED</span><strong>4,280</strong></div>
            <div><span>AVG LATENCY</span><strong>1.4s</strong></div>
            <div><span>SCRIPT ADHERENCE</span><strong>94.8%</strong></div>
            <div><span>QA FLAGS</span><strong>42</strong></div>
          </div>
          <div className="am-chart-legend">
            <span><i className="blue-dot" />Calls Processed</span>
            <span><i className="mint-dot" />Qualified Leads</span>
            <span><i className="coral-dot" />Human Handoffs</span>
          </div>
          <div className="am-line-chart">
            <div className="am-y-labels"><span>876</span><span>657</span><span>438</span><span>219</span><span>0</span></div>
            <svg viewBox="0 0 700 205" preserveAspectRatio="none" role="img" aria-label="AI performance line chart">
              {[20, 61, 102, 143, 184].map((y) => <line key={y} x1="0" y1={y} x2="700" y2={y} className="am-grid-line" />)}
              <polyline points="0,147 175,105 350,80 525,49 700,23" className="am-line calls" />
              <polyline points="0,170 175,145 350,118 525,98 700,75" className="am-line qualified" />
              <polyline points="0,187 175,174 350,165 525,153 700,143" className="am-line handoff" />
            </svg>
            <div className="am-x-labels"><span>Wk 1</span><span>Wk 2</span><span>Wk 3</span><span>Wk 4</span></div>
          </div>
        </div>

        <div className="am-right-analytics">
          <div className="am-mini-stat-grid">
            <div className="am-card am-mini-stat"><span>Avg Response Time</span><strong>1.4s</strong><small className="mint-text">↓ -0.3s faster</small></div>
            <div className="am-card am-mini-stat"><span>Script Adherence</span><strong>94.8%</strong><small className="blue-text">↑ +1.6% QA</small></div>
          </div>
          <div className="am-card am-sentiment-card">
            <h2>Call Sentiment Breakdown</h2>
            <p>Real-time NLP classification across monitored calls.</p>
            <div className="am-donuts">
              <Donut value={68} color="#00C292" label="Positive" />
              <Donut value={23} color="#64748B" label="Neutral" />
              <Donut value={9} color="#F43F5E" label="Negative" />
            </div>
          </div>
        </div>
      </section>

      <section className="am-workspace">
        <div className="am-tabs">
          {[
            ["Live Monitoring & QA", "8"],
            ["Executive Reports", "4"],
            ["Agent & Script Benchmark", "4"],
            ["Alerts & Compliance", `${alerts.filter((a) => a.status === "Open").length} Open`],
          ].map(([tab, count]) => (
            <button key={tab} className={activeTab === tab ? "active" : ""} onClick={() => setActiveTab(tab)}>
              {tab} <span>{count}</span>
            </button>
          ))}
        </div>

        {activeTab === "Live Monitoring & QA" && (
          <div className="am-card am-table-card">
            <div className="am-table-heading">
              <div><h2>Live Monitoring &amp; QA</h2><p>Review monitored AI calls, detected intent and quality flags.</p></div>
              <span className="am-count-badge">{visibleCalls.length} Calls</span>
            </div>
            <div className="am-table-scroll">
              <table className="am-table">
                <thead>
                  <tr>
                    <th onClick={() => changeSort("name")}>LEAD ↕</th>
                    <th>CAMPAIGN / AGENT</th>
                    <th>INTENT DETECTED</th>
                    <th onClick={() => changeSort("confidence")}>CONFIDENCE ↕</th>
                    <th>SENTIMENT</th>
                    <th>DURATION</th>
                    <th>OUTCOME</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleCalls.map((call) => (
                    <tr key={call.id}>
                      <td>
                        <div className="am-lead-name">{call.name} {call.flagged && <span className="am-qa-flag">QA Flag</span>}</div>
                        <small>{call.phone}</small>
                      </td>
                      <td>{call.campaign}</td>
                      <td>{call.intent}</td>
                      <td><strong className={`am-confidence ${call.confidence >= 87 ? "high" : call.confidence >= 80 ? "medium" : call.confidence >= 70 ? "low" : "critical"}`}>{call.confidence}%</strong></td>
                      <td><Pill type={call.sentiment.toLowerCase()}>{call.sentiment}</Pill></td>
                      <td className="am-number">{call.duration}</td>
                      <td><Pill type={call.outcome === "Human Handoff" ? "negative" : call.outcome === "Brochure Sent" || call.outcome === "Callback Scheduled" ? "warning" : "positive"}>{call.outcome}</Pill></td>
                      <td>
                        <div className="am-actions">
                          <button className="am-btn primary small" onClick={() => { setSelectedCall(call); setQaNote(""); }}>Inspect</button>
                          <button className="am-btn outline small" onClick={() => toggleFlag(call.id)}>{call.flagged ? "Unflag" : "Flag QA"}</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleCalls.length === 0 && <tr><td colSpan="8" className="am-empty">No matching calls found.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "Executive Reports" && (
          <div className="am-report-grid">
            {reports.map((report) => (
              <div className="am-card am-report-card" key={report.title}>
                <div className="am-report-top"><h3>{report.title}</h3><span className="am-format">{report.format}</span></div>
                <p>{report.schedule} · Scope: {report.scope}</p>
                <div className="am-generated">Last Generated: <strong>{report.date}</strong></div>
                <div className="am-report-actions">
                  <button className="am-btn primary" onClick={() => setReportPreview(report)}>◉ Generate Preview</button>
                  <button className="am-btn outline" onClick={() => downloadReport(report)}>↓ Download CSV</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "Agent & Script Benchmark" && (
          <div className="am-benchmark-grid">
            <div className="am-card am-agent-list">
              <div className="am-section-title"><h2>Agent Performance</h2><span>4 Agents</span></div>
              {agents.map((agent) => (
                <div className="am-agent-row" key={agent.name}>
                  <div className="am-agent-main">
                    <i style={{ background: agent.color }} />
                    <div><strong>{agent.name} — {agent.role}</strong><small>{agent.language} · {agent.calls}</small></div>
                  </div>
                  <div className="am-agent-metrics">
                    <div><span>Pickup</span><strong className="blue-text">{agent.pickup}%</strong></div>
                    <div><span>Qual %</span><strong className="mint-text">{agent.qualification}%</strong></div>
                    <div><span>AHT</span><strong>{agent.aht}</strong></div>
                  </div>
                </div>
              ))}
            </div>
            <div className="am-card am-benchmark-chart">
              <h2>Pickup vs Qualification %</h2>
              <p>Agent-wise performance comparison.</p>
              <div className="am-bar-legend"><span><i className="blue-dot" />Pickup %</span><span><i className="mint-dot" />Qual %</span></div>
              <div className="am-bar-chart">
                {[100, 75, 50, 25, 0].map((v) => <div className="am-bar-gridline" key={v}><span>{v}%</span></div>)}
                <div className="am-bars">
                  {agents.map((agent) => (
                    <div className="am-bar-group" key={agent.name}>
                      <div className="am-bars-pair">
                        <div className="am-bar blue-bar" style={{ height: `${agent.pickup}%` }} title={`Pickup ${agent.pickup}%`} />
                        <div className="am-bar mint-bar" style={{ height: `${agent.qualification}%` }} title={`Qualification ${agent.qualification}%`} />
                      </div>
                      <span>{agent.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "Alerts & Compliance" && (
          <div className="am-alert-list">
            {alerts.map((alert) => (
              <div className="am-card am-alert-card" key={alert.id}>
                <div className="am-alert-content">
                  <div className="am-alert-title">
                    <h3>{alert.title}</h3>
                    <Pill type={alert.severity.toLowerCase()}>{alert.severity}</Pill>
                    <Pill type={alert.status === "Resolved" ? "positive" : alert.status === "Acknowledged" ? "neutral" : "warning"}>{alert.status}</Pill>
                  </div>
                  <p>{alert.description}</p>
                  <small>Ref: {alert.ref}</small>
                </div>
                <div className="am-alert-actions">
                  {alert.status === "Open" && <button className="am-btn outline" onClick={() => acknowledgeAlert(alert.id)}>Acknowledge</button>}
                  {alert.status !== "Resolved" && <button className="am-btn resolve" onClick={() => resolveAlert(alert.id)}>Resolve</button>}
                  {alert.status === "Resolved" && <span className="am-closed">Closed</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {currentCall && (
        <div className="am-drawer-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) closeDrawer(); }}>
          <aside className="am-drawer">
            <div className="am-drawer-header">
              <button className="am-close" onClick={closeDrawer}>×</button>
              <div className="am-drawer-title">
                <h2>{currentCall.name}</h2>
                <Pill type="positive">{currentCall.sentiment}</Pill>
              </div>
              <p>{currentCall.campaign} · {currentCall.duration} · Conf {currentCall.confidence}%</p>
            </div>
            <div className="am-drawer-body">
              <div className="am-audio-box">
                <div className="am-audio-top">
                  <button className="am-play" onClick={() => setPlaying((old) => !old)}>{playing ? "Ⅱ" : "▶"}</button>
                  <div className="am-audio-title"><strong>AI Audio Preview</strong><span>Call recording preview</span></div>
                </div>
                <Waveform playing={playing} />
                <div className="am-audio-time"><span>{playing ? "00:18" : "00:00"}</span><span>{currentCall.duration}</span></div>
                <div className="am-demo-note">Demo waveform control · No actual call recording connected</div>
              </div>

              <div className="am-entity-chips"><span>3 BHK</span><span>East-Facing</span><span>Loan Approved</span></div>

              <div className="am-summary-box">
                <h3>AI Summary &amp; QA Outcome</h3>
                <p>Buyer confirmed pre-approved HDFC loan and booked Saturday 10:30 AM visit for Skyline Tower B.</p>
              </div>

              <div className="am-transcript">
                <h3>BILINGUAL TRANSCRIPT EXCERPT</h3>
                <div className="am-chat-bubble ai">
                  <small>00:02 · AI - RIYA</small>
                  <p>Namaste Aarav ji! Main Samvix AI se Riya bol rahi hoon Skyline Residency Tower B ke baare mein.</p>
                </div>
                <div className="am-chat-bubble buyer">
                  <small>00:12 · BUYER</small>
                  <p>Haan ji, East-facing 3BHK available hai kya 10th floor ke upar?</p>
                </div>
                <div className="am-chat-bubble ai">
                  <small>00:24 · AI - RIYA</small>
                  <p>Ji bilkul! Floor 10–12 par units available hain. Saturday 10:30 AM ka site visit book kar doon?</p>
                </div>
                <div className="am-chat-bubble buyer">
                  <small>00:38 · BUYER</small>
                  <p>Yes please, Saturday morning confirm kar dijiye.</p>
                </div>
              </div>

              <div className="am-qa-note">
                <label htmlFor="am-qa-note">QA REVIEWER NOTE</label>
                <textarea id="am-qa-note" value={qaNote} onChange={(e) => setQaNote(e.target.value)} placeholder="Add accuracy feedback or prompt tweak note..." />
              </div>
              <div className="am-drawer-actions">
                <button className="am-btn primary" onClick={() => notify(qaNote.trim() ? "QA note saved successfully." : "Please enter a QA note first.", qaNote.trim() ? "success" : "error")}>Save QA Note</button>
                <button className="am-btn handoff" onClick={() => { notify("Human handoff alert triggered.", "handoff"); closeDrawer(); }}>Human Handoff</button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {reportPreview && (
        <div className="am-modal-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setReportPreview(null); }}>
          <div className="am-preview-modal">
            <button className="am-close dark" onClick={() => setReportPreview(null)}>×</button>
            <span className="am-preview-label">REPORT PREVIEW</span>
            <h2>{reportPreview.title}</h2>
            <p>{reportPreview.schedule}</p>
            <div className="am-preview-stats">
              <div><span>Calls Audited</span><strong>4,280</strong></div>
              <div><span>AI Resolution</span><strong>86.4%</strong></div>
              <div><span>Qualified Visits</span><strong>314</strong></div>
              <div><span>QA Flags</span><strong>42</strong></div>
            </div>
            <button className="am-btn primary full" onClick={() => downloadReport(reportPreview)}>↓ Download Demo CSV</button>
          </div>
        </div>
      )}

      <Toast message={toast.message} type={toast.type} />
    </div>
  );
}
