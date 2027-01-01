
import React, { useMemo, useState } from "react";
import "./AttendanceFieldPage.css";

const initialEmployees = [
  { id: "AJ", name: "Amit Joshi", role: "Pre-Sales & AI Lead", dept: "Pre-Sales", checkin: "09:05 AM", checkout: "—", site: "Head Office", gps: "Verified", distance: 6.8, hours: 8.4, status: "Present", color: "mint", battery: 92, ping: "10:35 AM", visits: 2, phone: "+91 98765 10001" },
  { id: "AT", name: "Anjali Tiwari", role: "Inventory Coordinator", dept: "CRM", checkin: "09:30 AM", checkout: "—", site: "Head Office", gps: "Verified", distance: 5.5, hours: 7.5, status: "Present", color: "blue", battery: 88, ping: "10:30 AM", visits: 1, phone: "+91 98765 10002" },
  { id: "DC", name: "Divya Chouhan", role: "Telecaller", dept: "Pre-Sales", checkin: "—", checkout: "—", site: "N/A", gps: "N/A", distance: 0, hours: 0, status: "On Leave", color: "sky", battery: 0, ping: "—", visits: 0, phone: "+91 98765 10003" },
  { id: "HS", name: "Harsh Soni", role: "Sales Executive", dept: "Closing/Sales", checkin: "09:12 AM", checkout: "—", site: "Horizon Park", gps: "Verified", distance: 26.4, hours: 7.8, status: "On Field", color: "coral", battery: 74, ping: "10:42 AM", visits: 3, phone: "+91 97555 33106" },
  { id: "KM", name: "Karan Malhotra", role: "Project Manager", dept: "Construction/Site", checkin: "08:50 AM", checkout: "—", site: "Skyline Residency", gps: "Verified", distance: 19.4, hours: 8.6, status: "On Field", color: "sky", battery: 81, ping: "10:38 AM", visits: 2, phone: "+91 98765 10005" },
  { id: "KS", name: "Kriti Sharma", role: "CP Coordinator", dept: "CP Relations", checkin: "09:58 AM", checkout: "—", site: "Head Office", gps: "Pending", distance: 9.1, hours: 6.8, status: "Late", color: "blue", battery: 67, ping: "10:12 AM", visits: 1, phone: "+91 98765 10006" },
  { id: "MP", name: "Manish Patidar", role: "Field Executive", dept: "Closing/Sales", checkin: "09:15 AM", checkout: "—", site: "Emerald Heights", gps: "Verified", distance: 34.6, hours: 7.7, status: "On Field", color: "blue", battery: 79, ping: "10:40 AM", visits: 3, phone: "+91 98765 10007" },
  { id: "NV", name: "Neha Verma", role: "CP Relations Head", dept: "CP Relations", checkin: "09:22 AM", checkout: "—", site: "Horizon Park", gps: "Verified", distance: 22.1, hours: 8.1, status: "On Field", color: "coral", battery: 90, ping: "10:36 AM", visits: 2, phone: "+91 98765 10008" },
  { id: "RK", name: "Rohan Kulkarni", role: "Sr. Closing Manager", dept: "Closing/Sales", checkin: "09:28 AM", checkout: "—", site: "Skyline Residency", gps: "Verified", distance: 28.5, hours: 8.0, status: "On Field", color: "amber", battery: 72, ping: "10:32 AM", visits: 3, phone: "+91 98765 10009" },
  { id: "SR", name: "Siddharth Rao", role: "Site Engineer", dept: "Construction/Site", checkin: "08:40 AM", checkout: "—", site: "Emerald Heights", gps: "Verified", distance: 16.2, hours: 8.9, status: "On Field", color: "blue", battery: 95, ping: "10:44 AM", visits: 2, phone: "+91 98765 10010" },
  { id: "VD", name: "Vikram Desai", role: "Construction Head", dept: "Construction/Site", checkin: "08:45 AM", checkout: "—", site: "Skyline Residency", gps: "Verified", distance: 24.0, hours: 8.8, status: "On Field", color: "mint", battery: 84, ping: "10:41 AM", visits: 2, phone: "+91 98765 10011" },
];

