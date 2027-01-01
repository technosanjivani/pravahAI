
import React, { useEffect, useMemo, useState } from "react";
import "./SimBasedCallingPage.css";

const initialLogs = [
  { id: 1, initials: "PN", executive: "Priya Nair", lead: "Aarav Sharma", phone: "+91 98260 44120", time: "12:18 PM", sim: "SIM 1 · Jio", direction: "Outbound", duration: "03:42", sync: "Synced", disposition: "Interested", project: "Skyline Residency · 3BHK", note: "Buyer has pre-approved HDFC loan. Wants East-facing unit B-1202 visit this Saturday." },
  { id: 2, initials: "RK", executive: "Rohan Kulkarni", lead: "Meera Deshmukh", phone: "+91 98920 55284", time: "12:04 PM", sim: "SIM 2 · Airtel", direction: "Outbound", duration: "02:15", sync: "Synced", disposition: "Follow-up", project: "Emerald Heights · 2BHK", note: "Requested a follow-up call." },
  { id: 3, initials: "NV", executive: "Neha Verma", lead: "Siddharth Jain", phone: "+91 94210 77812", time: "11:52 AM", sim: "SIM 1 · Jio", direction: "Incoming", duration: "04:10", sync: "Synced", disposition: "Interested", project: "Horizon Business Park" },
  { id: 4, initials: "VS", executive: "Vikram Singh", lead: "Ananya Gupta", phone: "+91 97520 66341", time: "11:40 AM", sim: "SIM 2 · Airtel", direction: "Outbound", duration: "00:00", sync: "Pending", disposition: "Not Reachable", project: "Skyline Residency" },
  { id: 5, initials: "PN", executive: "Priya Nair", lead: "Rajesh Tiwari", phone: "+91 98260 44093", time: "11:21 AM", sim: "SIM 1 · Jio", direction: "Outbound", duration: "02:58", sync: "Synced", disposition: "Interested", project: "Emerald Heights" },
  { id: 6, initials: "RK", executive: "Rohan Kulkarni", lead: "Kavita Menon", phone: "+91 98260 44419", time: "10:55 AM", sim: "SIM 1 · Jio", direction: "Incoming", duration: "01:46", sync: "Synced", disposition: "Follow-up", project: "Skyline Residency" },
  { id: 7, initials: "AR", executive: "Anjali Rao", lead: "Devendra Patidar", phone: "+91 98260 44412", time: "10:32 AM", sim: "SIM 2 · Vi", direction: "Missed", duration: "00:00", sync: "Pending", disposition: "Not Reachable", project: "Horizon Park" },
  { id: 8, initials: "NV", executive: "Neha Verma", lead: "Pooja Agarwal", phone: "+91 97520 55198", time: "10:14 AM", sim: "SIM 1 · Jio", direction: "Outbound", duration: "01:52", sync: "Synced", disposition: "Follow-up", project: "Emerald Heights" },
  { id: 9, initials: "HS", executive: "Harsh Soni", lead: "Manish Maheshwari", phone: "+91 98260 44890", time: "09:56 AM", sim: "SIM 1 · Jio", direction: "Outbound", duration: "03:08", sync: "Synced", disposition: "Interested", project: "Skyline Residency" },
  { id: 10, initials: "VS", executive: "Vikram Singh", lead: "Pranav Kulkarni", phone: "+91 98260 44432", time: "09:38 AM", sim: "SIM 2 · Airtel", direction: "Outbound", duration: "00:54", sync: "Synced", disposition: "Not Interested", project: "Horizon Park" }
];

