
import { useMemo, useState } from "react";
import "./InventoryPage.css";

const initialUnits = [
  { id: "A-1201", tower: "A", floor: 12, config: "4 BHK", area: 1820, facing: "East", rate: 7400, price: "₹1.87 Cr", status: "Booked", buyer: "Aarav Sharma", construction: "Fl 12 Slab Done", quota: "Promoter" },
  { id: "A-1202", tower: "A", floor: 12, config: "3 BHK", area: 1310, facing: "East", rate: 7250, price: "₹1.28 Cr", status: "Hold", buyer: "Meera Deshmukh", construction: "Fl 12 Slab Done", quota: "Promoter", countdown: "3h" },
  { id: "A-1203", tower: "A", floor: 12, config: "3 BHK", area: 1310, facing: "North", rate: 7200, price: "₹1.26 Cr", status: "Available", buyer: "—", construction: "Fl 12 Slab Done", quota: "Landowner" },
  { id: "A-1204", tower: "A", floor: 12, config: "2 BHK", area: 980, facing: "West", rate: 7050, price: "₹93.7 L", status: "Available", buyer: "—", construction: "Fl 12 Slab Done", quota: "Promoter" },
  { id: "A-1101", tower: "A", floor: 11, config: "4 BHK", area: 1820, facing: "East", rate: 7350, price: "₹1.84 Cr", status: "Booked", buyer: "Karan Mehta", construction: "Fl 11 Brick Done", quota: "Promoter" },
  { id: "A-1102", tower: "A", floor: 11, config: "3 BHK", area: 1310, facing: "North", rate: 7150, price: "₹1.26 Cr", status: "Available", buyer: "—", construction: "Fl 11 Brick Done", quota: "Promoter" },
  { id: "A-1103", tower: "A", floor: 11, config: "3 BHK", area: 1310, facing: "West", rate: 7100, price: "₹1.24 Cr", status: "Blocked", buyer: "—", construction: "Fl 11 Brick Done", quota: "Refuge" },
  { id: "A-1104", tower: "A", floor: 11, config: "2 BHK", area: 980, facing: "South", rate: 7000, price: "₹92.3 L", status: "Booked", buyer: "Riya Shah", construction: "Fl 11 Brick Done", quota: "Promoter" },
  { id: "A-1001", tower: "A", floor: 10, config: "4 BHK", area: 1820, facing: "East", rate: 7300, price: "₹1.82 Cr", status: "Hold", buyer: "Ananya Gupta", construction: "Fl 10 Plaster Done", quota: "Promoter", countdown: "11h" },
  { id: "A-1002", tower: "A", floor: 10, config: "3 BHK", area: 1310, facing: "North", rate: 7100, price: "₹1.24 Cr", status: "Available", buyer: "—", construction: "Fl 10 Plaster Done", quota: "Promoter" },
  { id: "A-1003", tower: "A", floor: 10, config: "3 BHK", area: 1310, facing: "West", rate: 7050, price: "₹1.22 Cr", status: "Booked", buyer: "Rahul Jain", construction: "Fl 10 Plaster Done", quota: "Promoter" },
  { id: "A-1004", tower: "A", floor: 10, config: "2 BHK", area: 980, facing: "South", rate: 6950, price: "₹91.5 L", status: "Available", buyer: "—", construction: "Fl 10 Plaster Done", quota: "Landowner" },
  { id: "B-1201", tower: "B", floor: 12, config: "3 BHK", area: 1320, facing: "East", rate: 7250, price: "₹1.29 Cr", status: "Booked", buyer: "Aarav Patel", construction: "Fl 12 Slab WIP", quota: "Promoter" },
  { id: "B-1202", tower: "B", floor: 12, config: "3 BHK", area: 1320, facing: "North", rate: 7200, price: "₹1.26 Cr", status: "Booked", buyer: "Aarav Sharma", construction: "Fl 12 Slab WIP", quota: "Promoter" },
  { id: "B-1203", tower: "B", floor: 12, config: "2 BHK", area: 990, facing: "West", rate: 7100, price: "₹93.8 L", status: "Hold", buyer: "Pooja Agarwal", construction: "Fl 12 Slab WIP", quota: "Promoter", countdown: "28h" },
  { id: "B-1204", tower: "B", floor: 12, config: "2 BHK", area: 990, facing: "South", rate: 7000, price: "₹92.6 L", status: "Available", buyer: "—", construction: "Fl 12 Slab WIP", quota: "Promoter" },
  { id: "B-1101", tower: "B", floor: 11, config: "3 BHK", area: 1320, facing: "East", rate: 7150, price: "₹1.27 Cr", status: "Booked", buyer: "Rohan Shah", construction: "Fl 11 Slab Done", quota: "Promoter" },
  { id: "B-1102", tower: "B", floor: 11, config: "3 BHK", area: 1320, facing: "North", rate: 7050, price: "₹1.24 Cr", status: "Available", buyer: "—", construction: "Fl 11 Slab Done", quota: "Landowner" },
  { id: "B-1103", tower: "B", floor: 11, config: "2 BHK", area: 990, facing: "West", rate: 6950, price: "₹92.4 L", status: "Blocked", buyer: "—", construction: "Fl 11 Slab Done", quota: "Refuge" },
  { id: "B-1104", tower: "B", floor: 11, config: "2 BHK", area: 990, facing: "South", rate: 6900, price: "₹91.8 L", status: "Available", buyer: "—", construction: "Fl 11 Slab Done", quota: "Promoter" },
  { id: "B-1001", tower: "B", floor: 10, config: "3 BHK", area: 1320, facing: "East", rate: 7100, price: "₹1.25 Cr", status: "Booked", buyer: "Sahil Verma", construction: "Fl 10 Brick Done", quota: "Promoter" },
  { id: "B-1002", tower: "B", floor: 10, config: "3 BHK", area: 1320, facing: "North", rate: 7000, price: "₹1.23 Cr", status: "Available", buyer: "—", construction: "Fl 10 Brick Done", quota: "Promoter" },
  { id: "B-1003", tower: "B", floor: 10, config: "2 BHK", area: 990, facing: "West", rate: 6900, price: "₹91.7 L", status: "Available", buyer: "—", construction: "Fl 10 Brick Done", quota: "Promoter" },
  { id: "B-1004", tower: "B", floor: 10, config: "2 BHK", area: 990, facing: "South", rate: 6850, price: "₹91.0 L", status: "Available", buyer: "—", construction: "Fl 10 Brick Done", quota: "Promoter" },
];