const visits = [
  ["Rohan Kulkarni", "Sr. Closing Manager", "Aarav Sharma", "Skyline Residency", "10:15 AM – 11:05 AM", "50 min", "Photo + GPS", "Showed East-facing 3BHK B-1202; client ready for token Saturday."],
  ["Manish Patidar", "Field Executive", "Rajesh Tiwari", "Emerald Heights", "10:20 AM – —", "Active", "Photo + GPS", "Family Vastu review of Tower C Unit C-702."],
  ["Harsh Soni", "Sales Executive", "Devendra Patidar", "Horizon Park", "10:10 AM – 10:45 AM", "35 min", "Photo + GPS", "Evaluated corner office Suite 501 and parking bay."],
  ["Neha Verma", "CP Relations Head", "Deccan Homes LLP", "Horizon Park", "10:05 AM – —", "Active", "Photo + GPS", "Q4 Platinum brokerage slab & unit hold discussion."],
  ["Vikram Desai", "Construction Head", "QC Inspection", "Skyline Residency", "09:30 AM – 10:20 AM", "50 min", "Photo + GPS", "14th slab pour curing verified with zero defects."],
  ["Vikram Singh", "Sales Executive", "Meera Deshmukh", "Emerald Heights", "10:25 AM – —", "Active", "Review GPS", "GPS ping 620m outside geofence — verifying client pickup."],
];

const initialRequests = [
  { id: 1, name: "Divya Chouhan", type: "Sick Leave", date: "18 Dec – 19 Dec (2d)", note: "Viral fever — medical note attached" },
  { id: 2, name: "Kriti Sharma", type: "Regularization", date: "18 Dec · 09:58 AM", note: "Ring Road traffic jam delayed check-in by 28 mins" },
  { id: 3, name: "Vikram Singh", type: "Geofence Override", date: "18 Dec · 10:18 AM", note: "Picked up buyer from Vijay Nagar square en route to site" },
];

const sites = ["All Sites", "Skyline Residency", "Emerald Heights", "Horizon Park", "Out of Geofence"];
const tabs = ["Live Attendance Log", "Field Visits & Check-Ins", "Leave & Regularization", "Geofence & Shift Rules"];

function Pill({ children, type = "slate" }) {
  return <span className={`att-pill ${type}`}>{children}</span>;
}

function Avatar({ employee, size = "normal" }) {
  return <span className={`att-avatar ${employee.color || "blue"} ${size}`}>{employee.id}</span>;
}

function MetricCard({ icon, label, value, note, tone }) {
  return (
    <div className={`att-metric ${tone}`}>
      <div className="att-metric-top">
        <span className="att-metric-icon">{icon}</span>
        <span className="att-metric-label">{label}</span>
      </div>
      <div className="att-metric-value">{value}</div>
      <span className="att-metric-note">{note}</span>
    </div>
  );
}