const devices = [
  { name: "Priya Nair", model: "Samsung Galaxy A55", status: "Online", sim: "SIM 1 · Jio", signal: 84, calls: 48, usage: "128 / 120 min", last: "12:20 PM" },
  { name: "Rohan Kulkarni", model: "OnePlus Nord CE4", status: "Online", sim: "SIM 2 · Airtel", signal: 71, calls: 42, usage: "104 / 120 min", last: "12:19 PM" },
  { name: "Neha Verma", model: "iPhone 15 (eSIM)", status: "Online", sim: "SIM 1 · Jio", signal: 68, calls: 39, usage: "96 / 100 min", last: "12:18 PM" },
  { name: "Vikram Singh", model: "Redmi Note 13 Pro", status: "Syncing", sim: "SIM 2 · Airtel", signal: 46, calls: 34, usage: "78 / 100 min", last: "12:11 PM" },
  { name: "Anjali Rao", model: "Vivo V30", status: "Online", sim: "SIM 2 · Vi", signal: 79, calls: 31, usage: "72 / 100 min", last: "12:20 PM" },
  { name: "Harsh Soni", model: "Motorola Edge 50", status: "Online", sim: "SIM 1 · Jio", signal: 90, calls: 44, usage: "112 / 120 min", last: "12:19 PM" },
  { name: "Manish Patidar", model: "Realme Narzo 70", status: "Offline", sim: "SIM 2 · Airtel", signal: 11, calls: 18, usage: "42 / 100 min", last: "10:48 AM" },
  { name: "Pooja Agarwal", model: "Samsung Galaxy M35", status: "Online", sim: "SIM 1 · Jio", signal: 88, calls: 52, usage: "118 / 140 min", last: "12:20 PM" }
];

const queueLeads = [
  { name: "Harish Choudhary", phone: "+91 99260 44112", city: "Indore", project: "Horizon Business Park · Suite 301", source: "Walk-in", executive: "Priya Nair", priority: "Hot" },
  { name: "Nidhi Saxena", phone: "+91 97520 44920", city: "Bhopal", project: "Skyline Residency · 3BHK", source: "Meta Ads", executive: "Rohan Kulkarni", priority: "Hot" },
  { name: "Gaurav Bansal", phone: "+91 98920 44944", city: "Indore", project: "Emerald Heights · 2BHK", source: "99acres", executive: "Vikram Singh", priority: "Warm" },
  { name: "Tanya Kapoor", phone: "+91 98260 44092", city: "Indore", project: "Emerald Heights · 3BHK", source: "Channel Partner", executive: "Priya Nair", priority: "Hot" },
  { name: "Amitabh Joshi", phone: "+91 94210 44201", city: "Indore", project: "Horizon Park · Suite 304", source: "Google Ads", executive: "Neha Verma", priority: "Warm" },
  { name: "Sneha Kulkarni", phone: "+91 99260 44410", city: "Pune", project: "Skyline Residency · 3BHK", source: "MagicBricks", executive: "Rohan Kulkarni", priority: "Hot" }
];

const complianceOptions = [
  ["Auto Call Recording Upload", "Automatically upload encrypted call audio from executive SIM devices to Samvix AI cloud storage."],
  ["SIM-to-CRM Real-time Sync", "Push call duration, direction, and caller ID to Lead Activity Timelines immediately after hang-up."],
  ["Number Masking in Logs & Queue", "Mask middle digits of buyer phone numbers across Call Logs and Click-to-Call Queue views."],
  ["Working Hours Guardrail", "Warn or block outbound SIM auto-dialing outside permitted calling hours (TRAI compliance)."],
  ["Daily Call Cap Alerts", "Notify Owner/Admin when any SIM slot reaches 90% of its configured daily talk-time limit."]
];

const tabs = [
  "Live Call Logs & Recordings",
  "SIM Devices & Slot Health",
  "Click-to-Call Queue & Dialer",
  "Recording, Masking & Compliance"
];

function Pill({ children, type = "" }) {
  const fallbackType = String(children).toLowerCase().replaceAll(" ", "-");

  return (
    <span className={`sbc-pill ${type || fallbackType}`}>
      {children}
    </span>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      className={`sbc-toggle ${checked ? "on" : ""}`}
      onClick={onChange}
      role="switch"
      aria-checked={checked}
      aria-label={label}
    >
      <span />
    </button>
  );
}

function maskedNumber(phone, masking) {
  if (!masking) return phone;

  const digits = phone.replace(/\D/g, "");

  if (digits.length !== 12) return phone;

  return `+91 ${digits.slice(2, 5)} ••• ${digits.slice(-3)}`;
}

function initialsColor(initials) {
  const colors = {
    PN: "amber",
    RK: "orange",
    NV: "coral",
    VS: "mint",
    AR: "blue",
    HS: "coral"
  };

  return colors[initials] || "blue";
}