const holds = [
  ["A-1202", "3 BHK", "3h left", "Meera Deshmukh", "Rohan Kulkarni"],
  ["C-1103", "2 BHK", "9h left", "Apex Client Hold", "Apex Realty Desk"],
  ["A-1001", "4 BHK", "11h left", "Ananya Gupta", "Vikram Singh"],
  ["E-603", "Suite", "21h left", "Devendra Patidar", "Coastal Estates"],
  ["B-1203", "2 BHK", "28h left", "Pooja Agarwal", "Malwa Property Hub"],
  ["F-301", "Suite", "34h left", "Nikhil Chatterjee", "Neha Verma"],
  ["C-902", "3 BHK", "38h left", "Rajesh Tiwari", "Priya Nair"],
  ["D-501", "3 BHK", "46h left", "Priyanka Joshi", "Rohan Kulkarni"],
];

const towers = ["A", "B", "C", "D", "E", "F"];
const statusClass = (status) => status.toLowerCase().replaceAll(" ", "-");

export default function InventoryPage() {
  const [units, setUnits] = useState(initialUnits);
  const [project, setProject] = useState("All Projects");
  const [config, setConfig] = useState("All Configs");
  const [facing, setFacing] = useState("All Facing");
  const [statusFilter, setStatusFilter] = useState("All");
  const [tower, setTower] = useState("A");
  const [view, setView] = useState("Stacking Plan");
  const [chartMode, setChartMode] = useState("Velocity");
  const [drawerUnit, setDrawerUnit] = useState(null);
  const [drawerTab, setDrawerTab] = useState("Overview");
  const [modal, setModal] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [bulkRate, setBulkRate] = useState(150);
  const [baseRate, setBaseRate] = useState(7400);
  const [discount, setDiscount] = useState(2);
  const [parking, setParking] = useState(1);
  const [newUnit, setNewUnit] = useState({
    project: "Skyline Residency", tower: "A", floor: "13", id: "",
    config: "3 BHK", area: "1310", facing: "East", rate: "7200",
    quota: "Promoter", status: "Available"
  });

  const notify = (message) => {
    setToast(message);
    window.clearTimeout(window.__inventoryToast);
    window.__inventoryToast = window.setTimeout(() => setToast(""), 2600);
  };

  const filteredUnits = useMemo(() => units.filter((unit) => {
    const matchesStatus = statusFilter === "All" || unit.status === statusFilter;
    const matchesTower = view === "Stacking Plan" ? unit.tower === tower : true;
    const matchesConfig = config === "All Configs" || unit.config === config;
    const matchesFacing = facing === "All Facing" || unit.facing === facing;
    const matchesSearch = `${unit.id} ${unit.tower} ${unit.buyer} ${unit.config}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesTower && matchesConfig && matchesFacing && matchesSearch;
  }), [units, statusFilter, tower, view, config, facing, search]);

  const updateStatus = (id, status) => {
    setUnits((current) => current.map((unit) => unit.id === id ? { ...unit, status } : unit));
    setDrawerUnit((current) => current?.id === id ? { ...current, status } : current);
    notify(`${id} updated to ${status}`);
  };

  const addUnit = () => {
    if (!newUnit.id.trim()) {
      notify("Please enter a Unit Number");
      return;
    }
    if (units.some((unit) => unit.id === newUnit.id.trim().toUpperCase())) {
      notify("This Unit Number already exists");
      return;
    }
    const unit = {
      id: newUnit.id.trim().toUpperCase(), tower: newUnit.tower,
      floor: Number(newUnit.floor), config: newUnit.config,
      area: Number(newUnit.area), facing: newUnit.facing,
      rate: Number(newUnit.rate), price: "₹—", status: newUnit.status,
      buyer: "—", construction: `Fl ${newUnit.floor}`, quota: newUnit.quota
    };
    setUnits((current) => [unit, ...current]);
    setModal("");
    setTower(unit.tower);
    setStatusFilter("All");
    notify("New inventory unit added");
  };

  const applyBulkPrice = () => {
    setUnits((current) => current.map((unit) =>
      unit.status === "Available" ? { ...unit, rate: unit.rate + Number(bulkRate) } : unit
    ));
    setModal("");
    notify("Price revision applied to available units");
  };

  const exportCSV = () => {
    const rows = [
      ["Unit", "Tower", "Floor", "Config", "Area", "Facing", "Rate", "Price", "Status", "Buyer"],
      ...filteredUnits.map((u) => [u.id, u.tower, u.floor, u.config, u.area, u.facing, u.rate, u.price, u.status, u.buyer])
    ];
    const csv = rows.map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "samvix-inventory.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("Inventory CSV exported");
  };

  const openUnit = (unit, tab = "Overview") => {
    setDrawerUnit(unit);
    setDrawerTab(tab);
  };

  const totalUnits = 64;
  const availableCount = 29;
  const bookedCount = 21;
  const holdCount = 8;
  const blockedCount = 6;

  const costBasic = baseRate * 2280;
  const costExtras = 985000 + parking * 350000;
  const costDiscount = (costBasic + costExtras) * discount / 100;
  const agreement = costBasic + costExtras - costDiscount;
  const grandTotal = agreement * 1.11;

  return (
    <div className="inventory-page">
      <div className="inventory-heading">
        <div>
          <div className="inventory-title-row">
            <h1>Inventory Management</h1>
            <span className="owner-badge">OWNER ADMIN</span>
          </div>
          <p>Samvix AI · Real Estate Developer Workspace · Owner / Admin</p>
        </div>
        <input className="inventory-search" placeholder="Search unit, tower, project, buyer..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="inventory-toolbar">
        <div className="inventory-filters">
          <select value={project} onChange={(e) => setProject(e.target.value)}>
            <option>All Projects</option><option>Skyline Residency</option><option>Emerald Heights Phase 2</option><option>Horizon Business Park</option>
          </select>
          <select value={config} onChange={(e) => setConfig(e.target.value)}>
            <option>All Configs</option><option>2 BHK</option><option>3 BHK</option><option>4 BHK</option><option>Suite</option>
          </select>
          <select value={facing} onChange={(e) => setFacing(e.target.value)}>
            <option>All Facing</option><option>East</option><option>West</option><option>North</option><option>Corner / Park</option>
          </select>
        </div>
        <div className="inventory-actions">
          <button className="inv-btn secondary" onClick={exportCSV}>↓ Export CSV</button>
          <button className="inv-btn secondary" onClick={() => setModal("bulk")}>✎ Bulk Price Edit</button>
          <button className="inv-btn primary" onClick={() => setModal("add")}>＋ Add Unit</button>
        </div>
      </div>

      <section className="inventory-kpis">
        <div className="inventory-kpi mint"><span>▦</span><small>AVAILABLE UNITS</small><strong>29</strong><em>₹31.72 Cr</em></div>
        <div className="inventory-kpi blue"><span>✓</span><small>BOOKED / SOLD</small><strong>21</strong><em>32.8% Absorbed</em></div>
        <div className="inventory-kpi coral"><span>₹</span><small>UNSOLD INVENTORY VALUE</small><strong>₹47.33 Cr</strong><em>Avg ₹7,195/sf</em></div>
        <div className="inventory-kpi amber"><span>◷</span><small>ACTIVE HOLDS</small><strong>8</strong><em>4 Expiring &lt;24h</em></div>
      </section>

      <section className="inventory-overview-grid">
        <div className="inv-panel absorption-panel">
          <div className="inv-panel-heading">
            <div><h2>Inventory Absorption Velocity</h2><p>December 2026 inventory movement</p></div>
            <div className="inv-heading-controls">
              <div className="inv-segment">
                <button className={chartMode === "Velocity" ? "selected" : ""} onClick={() => setChartMode("Velocity")}>Velocity</button>
                <button className={chartMode === "Tower Breakdown" ? "selected" : ""} onClick={() => setChartMode("Tower Breakdown")}>Tower Breakdown</button>
              </div>
              <select><option>Monthly</option><option>Weekly</option></select>
            </div>
          </div>
          <div className="inv-stat-row">
            <div><small>UNITS BOOKED</small><strong>19</strong><span className="positive">+14.2%</span></div>
            <div><small>NEW HOLDS</small><strong>24</strong><span className="positive">8 converted</span></div>
            <div><small>RELEASED</small><strong>7</strong><span>Expired</span></div>
            <div><small>AVG RATE</small><strong>₹7,195</strong><span> / sq ft</span></div>
          </div>
          {chartMode === "Velocity" ? (
            <div className="velocity-chart">
              <div className="chart-legend"><span>● Bookings</span><span>● Holds</span><span>● Releases</span></div>
              <svg viewBox="0 0 650 190" role="img" aria-label="Inventory absorption velocity chart">
                {[25, 65, 105, 145].map((y) => <line key={y} x1="38" y1={y} x2="630" y2={y} stroke="#E5E7EB" strokeDasharray="4 4" />)}
                <polyline points="40,130 220,85 410,105 610,35" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round" />
                <polyline points="40,150 220,110 410,65 610,90" fill="none" stroke="#F59E0B" strokeWidth="3" strokeLinecap="round" />
                <polyline points="40,165 220,145 410,155 610,125" fill="none" stroke="#00C292" strokeWidth="3" strokeLinecap="round" />
                {["Wk 1", "Wk 2", "Wk 3", "Wk 4"].map((w, i) => <text key={w} x={40 + i * 190} y="184" fill="#64748B" fontSize="11">{w}</text>)}
              </svg>
            </div>
          ) : (
            <div className="tower-chart">
              {towers.map((t, i) => {
                const vals = [[5, 2, 1, 4], [5, 1, 1, 5], [5, 2, 1, 4], [5, 1, 1, 3], [5, 1, 1, 3], [4, 1, 1, 2]][i];
                return <button className="tower-bar-group" key={t} onClick={() => { setTower(t); setView("Stacking Plan"); document.getElementById("inventory-matrix")?.scrollIntoView({ behavior: "smooth" }); }}>
                  <strong>{vals.reduce((a, b) => a + b, 0)}</strong>
                  <div className="tower-stacked-bar">{vals.map((v, j) => <i key={j} style={{ height: `${v * 12}px`, background: ["#00C292", "#F59E0B", "#64748B", "#F43F5E"][j] }} />)}</div>
                  <span>Tower {t}</span>
                </button>;
              })}
            </div>
          )}
        </div>

        <div className="inventory-side-panels">
          <div className="inv-panel status-breakdown">
            <h2>Unit Status Breakdown</h2>
            <div className="donut-layout">
              <div className="donut-chart"><div><strong>64</strong><small>UNITS</small></div></div>
              <div className="donut-legend">
                <span><i className="dot mint-dot" />Available <b>29 · 45%</b></span>
                <span><i className="dot blue-dot" />Booked <b>21 · 33%</b></span>
                <span><i className="dot amber-dot" />Hold <b>8 · 13%</b></span>
                <span><i className="dot slate-dot" />Blocked <b>6 · 9%</b></span>
              </div>
            </div>
          </div>
          <div className="inv-panel config-mix">
            <h2>Inventory Mix by Config</h2>
            {[["2 BHK", 8, 20], ["3 BHK", 12, 23], ["4 BHK", 0, 3], ["Suite", 9, 18]].map(([name, value, total]) => (
              <div className="config-progress" key={name}><div><span>{name}</span><b>{value} / {total} Avail</b></div><div className="progress-track"><i style={{ width: `${value / total * 100}%` }} /></div></div>
            ))}
          </div>
        </div>
      </section>

      <section className="inv-panel holds-panel">
        <div className="inv-panel-heading">
          <div><h2>◷ Expiring Holds &amp; Approvals (&lt;48h)</h2><p>Immediate action required to release expired holds or convert to bookings.</p></div>
          <span className="alert-count">8 Active Alerts</span>
        </div>
        <div className="holds-grid">
          {holds.map(([id, cfg, time, client, rep]) => (
            <div className="hold-card" key={id}>
              <div className="hold-card-top"><strong>{id} · {cfg}</strong><span className={parseInt(time) <= 11 ? "countdown urgent" : parseInt(time) <= 34 ? "countdown warning" : "countdown"}>{time}</span></div>
              <p>{client}</p><small>{rep}</small>
              <div className="hold-actions">
                <button onClick={() => notify(`${id}: Hold extended by 48 hours`)}>Extend +48h</button>
                <button className="release" onClick={() => { updateStatus(id, "Available"); }}>Release</button>
                <button className="convert" onClick={() => updateStatus(id, "Booked")}>Convert</button>
                <button onClick={() => { const unit = units.find((u) => u.id === id); if (unit) openUnit(unit); else notify(`${id} details opened`); }}>Inspect</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="inv-panel matrix-panel" id="inventory-matrix">
        <div className="inv-panel-heading matrix-heading">
          <div><h2>Unit Inventory Matrix</h2><p>Explore unit availability across projects and towers.</p></div>
          <div className="inv-segment">
            {["Stacking Plan", "Table", "Cards"].map((v) => <button key={v} className={view === v ? "selected" : ""} onClick={() => setView(v)}>{v}</button>)}
          </div>
        </div>
        <div className="matrix-toolbar">
          <div className="status-tabs">
            {["All", "Available", "Hold", "Blocked", "Booked"].map((v) => <button key={v} className={statusFilter === v ? "active" : ""} onClick={() => setStatusFilter(v)}>{v} <b>{v === "All" ? totalUnits : v === "Available" ? availableCount : v === "Hold" ? holdCount : v === "Booked" ? bookedCount : blockedCount}</b></button>)}
          </div>
          <span className="landowner-count">Landowner 7</span>
        </div>

        {view === "Stacking Plan" && (
          <>
            <div className="tower-tabs">
              {towers.map((t, i) => <button key={t} className={tower === t ? "active" : ""} onClick={() => setTower(t)}>Tower {t} <small>{[ "5/12", "5/12", "5/12", "5/10", "5/10", "4/8" ][i]}</small></button>)}
            </div>
            <div className="unit-legend"><span><i className="dot mint-dot" />Available</span><span><i className="dot amber-dot" />Hold</span><span><i className="dot slate-dot" />Blocked</span><span><i className="dot blue-dot" />Booked</span></div>
            <div className="stacking-grid">
              {[12, 11, 10].map((floor) => {
                const floorUnits = filteredUnits.filter((u) => u.floor === floor);
                return <div className="floor-row" key={floor}>
                  <div className="floor-label"><strong>FLOOR {floor}</strong><small>{floor === 12 ? "Slab Done" : floor === 11 ? "Brick Done" : "Plaster Done"}</small></div>
                  <div className="floor-units">
                    {floorUnits.map((unit) => <button className={`unit-tile ${statusClass(unit.status)}`} key={unit.id} onClick={() => openUnit(unit)}>
                      <strong>{unit.id}</strong><span>{unit.config} · {unit.area} sf</span><b>{unit.price}</b><small>{unit.status}{unit.countdown ? ` · ${unit.countdown}` : ""}</small>
                    </button>)}
                    {floorUnits.length === 0 && <span className="empty-floor">No units match these filters.</span>}
                  </div>
                </div>;
              })}
            </div>
          </>
        )}

        {view === "Table" && (
          <div className="inventory-table-wrap">
            <table className="inventory-table">
              <thead><tr><th><input type="checkbox" checked={filteredUnits.length > 0 && selected.length === filteredUnits.length} onChange={(e) => setSelected(e.target.checked ? filteredUnits.map((u) => u.id) : [])} /></th><th>UNIT NO</th><th>PROJECT / TOWER</th><th>FLOOR</th><th>CONFIG</th><th>CARPET AREA</th><th>FACING</th><th>BASE RATE</th><th>ALL-IN PRICE</th><th>STATUS</th><th>BUYER / EXEC</th><th>ACTION</th></tr></thead>
              <tbody>{filteredUnits.map((u) => <tr key={u.id}>
                <td><input type="checkbox" checked={selected.includes(u.id)} onChange={(e) => setSelected((s) => e.target.checked ? [...s, u.id] : s.filter((id) => id !== u.id))} /></td>
                <td><button className="unit-link" onClick={() => openUnit(u)}>{u.id}</button></td><td>Skyline · {u.tower}</td><td>{u.floor}</td><td>{u.config}</td><td>{u.area} sf</td><td>{u.facing}</td><td>₹{u.rate.toLocaleString("en-IN")}</td><td>{u.price}</td>
                <td><select className={`status-select ${statusClass(u.status)}`} value={u.status} onChange={(e) => updateStatus(u.id, e.target.value)}><option>Available</option><option>Hold</option><option>Blocked</option><option>Booked</option></select></td>
                <td>{u.buyer}</td><td><button className="table-action" onClick={() => openUnit(u)}>Inspect</button></td>
              </tr>)}</tbody>
            </table>
          </div>
        )}

        {view === "Cards" && <div className="unit-cards-grid">{filteredUnits.map((u) => <div className="unit-card" key={u.id}>
          <div className="unit-card-top"><strong>{u.id}</strong><span className={`status-pill ${statusClass(u.status)}`}>{u.status}</span></div>
          <p>Skyline Residency · Tower {u.tower}</p><b>{u.config} · {u.area} sf</b><p>{u.facing} Facing</p><strong className="unit-price">{u.price}</strong><small>₹{u.rate.toLocaleString("en-IN")} / sf</small>
          <div className="unit-card-bottom"><span>{u.construction}</span><button onClick={() => openUnit(u, "Cost Sheet")}>Cost</button><button className="primary-mini" onClick={() => openUnit(u)}>Inspect</button></div>
        </div>)}</div>}
        {selected.length > 0 && <div className="bulk-selection-bar"><b>{selected.length} units selected</b><button onClick={() => { setUnits((current) => current.map((u) => selected.includes(u.id) ? { ...u, status: "Hold" } : u)); setSelected([]); notify("Selected units moved to Hold"); }}>Move to Hold</button><button onClick={() => setSelected([])}>Clear</button></div>}
      </section>

      <section className="inventory-bottom-grid">
        <div className="inv-panel"><h2>Tower Rate Realization</h2><p className="panel-subtitle">Average base rate vs booked realization (₹/sq ft)</p>
          {towers.map((t, i) => <div className="rate-row" key={t}><span>T-{t}</span><div><i style={{ width: `${78 + i * 2}%` }} /><b style={{ width: `${65 + i * 3}%` }} /></div></div>)}
          <div className="chart-legend"><span>■ Avg Base Rate</span><span>■ Booked Realization</span></div>
        </div>
        <div className="inv-panel"><h2>Inventory Aging &amp; Health</h2><p className="panel-subtitle">Unsold units by days since release</p>
          {[["< 30 Days · Fresh", 10, "#00C292"], ["30–90 Days · Normal", 22, "#2563EB"], ["90–180 Days · Slow", 7, "#F59E0B"], ["> 180 Days · Stale", 4, "#F43F5E"]].map(([label, value, color]) => <div className="aging-row" key={label}><span>{label}</span><b>{value}</b><div><i style={{ width: `${value / 22 * 100}%`, background: color }} /></div></div>)}
          <div className="conversion-footer">Hold-to-Booking Conversion <strong>69.4%</strong></div>
        </div>
        <div className="inv-panel"><h2>Quota Allocation Breakdown</h2><p className="panel-subtitle">Portfolio allocation</p>
          {[["Promoter Saleable", "83%", "53 units · ₹62.29 Cr", "#2563EB"], ["Landowner Share", "11%", "7 units · ₹7.52 Cr", "#F59E0B"], ["Refuge / Holdback", "6%", "4 units · ₹3.92 Cr", "#64748B"]].map(([label, pct, value, color]) => <div className="quota-row" key={label}><i style={{ background: color }} /><div><b>{label}</b><small>{value}</small><span>{pct}</span></div></div>)}
        </div>
      </section>

      <section className="inv-panel audit-panel">
        <div className="inv-panel-heading"><div><h2>Recent Inventory Activity &amp; Price Audit Log</h2><p>Latest unit-level changes and approvals.</p></div><span className="owner-badge">6 EVENTS</span></div>
        <div className="inventory-table-wrap"><table className="inventory-table audit-table"><thead><tr><th>TIMESTAMP</th><th>UNIT</th><th>ACTION</th><th>ACTOR</th><th>DETAILS</th></tr></thead><tbody>
          {[
            ["18 Dec · 08:12 AM", "A-1202", "Hold Expiring", "System SLA", "Hold countdown dropped below 4h — Meera Deshmukh notified."],
            ["17 Dec · 06:40 PM", "B-1202", "Booked", "Priya Nair", "Booking token ₹5.0 L confirmed for Aarav Sharma."],
            ["17 Dec · 04:15 PM", "C-1103", "Hold Placed", "Apex Realty Desk", "48h CP unit hold placed for client KYC verification."],
            ["17 Dec · 01:05 PM", "E-501", "Booked", "Neha Verma", "Commercial suite allotment approved for Jain Corp LLP."],
            ["16 Dec · 05:22 PM", "A-1002", "Released", "Admin / Owner", "Expired hold released back to Promoter Available pool."],
            ["16 Dec · 11:30 AM", "D-604", "Blocked", "Admin / Owner", "Marked as Refuge / Safety holdback."]
          ].map((row) => <tr key={row[0] + row[1]}><td>{row[0]}</td><td><b className="unit-link">{row[1]}</b></td><td><span className={`status-pill ${row[2] === "Booked" ? "booked" : row[2] === "Released" ? "available" : row[2] === "Blocked" ? "blocked" : "hold"}`}>{row[2]}</span></td><td>{row[3]}</td><td>{row[4]}</td></tr>)}
        </tbody></table></div>
      </section>

      {modal === "bulk" && <div className="inv-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal("")}><div className="inv-modal">
        <div className="inv-modal-header"><h2>Bulk Price Revision <small>(Unsold Units Only)</small></h2><button onClick={() => setModal("")}>×</button></div>
        <div className="inv-modal-body">
          <div className="bulk-form-grid"><label>Tower<select><option>All Towers</option>{towers.map((t) => <option key={t}>Tower {t}</option>)}</select></label><label>Floor From<input type="number" defaultValue="1" /></label><label>Floor To<input type="number" defaultValue="20" /></label><label>Adjustment Type<select><option>+ ₹ / sq ft</option><option>- ₹ / sq ft</option><option>+ %</option><option>- %</option></select></label></div>
          <label>Adjustment Value<input type="number" value={bulkRate} onChange={(e) => setBulkRate(e.target.value)} /></label>
          <div className="impact-preview"><div><small>LIVE IMPACT PREVIEW</small><b>43 unsold units affected</b></div><div><small>Portfolio Value Delta</small><strong>+₹0.90 Cr</strong></div></div>
          <table className="preview-table"><thead><tr><th>UNIT</th><th>BEFORE</th><th>AFTER</th></tr></thead><tbody>{[["A-1202", 7250], ["A-1203", 7200], ["A-1204", 7050], ["A-1102", 7150]].map(([id, rate]) => <tr key={id}><td>{id}</td><td>₹{rate.toLocaleString("en-IN")}/sf</td><td className="positive">₹{(rate + Number(bulkRate || 0)).toLocaleString("en-IN")}/sf</td></tr>)}</tbody></table>
        </div>
        <div className="inv-modal-footer"><button className="inv-btn secondary" onClick={() => setModal("")}>Cancel</button><button className="inv-btn primary" onClick={applyBulkPrice}>Apply Price Revision</button></div>
      </div></div>}

      {modal === "add" && <div className="inv-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal("")}><div className="inv-modal add-unit-modal">
        <div className="inv-modal-header"><h2>Add New Inventory Unit</h2><button onClick={() => setModal("")}>×</button></div>
        <div className="inv-modal-body add-unit-grid">
          <label>Project<select value={newUnit.project} onChange={(e) => setNewUnit({ ...newUnit, project: e.target.value })}><option>Skyline Residency</option><option>Emerald Heights Phase 2</option><option>Horizon Business Park</option></select></label>
          <label>Tower<select value={newUnit.tower} onChange={(e) => setNewUnit({ ...newUnit, tower: e.target.value })}>{towers.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label>Floor<input type="number" value={newUnit.floor} onChange={(e) => setNewUnit({ ...newUnit, floor: e.target.value })} /></label>
          <label>Unit No *<input placeholder="e.g. A-1301" value={newUnit.id} onChange={(e) => setNewUnit({ ...newUnit, id: e.target.value })} /></label>
          <label>Config<select value={newUnit.config} onChange={(e) => setNewUnit({ ...newUnit, config: e.target.value })}><option>2 BHK</option><option>3 BHK</option><option>4 BHK</option><option>Suite</option></select></label>
          <label>Carpet Area<input type="number" value={newUnit.area} onChange={(e) => setNewUnit({ ...newUnit, area: e.target.value })} /></label>
          <label>Facing<select value={newUnit.facing} onChange={(e) => setNewUnit({ ...newUnit, facing: e.target.value })}><option>East</option><option>West</option><option>North</option><option>Corner / Park</option></select></label>
          <label>Base Rate<input type="number" value={newUnit.rate} onChange={(e) => setNewUnit({ ...newUnit, rate: e.target.value })} /></label>
          <label>Quota<select value={newUnit.quota} onChange={(e) => setNewUnit({ ...newUnit, quota: e.target.value })}><option>Promoter</option><option>Landowner</option><option>Refuge</option></select></label>
          <label>Status<select value={newUnit.status} onChange={(e) => setNewUnit({ ...newUnit, status: e.target.value })}><option>Available</option><option>Hold</option><option>Blocked</option><option>Booked</option></select></label>
        </div>
        <div className="inv-modal-footer"><button className="inv-btn secondary" onClick={() => setModal("")}>Cancel</button><button className="inv-btn primary" onClick={addUnit}>Add Unit</button></div>
      </div></div>}

      {drawerUnit && <div className="inv-drawer-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setDrawerUnit(null)}><aside className="inventory-drawer">
        <div className="drawer-header"><div className="drawer-title-row"><div><h2>{drawerUnit.id} <span className={`status-pill ${statusClass(drawerUnit.status)}`}>{drawerUnit.status}</span></h2><p>Skyline Residency · Tower {drawerUnit.tower} · Floor {drawerUnit.floor}</p></div><button onClick={() => setDrawerUnit(null)}>×</button></div><div className="drawer-value"><small>ESTIMATED ALL-IN VALUE</small><strong>{drawerUnit.price}</strong></div></div>
        <div className="drawer-tabs">{["Overview", "Cost Sheet", "Activity (1)"].map((tab) => <button key={tab} className={drawerTab === tab ? "active" : ""} onClick={() => setDrawerTab(tab)}>{tab}</button>)}</div>
        <div className="drawer-content">
          {drawerTab === "Overview" && <>
            <div className="unit-metadata">{[["CONFIG", drawerUnit.config], ["FACING", drawerUnit.facing], ["CARPET AREA", `${drawerUnit.area} sq ft`], ["SALEABLE AREA", "1,640 sq ft"], ["BASE RATE", `₹${drawerUnit.rate.toLocaleString("en-IN")} / sf`], ["DAYS UNSOLD", "42 days"], ["CONSTRUCTION", drawerUnit.construction], ["RERA TAG", "Confirm RERA"]].map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}</div>
            {drawerUnit.status === "Hold" && <div className="hold-detail-box"><b>HOLD DETAILS</b><strong>Meera Deshmukh</strong><span>+91 98930 11284 · Exec: Rohan Kulkarni</span><span>Token: ₹1,00,000</span></div>}
            <h3>Quick Status Actions</h3><div className="drawer-action-grid">
              <button className="hold-action" onClick={() => updateStatus(drawerUnit.id, "Hold")}>Place Hold</button><button className="book-action" onClick={() => updateStatus(drawerUnit.id, "Booked")}>Book Unit</button><button onClick={() => updateStatus(drawerUnit.id, "Available")}>Mark Available</button><button onClick={() => updateStatus(drawerUnit.id, "Blocked")}>Block Unit</button>
            </div>
            {drawerUnit.status === "Hold" && <button className="extend-hold" onClick={() => notify("Hold extended by 48 hours")}>Extend Hold +48h (3h left)</button>}
            <button className="whatsapp-summary" onClick={() => { navigator.clipboard?.writeText(`${drawerUnit.id} · ${drawerUnit.config} · ${drawerUnit.price} · ${drawerUnit.status}`); notify("Unit summary copied"); }}>Copy WhatsApp Unit Summary</button>
          </>}
          {drawerTab === "Cost Sheet" && <>
            <div className="cost-input-grid"><label>BASE RATE (₹/SF)<input type="number" value={baseRate} onChange={(e) => setBaseRate(Number(e.target.value))} /></label><label>PARKING SLOTS<input type="number" min="0" value={parking} onChange={(e) => setParking(Number(e.target.value))} /></label><label>DISCOUNT %<input type="number" min="0" max="5" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} /></label><label>GST %<input value="5% (Under Const.)" readOnly /></label></div>
            <div className="cost-breakdown"><h3>Itemized Breakdown</h3><div><span>Basic Value (2280 sf)</span><b>₹{costBasic.toLocaleString("en-IN")}</b></div><div><span>Floor Rise + PLC + Parking + Club</span><b>₹{costExtras.toLocaleString("en-IN")}</b></div><div><span>Discount ({discount}%)</span><b className="positive">-₹{costDiscount.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</b></div><div className="agreement-row"><strong>Agreement Value</strong><strong>₹{agreement.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</strong></div><div><span>GST (5%) + Stamp Duty (6%)</span><b>₹{(agreement * .11).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</b></div></div>
            <div className="grand-total"><span>Grand All-In Estimate</span><strong>₹{grandTotal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}</strong></div>
            <h3>CLP PAYMENT SCHEDULE</h3>{[["Booking (10%)", .1], ["Plinth (15%)", .15], ["Slab 5 (20%)", .2], ["Brickwork & MEP (30%)", .3], ["Possession (25%)", .25]].map(([label, pct]) => <div className="payment-row" key={label}><span>{label}</span><b>₹{(grandTotal * pct).toLocaleString("en-IN", { maximumFractionDigits: 0 })}</b></div>)}
          </>}
          {drawerTab === "Activity (1)" && <div className="drawer-activity"><b>Unit activity</b><p>Latest status: {drawerUnit.status}</p><small>Inventory record · December 2026</small></div>}
        </div>
      </aside></div>}

      {toast && <div className="inventory-toast">✓ {toast}</div>}
    </div>
  );
}