export default function AttendanceFieldPage() {
  const [employees, setEmployees] = useState(initialEmployees);
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [siteFilter, setSiteFilter] = useState("All Sites");
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [requests, setRequests] = useState(initialRequests);
  const [sort, setSort] = useState({ key: "name", direction: "asc" });
  const [radii, setRadii] = useState({
    "Skyline Residency": 300,
    "Emerald Heights": 350,
    "Horizon Park": 400,
    "Head Office": 200,
  });
  const [toast, setToast] = useState("");

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__attToast);
    window.__attToast = window.setTimeout(() => setToast(""), 2600);
  };

  const filteredEmployees = useMemo(() => {
    let rows = employees.filter((employee) => {
      const statusMatch = statusFilter === "All" || employee.status === statusFilter;
      const siteMatch =
        siteFilter === "All Sites" ||
        (siteFilter === "Out of Geofence" ? employee.gps === "Review GPS" : employee.site === siteFilter);
      return statusMatch && siteMatch;
    });

    rows.sort((a, b) => {
      const av = a[sort.key];
      const bv = b[sort.key];
      const result = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sort.direction === "asc" ? result : -result;
    });
    return rows;
  }, [employees, statusFilter, siteFilter, sort]);

  const updateSort = (key) => {
    setSort((current) => ({
      key,
      direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
    }));
  };

  const markPresent = (id) => {
    setEmployees((rows) => rows.map((row) => row.id === id ? { ...row, status: "Present" } : row));
    setSelectedEmployee((current) => current?.id === id ? { ...current, status: "Present" } : current);
    notify("Employee marked present successfully.");
  };

  const decideRequest = (id, decision) => {
    setRequests((rows) => rows.filter((row) => row.id !== id));
    notify(`Request ${decision.toLowerCase()} successfully.`);
  };

  const exportCSV = () => {
    const headers = ["Employee", "Role", "Department", "Check-in", "Check-out", "Site", "GPS", "Distance (km)", "Hours", "Status"];
    const rows = filteredEmployees.map((e) => [e.name, e.role, e.dept, e.checkin, e.checkout, e.site, e.gps, e.distance, e.hours, e.status]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samvix-attendance-log.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("CSV exported.");
  };

  const mapEmployees = employees.filter((e) => e.status === "On Field" || e.id === "PN" || e.id === "PA" || e.id === "VS");
  const mapGroups = [
    { name: "Skyline Residency", className: "skyline", people: ["KM", "VD", "RK"] },
    { name: "Head Office", className: "office", people: ["PN", "PA", "AT", "KS"] },
    { name: "Emerald Heights", className: "emerald", people: ["MP", "SR"] },
    { name: "Horizon Park", className: "horizon", people: ["NV", "HS"] },
  ];

  const mapVisible = (site) => siteFilter === "All Sites" || siteFilter === "Out of Geofence" || siteFilter === site;

  const employeeById = (id) => employees.find((e) => e.id === id) || {
    id, name: id === "PN" ? "Priya Nair" : "Pooja Agarwal", role: "Sales Executive",
    dept: "Closing/Sales", checkin: "09:10 AM", site: "Head Office", gps: "Verified",
    distance: 8.2, hours: 7.9, status: "Present", color: "amber", battery: 86, ping: "10:30 AM", visits: 2,
    phone: "+91 98765 10012",
  };

  return (
    <div className="attendance-page">
      <header className="att-page-header">
        <div>
          <div className="att-title-line">
            <h1>Attendance &amp; Field Tracking</h1>
            <span className="att-owner">OWNER ADMIN</span>
          </div>
          <p>Samvix AI · Real Estate Developer Workspace</p>
        </div>
        <div className="att-header-search">
          <span>⌕</span>
          <input placeholder="Search employee, site, GPS..." />
        </div>
      </header>

      <div className="att-info-strip">
        <span className="info-blue">Developer Workspace</span>
        <span className="info-mint">● 9 AI Calling Seats Assigned</span>
        <span className="att-info-note">Attendance &amp; Field Tracking is included in Basic Tool Inclusion across all plans.</span>
      </div>

      <section className="att-kpi-grid">
        <MetricCard icon="✓" label="PRESENT TODAY" value="15 / 16" note="93.8% Check-in" tone="mint" />
        <MetricCard icon="⌖" label="ON FIELD / SITE VISITS" value="7" note="Active GPS" tone="blue" />
        <MetricCard icon="⚠" label="LATE / MISSING CHECK-IN" value="2 Late" note="1 Leave/Absent" tone="coral" />
        <MetricCard icon="➤" label="AVG HOURS & DISTANCE" value="7.9 hrs" note="17.9 km avg" tone="amber" />
      </section>

      <section className="att-overview-grid">
        <div className="att-card att-velocity">
          <div className="att-card-heading">
            <div><h2>Attendance &amp; Field Velocity</h2><p>December 2026 · Daily averages</p></div>
            <select defaultValue="December 2026"><option>December 2026</option><option>November 2026</option></select>
          </div>
          <div className="att-chart-legend">
            <span><i className="dot mint-dot" /> Present</span>
            <span><i className="dot blue-dot" /> On Field</span>
            <span><i className="dot coral-dot" /> Late / Absent</span>
          </div>
          <div className="att-line-chart">
            <div className="att-y-labels"><span>18</span><span>12</span><span>6</span><span>0</span></div>
            <svg viewBox="0 0 700 210" preserveAspectRatio="none" role="img" aria-label="Attendance trend chart">
              {[25, 78, 131, 184].map((y) => <line key={y} x1="0" y1={y} x2="700" y2={y} className="chart-gridline" />)}
              <polyline points="0,65 115,48 230,56 345,35 460,44 575,28 700,37" className="line-mint" />
              <polyline points="0,112 115,103 230,118 345,91 460,98 575,80 700,88" className="line-blue" />
              <polyline points="0,160 115,151 230,163 345,143 460,154 575,139 700,149" className="line-coral" />
              {[["0","65"],["115","48"],["230","56"],["345","35"],["460","44"],["575","28"],["700","37"]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="4" className="point-mint" />)}
            </svg>
            <div className="att-x-labels"><span>Wk 1</span><span>Wk 1.5</span><span>Wk 2</span><span>Wk 2.5</span><span>Wk 3</span><span>Wk 4</span></div>
          </div>
        </div>

        <div className="att-side-stack">
          <div className="att-card att-breakdown">
            <h2>Attendance Breakdown</h2>
            <div className="att-donut-row">
              <div className="att-donut"><div><strong>16</strong><small>STAFF</small></div></div>
              <div className="att-legend-list">
                <span><i className="dot mint-dot" />Present <b>6</b></span>
                <span><i className="dot blue-dot" />On Field <b>7</b></span>
                <span><i className="dot amber-dot" />Late <b>2</b></span>
                <span><i className="dot sky-dot" />On Leave <b>1</b></span>
                <span><i className="dot coral-dot" />Absent <b>0</b></span>
              </div>
            </div>
          </div>
          <div className="att-card att-compliance">
            <h2>Live GPS &amp; Geofence Compliance</h2>
            <div className="att-rings">
              <div className="att-ring-block"><div className="att-ring verified"><b>87%</b></div><strong>VERIFIED</strong><small>In Zone</small></div>
              <div className="att-ring-block"><div className="att-ring alert"><b>13%</b></div><strong>ALERT</strong><small>Out / Pending</small></div>
            </div>
          </div>
        </div>
      </section>

      <section className="att-card att-map-card">
        <div className="att-card-heading">
          <div><h2>Live Field Tracking Map — Indore Sites</h2><p>Hover pins for GPS ping &amp; battery. Click any employee pin to open their route timeline.</p></div>
          <span className="att-live"><i /> LIVE MOCK DATA</span>
        </div>
        <div className="att-site-filters">
          {sites.map((site) => <button key={site} className={siteFilter === site ? "active" : ""} onClick={() => setSiteFilter(site)}>{site}</button>)}
        </div>
        <div className="att-map-canvas">
          <div className="map-road road-one" /><div className="map-road road-two" />
          {mapGroups.map((group) => (
            <div key={group.name} className={`map-geofence ${group.className} ${mapVisible(group.name) ? "" : "dimmed"}`}>
              <span className="map-site-name">{group.name} <small>({radii[group.name]}m)</small></span>
              {group.people.map((id, index) => {
                const employee = employeeById(id);
                return (
                  <button key={id} className={`map-pin ${employee.color} pin-${index + 1}`} title={`${employee.name} · GPS ${employee.ping} · Battery ${employee.battery}%`} onClick={() => setSelectedEmployee(employee)}>
                    {id}
                    <span className="map-tooltip">{employee.name}<br />GPS {employee.ping} · {employee.battery}% battery</span>
                  </button>
                );
              })}
            </div>
          ))}
          <button className="map-pin coral out-pin" title="Vikram Singh · Outside geofence" onClick={() => setSelectedEmployee({ id: "VS", name: "Vikram Singh", role: "Sales Executive", dept: "Closing/Sales", checkin: "10:18 AM", site: "Emerald Heights", gps: "Review GPS", distance: 0, hours: 0, status: "Late", color: "coral", battery: 61, ping: "10:45 AM", visits: 1, phone: "+91 98765 10013" })}>VS<span className="map-tooltip">Vikram Singh<br />Outside geofence · 61% battery</span></button>
          <div className="map-label map-label-one">INDORE · MADHYA PRADESH</div>
          <div className="map-legend"><span><i className="dot mint-dot" />Verified</span><span><i className="dot blue-dot" />On Field</span><span><i className="dot coral-dot" />Out of Geofence</span></div>
        </div>
      </section>

      <section className="att-card att-workspace">
        <div className="att-workspace-top">
          <div className="att-tabs">
            {tabs.map((tab, index) => <button key={tab} className={activeTab === tab ? "selected" : ""} onClick={() => setActiveTab(tab)}>{tab}<span>{[16, 6, 3, null][index]}</span></button>)}
          </div>
          <button className="att-export" onClick={exportCSV}>⇩ Export CSV</button>
        </div>

        {activeTab === tabs[0] && (
          <div className="att-tab-content">
            <div className="att-status-filters">
              {["All", "Present", "On Field", "Late", "On Leave"].map((status) => <button key={status} className={statusFilter === status ? "active" : ""} onClick={() => setStatusFilter(status)}>{status}</button>)}
              <span className="att-result-count">{filteredEmployees.length} employees shown · 11 records supplied</span>
            </div>
            <div className="att-table-wrap">
              <table className="att-table">
                <thead><tr>
                  <th><button onClick={() => updateSort("name")}>EMPLOYEE ↕</button></th>
                  <th>ROLE / DEPT</th><th>CHECK-IN &amp; SELFIE</th><th>CHECK-OUT</th><th>GPS &amp; GEOFENCE</th>
                  <th><button onClick={() => updateSort("distance")}>DISTANCE ↕</button></th>
                  <th><button onClick={() => updateSort("hours")}>HOURS ↕</button></th><th>STATUS</th><th>ACTION</th>
                </tr></thead>
                <tbody>
                  {filteredEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td><div className="att-employee-cell"><Avatar employee={employee} /><strong>{employee.name}</strong></div></td>
                      <td><strong>{employee.role}</strong><small>{employee.dept}</small></td>
                      <td><strong>{employee.checkin}</strong>{employee.checkin !== "—" && <small>📷 Selfie captured</small>}</td>
                      <td>{employee.checkout}</td>
                      <td><strong>{employee.site}</strong><small><Pill type={employee.gps === "Verified" ? "mint" : employee.gps === "Pending" ? "amber" : "slate"}>{employee.gps}</Pill></small></td>
                      <td className="numeric">{employee.distance.toFixed(1)} km</td>
                      <td className="numeric">{employee.hours.toFixed(1)} h</td>
                      <td><Pill type={employee.status === "Present" ? "mint" : employee.status === "On Field" ? "blue" : employee.status === "Late" ? "amber" : "slate"}>{employee.status}</Pill></td>
                      <td><button className="att-timeline-btn" onClick={() => setSelectedEmployee(employee)}>Timeline</button></td>
                    </tr>
                  ))}
                  {filteredEmployees.length === 0 && <tr><td colSpan="9" className="att-empty">No employees match these filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === tabs[1] && (
          <div className="att-tab-content">
            <div className="att-table-wrap">
              <table className="att-table visit-table">
                <thead><tr><th>EXECUTIVE</th><th>LEAD / PURPOSE</th><th>SITE / PROJECT</th><th>CHECK-IN / OUT</th><th>DURATION</th><th>VERIFICATION</th><th>VISIT NOTES</th></tr></thead>
                <tbody>{visits.map((v, i) => <tr key={i}><td><strong>{v[0]}</strong><small>{v[1]}</small></td><td>{v[2]}</td><td><Pill type="blue">{v[3]}</Pill></td><td>{v[4]}</td><td>{v[5]}</td><td><Pill type={v[6] === "Photo + GPS" ? "mint" : "coral"}>{v[6]}</Pill></td><td className="visit-note">{v[7]}</td></tr>)}</tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === tabs[2] && (
          <div className="att-tab-content att-request-list">
            {requests.length === 0 && <div className="att-empty">No pending requests.</div>}
            {requests.map((request) => <div className="att-request-card" key={request.id}>
              <div className="att-request-main"><div><strong>{request.name}</strong><Pill type="blue">{request.type}</Pill><Pill type="amber">Pending</Pill></div><p><b>{request.date}</b> · {request.note}</p></div>
              <div className="att-request-actions"><button className="approve-btn" onClick={() => decideRequest(request.id, "Approved")}>✓ Approve</button><button className="reject-btn" onClick={() => decideRequest(request.id, "Rejected")}>✕ Reject</button></div>
            </div>)}
          </div>
        )}

        {activeTab === tabs[3] && (
          <div className="att-tab-content att-settings-grid">
            <div className="att-settings-card">
              <h3>Shift &amp; Attendance Policies</h3>
              <label>Standard Shift <strong>09:30 AM – 06:30 PM</strong></label>
              <label>Grace Period <strong>15 mins</strong></label>
              <label className="att-check"><input type="checkbox" defaultChecked /> Require Selfie on Check-In</label>
              <label className="att-check"><input type="checkbox" defaultChecked /> Strict GPS Geofence Enforcement</label>
            </div>
            <div className="att-settings-card">
              <h3>Site Geofence Radii</h3>
              {Object.entries(radii).map(([site, radius]) => <label className="radius-row" key={site}><span>{site}</span><select value={radius} onChange={(e) => setRadii((old) => ({ ...old, [site]: Number(e.target.value) }))}>{[100, 150, 200, 250, 300, 350, 400, 450, 500, 600].map((n) => <option key={n} value={n}>{n}m radius</option>)}</select></label>)}
              <p className="att-settings-hint">Radius changes update the map labels immediately.</p>
            </div>
          </div>
        )}
      </section>

      {selectedEmployee && (
        <div className="att-drawer-backdrop" onClick={() => setSelectedEmployee(null)}>
          <aside className="att-timeline-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="att-drawer-header">
              <button className="att-drawer-close" onClick={() => setSelectedEmployee(null)}>×</button>
              <div className="att-drawer-profile">
                <Avatar employee={selectedEmployee} size="large" />
                <div><h2>{selectedEmployee.name}</h2><Pill type={selectedEmployee.status === "On Field" ? "blue" : "mint"}>{selectedEmployee.status}</Pill><p>{selectedEmployee.role} · {selectedEmployee.phone || "+91 97555 33106"}</p></div>
              </div>
              <div className="att-drawer-stats">
                <div><small>CHECK-IN</small><b>{selectedEmployee.checkin}</b></div>
                <div><small>DISTANCE</small><b>{selectedEmployee.distance} km</b></div>
                <div><small>VISITS</small><b>{selectedEmployee.visits}</b></div>
                <div><small>BATTERY</small><b>{selectedEmployee.battery}%</b></div>
              </div>
              <div className="att-drawer-actions-top"><a href={`tel:${selectedEmployee.phone || ""}`}>☎ Call</a><button onClick={() => notify("WhatsApp action is a demo in this mockup.")}>◉ WhatsApp</button><a href={`mailto:`}>✉ Email</a></div>
            </div>
            <div className="att-drawer-body">
              <div className="att-gps-status"><div><small>CURRENT GPS STATUS</small><strong>{selectedEmployee.site} · Last Ping {selectedEmployee.ping}</strong></div><Pill type={selectedEmployee.gps === "Verified" ? "mint" : "coral"}>{selectedEmployee.gps}</Pill></div>
              <h3>LIVE ROUTE &amp; CHECK-IN TIMELINE</h3>
              <div className="att-timeline">
                <div className="att-timeline-item"><i /><div><b>{selectedEmployee.checkin} · Site Check-In</b><p>{selectedEmployee.site} · {selectedEmployee.gps}</p></div></div>
                <div className="att-timeline-item"><i /><div><b>10:10 AM · Client Meeting</b><p>{selectedEmployee.id === "HS" ? "Devendra Patidar (CA Firm)" : "Site visit and team coordination"}</p></div></div>
                <div className="att-timeline-item"><i /><div><b>{selectedEmployee.ping} · GPS Ping</b><p>Battery level {selectedEmployee.battery}% · {selectedEmployee.distance} km travelled</p></div></div>
              </div>
              <button className="att-regularize-btn" onClick={() => markPresent(selectedEmployee.id)}>Mark Present / Regularize</button>
              <div className="att-drawer-bottom-actions"><a href={`tel:${selectedEmployee.phone || ""}`}>Call Executive</a><button onClick={() => notify("Reminder sent (demo).")}>Send Reminder</button></div>
            </div>
          </aside>
        </div>
      )}
      {toast && <div className="att-toast">{toast}</div>}
    </div>
  );
}