function formatDuration(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60)
    .toString()
    .padStart(2, "0");

  const secs = (totalSeconds % 60)
    .toString()
    .padStart(2, "0");

  return `${mins}:${secs}`;
}

export default function SimBasedCallingPage({ searchQuery = "" }) {
  const [activeTab, setActiveTab] = useState(0);
  const [logs, setLogs] = useState(initialLogs);

  const [directionFilter, setDirectionFilter] = useState("All");
  const [dispositionFilter, setDispositionFilter] = useState("All");
  const [executiveFilter, setExecutiveFilter] = useState("All Executives");

  const [drawerLog, setDrawerLog] = useState(null);
  const [callLead, setCallLead] = useState(null);
  const [callSeconds, setCallSeconds] = useState(3);

  const [muted, setMuted] = useState(false);
  const [held, setHeld] = useState(false);

  const [dispositionOpen, setDispositionOpen] = useState(false);
  const [disposition, setDisposition] = useState("Interested");
  const [callNotes, setCallNotes] = useState("");
  const [drawerNotes, setDrawerNotes] = useState("");

  const [toast, setToast] = useState("");
  const [masking, setMasking] = useState(true);

  const [compliance, setCompliance] = useState([
    true,
    true,
    true,
    true,
    true
  ]);

  const [workingHours, setWorkingHours] = useState(
    "09:00 AM – 08:00 PM IST"
  );

  const [dailyCap, setDailyCap] = useState("120");
  const [pausedDevices, setPausedDevices] = useState([]);

  // Live call timer
  useEffect(() => {
    if (!callLead || held || dispositionOpen) return;

    const timer = setInterval(() => {
      setCallSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [callLead, held, dispositionOpen]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast("");
    }, 2600);

    return () => clearTimeout(timer);
  }, [toast]);

  // Filter call logs using the global App search
  const filteredLogs = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return logs.filter((log) => {
      const matchesDirection =
        directionFilter === "All" ||
        log.direction === directionFilter;

      const matchesDisposition =
        dispositionFilter === "All" ||
        log.disposition === dispositionFilter;

      const matchesExecutive =
        executiveFilter === "All Executives" ||
        log.executive === executiveFilter;

      const searchText = [
        log.lead,
        log.executive,
        log.phone,
        log.project,
        log.sim,
        log.direction,
        log.disposition
      ]
        .join(" ")
        .toLowerCase();

      return (
        matchesDirection &&
        matchesDisposition &&
        matchesExecutive &&
        searchText.includes(query)
      );
    });
  }, [
    logs,
    directionFilter,
    dispositionFilter,
    executiveFilter,
    searchQuery
  ]);

  const openCall = (lead, sim = "SIM 1 · Jio") => {
    setCallLead({ ...lead, sim });
    setCallSeconds(3);
    setMuted(false);
    setHeld(false);
    setDispositionOpen(false);
  };

  const endCall = () => {
    setDispositionOpen(true);
  };

  const saveDisposition = () => {
    if (!callLead) return;

    const newLog = {
      id: Date.now(),
      initials: "NS",
      executive: callLead.executive || "Priya Nair",
      lead: callLead.name || "New Lead",
      phone: callLead.phone || "+91 97520 44920",
      time: new Date().toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit"
      }),
      sim: callLead.sim || "SIM 1 · Jio",
      direction: "Outbound",
      duration: formatDuration(callSeconds),
      sync: "Synced",
      disposition,
      project: callLead.project || "Skyline Residency · 3BHK",
      note: callNotes
    };

    setLogs((oldLogs) => [newLog, ...oldLogs]);
    setActiveTab(0);
    setCallLead(null);
    setDispositionOpen(false);
    setDrawerLog(null);
    setCallNotes("");
    setToast("Call disposition saved and added to Call Logs.");
  };

  const exportCSV = () => {
    const headers = [
      "Executive",
      "Lead",
      "Phone",
      "SIM",
      "Direction",
      "Duration",
      "Sync",
      "Disposition"
    ];

    const rows = filteredLogs.map((log) => [
      log.executive,
      log.lead,
      log.phone,
      log.sim,
      log.direction,
      log.duration,
      log.sync,
      log.disposition
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value).replaceAll('"', '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "samvix-sim-call-logs.csv";

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    URL.revokeObjectURL(url);
  };

  const showDetails = (log) => {
    setDrawerLog(log);
    setDrawerNotes(log.note || "");
  };

  const toggleCompliance = (index) => {
    const nextValue = !compliance[index];

    setCompliance((oldValues) =>
      oldValues.map((value, i) =>
        i === index ? nextValue : value
      )
    );

    if (index === 2) {
      setMasking(nextValue);

      setToast(
        nextValue
          ? "Number masking enabled across logs, queue and details."
          : "Number masking disabled. Full phone numbers are now visible."
      );
    }
  };

  const togglePause = (name) => {
    const isPaused = pausedDevices.includes(name);

    setPausedDevices((oldDevices) =>
      isPaused
        ? oldDevices.filter((deviceName) => deviceName !== name)
        : [...oldDevices, name]
    );

    setToast(
      isPaused
        ? "Auto-dial resumed."
        : "Auto-dial paused."
    );
  };

  return (
    <div className="sbc-page">

      {/* KPI CARDS */}
      <section className="sbc-kpi-grid">
        <div className="sbc-kpi mint">
          <div className="sbc-kpi-top">
            <span className="sbc-kpi-icon">☎</span>
            <span className="sbc-kpi-trend">+14.2% live</span>
          </div>
          <span className="sbc-kpi-label">TOTAL SIM CALLS (TODAY)</span>
          <strong>310</strong>
        </div>

        <div className="sbc-kpi blue">
          <div className="sbc-kpi-top">
            <span className="sbc-kpi-icon">✓</span>
            <span className="sbc-kpi-trend">268 Connected</span>
          </div>
          <span className="sbc-kpi-label">CONNECTED & PICKUP RATE</span>
          <strong>77.8%</strong>
        </div>

        <div className="sbc-kpi coral">
          <div className="sbc-kpi-top">
            <span className="sbc-kpi-icon">▣</span>
            <span className="sbc-kpi-trend">Gateways Online</span>
          </div>
          <span className="sbc-kpi-label">ACTIVE SIM DEVICES</span>
          <strong>6 / 8</strong>
        </div>

        <div className="sbc-kpi amber">
          <div className="sbc-kpi-top">
            <span className="sbc-kpi-icon">◷</span>
            <span className="sbc-kpi-trend">80% Synced</span>
          </div>
          <span className="sbc-kpi-label">AVG TALK DURATION</span>
          <strong className="tabular">02:36</strong>
        </div>
      </section>

      {/* ANALYTICS */}
      <section className="sbc-analytics-grid">
        <div className="sbc-card sbc-volume-card">
          <div className="sbc-card-heading">
            <div>
              <h2>SIM Call Volume & Connectivity Velocity</h2>
              <p>Hourly SIM-based calling telemetry (9 AM – 8 PM IST)</p>
            </div>
            <span className="sbc-date-select">▦ Today⌄</span>
          </div>

          <div className="sbc-inline-stats">
            <div>
              <span>TOTAL DIALED</span>
              <strong>342</strong>
            </div>
            <div>
              <span>CONNECTED</span>
              <strong className="mint-text">268</strong>
            </div>
            <div>
              <span>MISSED / REJECTED</span>
              <strong className="coral-text">74</strong>
            </div>
            <div>
              <span>AVG TALK TIME</span>
              <strong>02:38</strong>
            </div>
          </div>

          <div className="sbc-chart-legend">
            <span><i className="blue-dot" /> Dialed</span>
            <span><i className="mint-dot" /> Connected</span>
            <span><i className="coral-dot" /> Missed / Rejected</span>
          </div>

          <div className="sbc-line-chart">
            <div className="sbc-y-labels">
              <span>85</span>
              <span>64</span>
              <span>43</span>
              <span>21</span>
              <span>0</span>
            </div>

            <svg
              viewBox="0 0 640 190"
              preserveAspectRatio="none"
              role="img"
              aria-label="Hourly SIM call volume line chart"
            >
              {[10, 52, 94, 136, 178].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="640"
                  y2={y}
                  className="sbc-grid-line"
                />
              ))}

              <polyline
                points="0,135 64,105 128,115 192,64 256,78 320,35 384,56 448,22 512,48 576,18 640,38"
                className="sbc-line blue-line"
              />

              <polyline
                points="0,158 64,139 128,145 192,105 256,117 320,81 384,93 448,65 512,84 576,53 640,69"
                className="sbc-line mint-line"
              />

              <polyline
                points="0,174 64,166 128,171 192,147 256,156 320,132 384,145 448,118 512,139 576,111 640,126"
                className="sbc-line coral-line"
              />
            </svg>
          </div>

          <div className="sbc-x-labels">
            <span>9 AM</span>
            <span>11 AM</span>
            <span>1 PM</span>
            <span>3 PM</span>
            <span>5 PM</span>
            <span>7 PM</span>
          </div>
        </div>

        <div className="sbc-analytics-side">
          <div className="sbc-mini-kpis">
            <div className="sbc-card sbc-mini-card">
              <span>Outbound Talk Time</span>
              <strong>12h 30m</strong>
              <small className="blue-text">↑ +11.4%</small>
              <div className="sbc-spark blue-spark">▁▃▂▅▄▆▅█▆</div>
            </div>

            <div className="sbc-card sbc-mini-card">
              <span>Auto-Synced Logs</span>
              <strong>80%</strong>
              <small className="mint-text">8/10 recent</small>
              <div className="sbc-spark mint-spark">▂▄▃▆▅▇▆█▇</div>
            </div>
          </div>

          <div className="sbc-card sbc-disposition-card">
            <h2>Call Disposition Breakdown</h2>
            <p>Live outcomes logged from connected SIM calls.</p>

            <div className="sbc-donuts">
              <div>
                <div className="sbc-donut interested">
                  <strong>40%</strong>
                </div>
                <span>Interested</span>
              </div>

              <div>
                <div className="sbc-donut followup">
                  <strong>30%</strong>
                </div>
                <span>Follow-up</span>
              </div>

              <div>
                <div className="sbc-donut unreachable">
                  <strong>20%</strong>
                </div>
                <span>Not Reach.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MAIN WORKSPACE */}
      <section className="sbc-workspace sbc-card">
        <div className="sbc-tabs">
          {tabs.map((tab, index) => (
            <button
              key={tab}
              className={activeTab === index ? "active" : ""}
              onClick={() => setActiveTab(index)}
            >
              {tab}
              {index === 0
                ? ` (${logs.length})`
                : index === 1
                  ? " (8)"
                  : index === 2
                    ? " (6)"
                    : ""}
            </button>
          ))}
        </div>

        {/* TAB 1: CALL LOGS */}
        {activeTab === 0 && (
          <div className="sbc-tab-content">
            <div className="sbc-filter-row">
              <div className="sbc-filters">
                <select
                  value={directionFilter}
                  onChange={(e) => setDirectionFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Outbound</option>
                  <option>Incoming</option>
                  <option>Missed</option>
                </select>

                <select
                  value={dispositionFilter}
                  onChange={(e) => setDispositionFilter(e.target.value)}
                >
                  <option>All</option>
                  <option>Interested</option>
                  <option>Follow-up</option>
                  <option>Not Reachable</option>
                  <option>Not Interested</option>
                </select>

                <select
                  value={executiveFilter}
                  onChange={(e) => setExecutiveFilter(e.target.value)}
                >
                  <option>All Executives</option>
                  {[
                    "Priya Nair",
                    "Rohan Kulkarni",
                    "Neha Verma",
                    "Vikram Singh",
                    "Anjali Rao",
                    "Harsh Soni"
                  ].map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </div>

              <button
                className="sbc-btn secondary"
                onClick={exportCSV}
              >
                ⇩ Export CSV
              </button>
            </div>

            <div className="sbc-table-wrap">
              <table className="sbc-table">
                <thead>
                  <tr>
                    <th>EXECUTIVE</th>
                    <th>LEAD & NUMBER</th>
                    <th>SIM SLOT</th>
                    <th>DIRECTION</th>
                    <th>DURATION</th>
                    <th>SYNC</th>
                    <th>DISPOSITION</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredLogs.map((log) => (
                    <tr key={log.id}>
                      <td>
                        <div className="sbc-person">
                          <span className={`sbc-avatar ${initialsColor(log.initials)}`}>
                            {log.initials}
                          </span>
                          <strong>{log.executive}</strong>
                        </div>
                      </td>

                      <td>
                        <strong>{log.lead}</strong>
                        <small className="sbc-subtext tabular">
                          {maskedNumber(log.phone, masking)} · {log.time}
                        </small>
                      </td>

                      <td>
                        <Pill
                          type={
                            log.sim.includes("Jio")
                              ? "sim-jio"
                              : log.sim.includes("Vi")
                                ? "sim-vi"
                                : "sim-airtel"
                          }
                        >
                          {log.sim}
                        </Pill>
                      </td>

                      <td>
                        <Pill type={log.direction.toLowerCase()}>
                          {log.direction}
                        </Pill>
                      </td>

                      <td className="tabular">{log.duration}</td>

                      <td>
                        <Pill type={log.sync.toLowerCase()}>
                          {log.sync}
                        </Pill>
                      </td>

                      <td>
                        <Pill type={log.disposition.toLowerCase().replaceAll(" ", "-")}>
                          {log.disposition}
                        </Pill>
                      </td>

                      <td>
                        <div className="sbc-row-actions">
                          {log.duration !== "00:00" && (
                            <button
                              className="sbc-play"
                              title="View recording details"
                              onClick={() => showDetails(log)}
                            >
                              ▶
                            </button>
                          )}

                          <button
                            className="sbc-btn tiny secondary"
                            onClick={() => showDetails(log)}
                          >
                            Details
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredLogs.length === 0 && (
                    <tr>
                      <td colSpan="8" className="sbc-empty">
                        No call logs match these filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: SIM DEVICES */}
        {activeTab === 1 && (
          <div className="sbc-tab-content">
            <div className="sbc-section-heading">
              <div>
                <h2>SIM Devices & Slot Health</h2>
                <p>
                  Executive device status, SIM connectivity and daily talk-time usage.
                </p>
              </div>
              <span className="sbc-count-tag">8 Devices</span>
            </div>

            <div className="sbc-device-grid">
              {devices.map((device) => (
                <div className="sbc-device-card" key={device.name}>
                  <div className="sbc-device-top">
                    <div>
                      <h3>{device.name}</h3>
                      <p>{device.model}</p>
                    </div>

                    <Pill type={device.status.toLowerCase()}>
                      {device.status}
                    </Pill>
                  </div>

                  <div className="sbc-device-meta">
                    <Pill
                      type={
                        device.sim.includes("Jio")
                          ? "sim-jio"
                          : device.sim.includes("Vi")
                            ? "sim-vi"
                            : "sim-airtel"
                      }
                    >
                      {device.sim}
                    </Pill>

                    <span className="sbc-signal">
                      ▂▄▆█ <b>{device.signal}%</b>
                    </span>
                  </div>

                  <div className="sbc-device-stats">
                    <span>Calls: <b>{device.calls}</b></span>
                    <span>{device.usage}</span>
                  </div>

                  <div className="sbc-progress">
                    <span
                      style={{
                        width: `${Math.min(100, device.signal)}%`
                      }}
                    />
                  </div>

                  <p className="sbc-last-sync">
                    Last sync: {device.last}
                  </p>

                  <div className="sbc-device-actions">
                    <button
                      className="sbc-btn secondary"
                      onClick={() => togglePause(device.name)}
                    >
                      {pausedDevices.includes(device.name)
                        ? "▶ Resume Auto-Dial"
                        : "Ⅱ Pause Auto-Dial"}
                    </button>

                    <button
                      className="sbc-btn primary"
                      onClick={() =>
                        setToast(`${device.name} SIM sync requested.`)
                      }
                    >
                      ⟳ Sync
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 3: CLICK TO CALL */}
        {activeTab === 2 && (
          <div className="sbc-tab-content">
            <div className="sbc-section-heading">
              <div>
                <h2>Click-to-Call Queue & Dialer</h2>
                <p>Choose an executive SIM slot to start a demo call.</p>
              </div>
              <span className="sbc-count-tag">6 Leads in Queue</span>
            </div>

            <div className="sbc-table-wrap">
              <table className="sbc-table sbc-queue-table">
                <thead>
                  <tr>
                    <th>LEAD & PHONE</th>
                    <th>PROJECT / UNIT INTEREST</th>
                    <th>SOURCE</th>
                    <th>ASSIGNED EXEC</th>
                    <th>PRIORITY</th>
                    <th>ONE-CLICK SIM DIAL</th>
                  </tr>
                </thead>

                <tbody>
                  {queueLeads.map((lead) => (
                    <tr key={lead.name}>
                      <td>
                        <strong>{lead.name}</strong>
                        <small className="sbc-subtext tabular">
                          {maskedNumber(lead.phone, masking)} · {lead.city}
                        </small>
                      </td>

                      <td>{lead.project}</td>
                      <td>{lead.source}</td>
                      <td>{lead.executive}</td>

                      <td>
                        <Pill type={lead.priority.toLowerCase()}>
                          {lead.priority}
                        </Pill>
                      </td>

                      <td>
                        <div className="sbc-dial-actions">
                          <button
                            className="sbc-btn primary"
                            onClick={() => openCall(lead, "SIM 1 · Jio")}
                          >
                            ☎ SIM 1 (Jio)
                          </button>

                          <button
                            className="sbc-btn mint-button"
                            onClick={() => openCall(lead, "SIM 2 · Airtel")}
                          >
                            ☎ SIM 2 (Airtel)
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: COMPLIANCE */}
        {activeTab === 3 && (
          <div className="sbc-tab-content sbc-compliance-grid">
            <div className="sbc-compliance-list">
              {complianceOptions.map(([title, description], index) => (
                <div className="sbc-compliance-card" key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>

                  <Toggle
                    checked={compliance[index]}
                    onChange={() => toggleCompliance(index)}
                    label={title}
                  />
                </div>
              ))}
            </div>

            <div className="sbc-threshold-card">
              <h2>Threshold Settings</h2>

              <label>
                WORKING HOURS WINDOW
                <input
                  value={workingHours}
                  onChange={(e) => setWorkingHours(e.target.value)}
                />
              </label>

              <label>
                DEFAULT DAILY CAP (MINUTES / SIM)
                <input
                  className="tabular"
                  type="number"
                  min="1"
                  value={dailyCap}
                  onChange={(e) => setDailyCap(e.target.value)}
                />
              </label>

              <button
                className="sbc-btn primary full"
                onClick={() => setToast("Compliance threshold settings saved.")}
              >
                Save Settings
              </button>
            </div>
          </div>
        )}
      </section>

      {/* FOOTER */}
      <footer className="sbc-footer">
        Samvix AI UI Prototype · SIM-Based Calling Dashboard (Owner / Admin View) · Illustrative Indian real estate demo data
      </footer>

      {/* CALL DETAILS DRAWER */}
      {drawerLog && (
        <div
          className="sbc-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setDrawerLog(null);
            }
          }}
        >
          <aside className="sbc-drawer">
            <div className="sbc-drawer-header">
              <div>
                <h2>{drawerLog.lead}</h2>

                <Pill type={drawerLog.disposition.toLowerCase().replaceAll(" ", "-")}>
                  {drawerLog.disposition}
                </Pill>

                <p>
                  {maskedNumber(drawerLog.phone, masking)} · {drawerLog.sim} · {drawerLog.duration}
                </p>
              </div>

              <button
                className="sbc-close"
                onClick={() => setDrawerLog(null)}
              >
                ×
              </button>
            </div>

            <div className="sbc-drawer-body">
              <div className="sbc-audio-box">
                <button
                  className="sbc-audio-play"
                  onClick={() =>
                    setToast("Demo recording playback is not connected to an audio file.")
                  }
                >
                  ▶
                </button>

                <div className="sbc-waveform">
                  {Array.from({ length: 48 }, (_, i) => (
                    <i
                      key={i}
                      style={{
                        height: `${12 + ((i * 17) % 34)}px`
                      }}
                    />
                  ))}
                </div>

                <strong>Uploaded SIM Recording (Demo)</strong>
                <small>00:00 / {drawerLog.duration}</small>
              </div>

              <div className="sbc-metadata">
                <div>
                  <span>EXECUTIVE</span>
                  <strong>{drawerLog.executive}</strong>
                </div>

                <div>
                  <span>SYNC STATUS</span>
                  <Pill type={drawerLog.sync.toLowerCase()}>
                    {drawerLog.sync}
                  </Pill>
                </div>

                <div className="wide">
                  <span>LINKED PROJECT / LEAD</span>
                  <strong className="blue-text">
                    {drawerLog.project}
                  </strong>
                </div>
              </div>

              <label className="sbc-notes-label">
                CALL NOTES
                <textarea
                  value={drawerNotes}
                  onChange={(e) => setDrawerNotes(e.target.value)}
                />
              </label>

              <button
                className="sbc-btn primary full"
                onClick={() => {
                  setLogs((oldLogs) =>
                    oldLogs.map((log) =>
                      log.id === drawerLog.id
                        ? { ...log, note: drawerNotes }
                        : log
                    )
                  );

                  setDrawerLog({
                    ...drawerLog,
                    note: drawerNotes
                  });

                  setToast("Call notes saved.");
                }}
              >
                Save Notes
              </button>

              <div className="sbc-drawer-ctas">
                <button
                  className="sbc-btn mint-button"
                  onClick={() =>
                    setToast("WhatsApp action is a UI demo only.")
                  }
                >
                  ◉ WhatsApp
                </button>

                <button
                  className="sbc-btn primary"
                  onClick={() =>
                    setToast("Callback request created (demo).")
                  }
                >
                  ☎ Call Back
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* LIVE CALL MODAL */}
      {callLead && !dispositionOpen && (
        <div className="sbc-modal-overlay">
          <div className="sbc-live-modal">
            <div className="sbc-live-header">
              <span className="sbc-live-kicker">
                {callLead.sim} · LIVE CALL
              </span>

              <div className="sbc-live-avatar">NS</div>

              <h2>{callLead.name}</h2>

              <p>{maskedNumber(callLead.phone, masking)}</p>

              <small>{callLead.project}</small>

              <strong className="sbc-call-timer tabular">
                {formatDuration(callSeconds)}
              </strong>
            </div>

            <div className="sbc-live-actions">
              <button
                className={muted ? "selected" : ""}
                onClick={() => setMuted((value) => !value)}
              >
                🎙
                <span>{muted ? "Unmute" : "Mute"}</span>
              </button>

              <button
                className={held ? "selected" : ""}
                onClick={() => setHeld((value) => !value)}
              >
                Ⅱ
                <span>{held ? "Resume" : "Hold"}</span>
              </button>

              <button
                className="end-call"
                onClick={endCall}
              >
                ☎
                <span>End Call</span>
              </button>
            </div>

            <p className="sbc-demo-warning">
              SIM calling is shown as an interactive UI demonstration.
            </p>
          </div>
        </div>
      )}

      {/* CALL DISPOSITION MODAL */}
      {dispositionOpen && (
        <div className="sbc-modal-overlay">
          <div className="sbc-disposition-modal">
            <div className="sbc-disposition-header">
              <div>
                <h2>Log Call Disposition</h2>
                <p>
                  {callLead?.name} · {formatDuration(callSeconds)} via {callLead?.sim}
                </p>
              </div>

              <button
                className="sbc-close"
                onClick={() => {
                  setDispositionOpen(false);
                  setCallLead(null);
                }}
              >
                ×
              </button>
            </div>

            <div className="sbc-disposition-body">
              <label>
                DISPOSITION <b>*</b>

                <select
                  value={disposition}
                  onChange={(e) => setDisposition(e.target.value)}
                >
                  <option>Interested</option>
                  <option>Follow-up</option>
                  <option>Not Reachable</option>
                  <option>Not Interested</option>
                </select>
              </label>

              <label>
                CALL NOTES

                <textarea
                  value={callNotes}
                  onChange={(e) => setCallNotes(e.target.value)}
                  placeholder="e.g. Buyer interested in 3BHK Tower B, requested Saturday visit..."
                />
              </label>

              <button
                className="sbc-btn primary full"
                onClick={saveDisposition}
              >
                Save & Sync to Call Logs
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST */}
      {toast && (
        <div className="sbc-toast">
          ✓ {toast}
        </div>
      )}
    </div>
  );
}
