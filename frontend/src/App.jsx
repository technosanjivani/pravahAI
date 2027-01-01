import SimBasedCallingPage from "./pages/SimBasedCallingPage";
import SettingsPage from "./SettingsPage";
import AIMonitoringPage from "./AIMonitoringPage";
import PlansPricingPage from "./PlansPricingPage";
import AttendanceFieldPage from "./AttendanceFieldPage";
import TeamHierarchyPage from "./TeamHierarchyPage";
import AICallingPage from "./AICallingPage";
import ChannelPartnersPage from "./ChannelPartnersPage";
import ConstructionPage from "./ConstructionPage";
import InventoryPage from "./InventoryPage";
import LeadsPage from "./LeadsPage";
import React, { useMemo, useState } from "react";
import "./App.css";

/* =========================================================
   SAMVIX AI — REAL ESTATE OPERATING PLATFORM
   Dashboard UI | React + CSS | Demo Data
========================================================= */

const NAVIGATION = [
  {
    group: "COMMAND",
    items: [{ label: "Dashboard", icon: "▦" }],
  },
  {
    group: "MANAGE",
    items: [
      { label: "Leads & Pre-Sales", icon: "♧" },
      { label: "Inventory", icon: "▤" },
      { label: "Sales & Post-Sales", icon: "▣" },
      { label: "Construction", icon: "▥" },
      { label: "Channel Partners", icon: "♙" },
    ],
  },
  {
  group: "AUTOMATE & AI",
  items: [
    { label: "SIM-Based Calling", icon: "📞", badge: "LIVE" },
    { label: "AI Calling Automation", icon: "◉" },
    { label: "AI Monitoring & Reports", icon: "◌" },
    ],
  },
  {
    group: "ORGANIZATION",
    items: [
      { label: "Team & Hierarchy", icon: "♧" },
      { label: "Attendance & Field", icon: "◷" },
    ],
  },
  {
    group: "SYSTEM",
    items: [
      { label: "Plans & Pricing", icon: "◇" },
      { label: "Settings", icon: "⚙" },
    ],
  },
];

const KPI_DATA = [
  {
    label: "TOTAL COLLECTIONS",
    value: "₹18.6 Cr",
    change: "+12.4%",
    icon: "₹",
    color: "mint",
  },
  {
    label: "QUALIFIED LEADS",
    value: "1,428",
    change: "+8.2%",
    icon: "♧",
    color: "blue",
  },
  {
    label: "SITE VISITS",
    value: "314",
    change: "+14.7%",
    icon: "▣",
    color: "coral",
  },
  {
    label: "CONSTRUCTION PROGRESS",
    value: "68.4%",
    change: "On Track",
    icon: "▥",
    color: "amber",
  },
];

const TOWERS = [
  {
    tower: "Tower A",
    project: "Skyline Residency",
    floor: "Floor 15 / 16 · Terrace Slab",
    engineer: "R. Joshi",
    contractor: "Apex Infra",
    progress: 88,
    milestone: "Parapet & Waterproofing",
    qc: "Approved",
    status: "success",
  },
  {
    tower: "Tower B",
    project: "Skyline Residency",
    floor: "Floor 14 / 16 · Slab Pour",
    engineer: "S. Kulkarni",
    contractor: "BuildCorp",
    progress: 74,
    milestone: "14th Slab Cube Test (7-day)",
    qc: "On Track",
    status: "info",
  },
  {
    tower: "Tower C",
    project: "Emerald Heights Phase 2",
    floor: "Floor 7 / 10 · Brickwork",
    engineer: "A. Verma",
    contractor: "Sterling EPC",
    progress: 62,
    milestone: "Floor 8 Shuttering",
    qc: "Pending QC",
    status: "warning",
  },
  {
    tower: "Tower D",
    project: "Emerald Heights Phase 2",
    floor: "Floor 4 / 10 · RCC Columns",
    engineer: "M. Patel",
    contractor: "Sterling EPC",
    progress: 52,
    milestone: "Floor 5 Slab Shuttering",
    qc: "Material Low",
    status: "danger",
  },
  {
    tower: "Tower E",
    project: "Horizon Business Park",
    floor: "Floor 5 / 6 · Glass Facade Prep",
    engineer: "K. Nair",
    contractor: "Horizon Civil",
    progress: 71,
    milestone: "ACP Cladding Brackets",
    qc: "Approved",
    status: "success",
  },
  {
    tower: "Tower F",
    project: "Horizon Business Park",
    floor: "Floor 4 / 6 · MEP Rough-in",
    engineer: "D. Rao",
    contractor: "Horizon Civil",
    progress: 65,
    milestone: "HVAC Ducting Fl 3–4",
    qc: "On Track",
    status: "info",
  },
];

const STAGES = [
  { name: "Excavation & Foundation", value: 100, status: "Completed", type: "success" },
  { name: "RCC Structure & Slabs", value: 78, status: "In Progress", type: "info" },
  { name: "Brickwork & Masonry", value: 64, status: "In Progress", type: "info" },
  { name: "Plaster & Flooring", value: 46, status: "In Progress", type: "warning" },
  { name: "MEP (Electrical & Plumbing)", value: 38, status: "Needs Attention", type: "danger" },
  { name: "Painting & Finishing", value: 22, status: "Upcoming", type: "neutral" },
];

const FOLLOWUPS = [
  {
    initials: "AS",
    name: "Aarav Sharma",
    phone: "+91 98260 44120 · Indore",
    date: "18 Dec 2026",
    time: "10:30 AM",
    project: "Skyline Residency · Tower B · 3BHK",
    type: "Site Visit",
    status: "Confirmed",
    color: "coral",
  },
  {
    initials: "MD",
    name: "Meera Deshmukh",
    phone: "+91 98930 11284 · Pune",
    date: "18 Dec 2026",
    time: "11:45 AM",
    project: "Emerald Heights · Tower C · 2BHK",
    type: "AI Call Follow-up",
    status: "Pending",
    color: "pink",
  },
  {
    initials: "SJ",
    name: "Siddharth Jain",
    phone: "+91 94250 77812 · Indore",
    date: "18 Dec 2026",
    time: "02:00 PM",
    project: "Horizon Business Park · Suite 402",
    type: "Negotiation",
    status: "Confirmed",
    color: "blue",
  },
  {
    initials: "AG",
    name: "Ananya Gupta",
    phone: "+91 97555 20341 · Bhopal",
    date: "18 Dec 2026",
    time: "03:30 PM",
    project: "Skyline Residency · Tower A · 4BHK",
    type: "WhatsApp",
    status: "Rescheduled",
    color: "indigo",
  },
  {
    initials: "RT",
    name: "Rajesh Tiwari",
    phone: "+91 98272 65093 · Indore",
    date: "18 Dec 2026",
    time: "05:00 PM",
    project: "Emerald Heights · Tower D · 3BHK",
    type: "Site Visit",
    status: "Confirmed",
    color: "mint",
  },
];

const ACTIVITIES = [
  {
    title: "AI Call Completed — Hot Lead",
    description:
      "Aarav Sharma confirmed a Saturday 10:30 AM site visit for Skyline Residency Tower B.",
    time: "12 mins ago",
    color: "success",
  },
  {
    title: "Tower B 14th Slab QC Passed",
    description:
      "Structural engineer signed off with zero honeycombing; 7-day cube test scheduled.",
    time: "48 mins ago",
    color: "info",
  },
  {
    title: "Site Visit Rescheduled via WhatsApp",
    description:
      "Ananya Gupta requested a live video walkthrough before finalizing visit slot.",
    time: "2 hours ago",
    color: "warning",
  },
  {
    title: "CP Commission Invoice Verified",
    description:
      "Apex Realty Desk brokerage invoice cleared for 3 confirmed Q4 bookings.",
    time: "5 hours ago",
    color: "indigo",
  },
  {
    title: "Payment Milestone Received",
    description:
      "₹32.5 L NEFT tranche received against Skyline Residency A-1104 demand letter.",
    time: "Yesterday",
    color: "danger",
  },
];

const BOOKINGS = [
  {
    ref: "BK-5014",
    buyer: "Aarav Sharma",
    project: "Skyline Residency · B-802",
    total: "₹1,25,00,000",
    paid: "₹92,00,000",
    due: "₹33,00,000",
    status: "In Progress",
  },
  {
    ref: "BK-5015",
    buyer: "Kavita Menon",
    project: "Skyline Residency · A-1104",
    total: "₹1,68,00,000",
    paid: "₹1,68,00,000",
    due: "₹0",
    status: "Completed",
  },
  {
    ref: "BK-5016",
    buyer: "Siddharth Jain",
    project: "Horizon Park · Suite 402",
    total: "₹2,15,00,000",
    paid: "₹85,00,000",
    due: "₹1,30,00,000",
    status: "Open",
  },
  {
    ref: "BK-5017",
    buyer: "Gaurav Bansal",
    project: "Emerald Heights · D-401",
    total: "₹86,00,000",
    paid: "₹25,00,000",
    due: "₹61,00,000",
    status: "On Hold",
  },
  {
    ref: "BK-5018",
    buyer: "Manish Maheshwari",
    project: "Emerald Heights · C-702",
    total: "₹1,08,00,000",
    paid: "₹64,00,000",
    due: "₹44,00,000",
    status: "In Progress",
  },
];

const MONTHLY_SALES = [
  { month: "Jul", bookings: 1.7, collections: 1.2 },
  { month: "Aug", bookings: 2.1, collections: 1.5 },
  { month: "Sep", bookings: 1.8, collections: 1.7 },
  { month: "Oct", bookings: 2.5, collections: 1.9 },
  { month: "Nov", bookings: 2.2, collections: 2.0 },
  { month: "Dec", bookings: 2.8, collections: 2.4 },
];

/* =========================================================
   REUSABLE COMPONENTS
========================================================= */

function Icon({ children, className = "" }) {
  return <span className={`app-icon ${className}`}>{children}</span>;
}

function StatusBadge({ children, type = "info" }) {
  const normalized = String(type).toLowerCase().replaceAll(" ", "-");
  return <span className={`status-badge ${normalized}`}>{children}</span>;
}

function CardHeader({ title, subtitle, action }) {
  return (
    <div className="card-header">
      <div>
        <h3>{title}</h3>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action && <div className="card-header-action">{action}</div>}
    </div>
  );
}

function ProgressBar({ value, color = "blue" }) {
  return (
    <div className="progress-track">
      <div
        className={`progress-fill ${color}`}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

function MiniStat({ label, value, change }) {
  return (
    <div className="velocity-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{change}</small>
    </div>
  );
}

function Donut({ value, color, label, count }) {
  return (
    <div className="donut-item">
      <div
        className="donut-chart"
        style={{
          "--donut-value": `${value}%`,
          "--donut-color": color,
        }}
      >
        <div className="donut-inner">
          <strong>{value}%</strong>
        </div>
      </div>
      <strong className="donut-label">{label}</strong>
      <span className="donut-count">{count}</span>
    </div>
  );
}

function Sparkline({ color = "#00C292" }) {
  return (
    <svg className="sparkline" viewBox="0 0 150 42" preserveAspectRatio="none">
      <path
        d="M0 34 C15 28 18 32 30 24 S48 29 60 17 S80 23 92 12 S112 20 125 8 S140 13 150 3"
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M0 34 C15 28 18 32 30 24 S48 29 60 17 S80 23 92 12 S112 20 125 8 S140 13 150 3 L150 42 L0 42Z"
        fill={color}
        opacity=".10"
      />
    </svg>
  );
}

function SalesLineChart() {
  return (
    <div className="sales-chart">
      <div className="chart-y-labels">
        <span>315</span>
        <span>236</span>
        <span>157</span>
        <span>79</span>
        <span>0</span>
      </div>

      <svg viewBox="0 0 650 220" className="line-chart" preserveAspectRatio="none">
        {[20, 65, 110, 155, 200].map((y) => (
          <line
            key={y}
            x1="0"
            y1={y}
            x2="650"
            y2={y}
            stroke="#E8EDF4"
            strokeDasharray="4 5"
          />
        ))}

        <path
          d="M0 165 C50 155 70 125 130 140 S210 85 260 105 S350 55 390 82 S470 38 520 65 S600 20 650 30"
          fill="none"
          stroke="#2563EB"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M0 185 C50 175 80 165 130 170 S210 135 260 150 S350 115 390 125 S470 95 520 110 S600 75 650 85"
          fill="none"
          stroke="#00C292"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M0 200 C50 190 80 185 130 190 S210 160 260 175 S350 140 390 155 S470 125 520 140 S600 105 650 120"
          fill="none"
          stroke="#F43F5E"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>

      <div className="chart-x-labels">
        {["Wk 1", "Wk 1.5", "Wk 2", "Wk 2.5", "Wk 3", "Wk 4"].map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </div>
  );
}

function TowerBars({ onSelect }) {
  return (
    <div className="tower-bars">
      {TOWERS.map((tower) => (
        <button
          className="tower-bar-item"
          key={tower.tower}
          onClick={() => onSelect(tower)}
          title={`${tower.tower}: ${tower.progress}%`}
        >
          <div className="tower-bar-values">
            <span style={{ height: `${tower.progress}%` }} />
            <span style={{ height: "92%" }} />
          </div>
          <strong>{tower.progress}%</strong>
          <small>{tower.tower.replace("Tower ", "")}</small>
        </button>
      ))}
    </div>
  );
}

function MonthlyBarChart() {
  return (
    <div className="monthly-chart">
      <div className="monthly-y-labels">
        <span>₹3 Cr</span>
        <span>₹2 Cr</span>
        <span>₹1 Cr</span>
        <span>₹0</span>
      </div>
      <div className="monthly-bars">
        {MONTHLY_SALES.map((item) => (
          <div className="monthly-bar-group" key={item.month}>
            <div className="monthly-bar-pair">
              <span
                className="monthly-bar bookings"
                style={{ height: `${(item.bookings / 3) * 100}%` }}
                title={`Bookings ₹${item.bookings} Cr`}
              />
              <span
                className="monthly-bar collections"
                style={{ height: `${(item.collections / 3) * 100}%` }}
                title={`Collections ₹${item.collections} Cr`}
              />
            </div>
            <small>{item.month}</small>
          </div>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
   MAIN APP
========================================================= */

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [segment, setSegment] = useState("Developer");
  const [search, setSearch] = useState("");
  const [period, setPeriod] = useState("Monthly");
  const [projectFilter, setProjectFilter] = useState("All Projects");
  const [showAllFollowups, setShowAllFollowups] = useState(false);
  const [selectedTower, setSelectedTower] = useState(null);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [toast, setToast] = useState("");

  const filteredTowers = useMemo(() => {
    return TOWERS.filter((tower) => {
      const matchesProject =
        projectFilter === "All Projects" || tower.project === projectFilter;
      const matchesSearch =
        !search ||
        `${tower.tower} ${tower.project} ${tower.engineer}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesProject && matchesSearch;
    });
  }, [projectFilter, search]);

  const filteredBookings = useMemo(() => {
    return BOOKINGS.filter((booking) =>
      `${booking.ref} ${booking.buyer} ${booking.project}`
        .toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [search]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const downloadCSV = () => {
    const header = [
      "Booking Ref",
      "Buyer",
      "Project",
      "Total Value",
      "Paid",
      "Due",
      "Status",
    ];

    const rows = BOOKINGS.map((item) => [
      item.ref,
      item.buyer,
      item.project,
      item.total,
      item.paid,
      item.due,
      item.status,
    ]);

    const csv = [header, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "samvix-bookings-report.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("CSV report downloaded successfully");
  };

  const openModule = (page) => {
    setActivePage(page);
    setShowNotifications(false);
  };

  const renderModulePage = () => {
    const descriptions = {
      "Leads & Pre-Sales": "Manage enquiries, lead qualification and follow-ups.",
      Inventory: "Track project inventory, units, availability and pricing.",
      "Sales & Post-Sales": "Manage bookings, collections and buyer payment journeys.",
      Construction: "Monitor tower progress, milestones and site execution.",
      "Channel Partners": "Manage channel partners, commissions and performance.",
      "AI Calling Automation": "Monitor AI calling activity, call outcomes and lead conversations.",
      "AI Monitoring & Reports": "Review AI performance, analytics and operational reports.",
      "Team & Hierarchy": "Manage team members, reporting structure and roles.",
      "Attendance & Field": "Track team attendance, field visits and check-ins.",
      "Plans & Pricing": "Review your current subscription and available plans.",
      Settings: "Configure workspace preferences and account settings.",
    };

    return (
      <div className="module-placeholder">
        <div className="module-placeholder-icon">▦</div>
        <span className="eyebrow">SAMVIX AI WORKSPACE</span>
        <h2>{activePage}</h2>
        <p>{descriptions[activePage] || "Workspace module"}</p>
        <div className="module-placeholder-note">
          <strong>Module preview</strong>
          <span>
            This section is part of the dashboard navigation. Its detailed
            workflow can be connected to the original platform data and APIs.
          </span>
        </div>
        <button className="primary-button" onClick={() => openModule("Dashboard")}>
          ← Back to Dashboard
        </button>
      </div>
    );
  };

  return (
    <div className={`samvix-app ${darkMode ? "dark-mode" : ""}`}>
      {/* SIDEBAR */}
      <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
        <div className="brand-area">
          <div className="brand-logo">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M3 20h18M5 20V8l7-5 7 5v12M9 20v-6h6v6M9 9h.01M15 9h.01"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          {!collapsed && (
            <div className="brand-copy">
              <strong>Samvix AI</strong>
              <span>REAL ESTATE OS</span>
            </div>
          )}
          <button
            className="sidebar-collapse"
            onClick={() => setCollapsed(!collapsed)}
            title="Toggle sidebar"
          >
            {collapsed ? "»" : "«"}
          </button>
        </div>

        <nav className="sidebar-navigation">
          {NAVIGATION.map((group) => (
            <div className="nav-group" key={group.group}>
              {!collapsed && <div className="nav-group-title">{group.group}</div>}
              {group.items.map((item) => (
  <button
    key={item.label}
    className={`nav-item ${
      activePage === item.label ? "active" : ""
    }`}
    onClick={() => openModule(item.label)}
    title={collapsed ? item.label : ""}
  >
    <Icon>{item.icon}</Icon>

    {!collapsed && (
      <>
        <span>{item.label}</span>

        {item.badge && (
          <span className="nav-live-badge">
            {item.badge}
          </span>
        )}
      </>
    )}
  </button>
))}
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div className="sidebar-plan">
            <span className="plan-label">ACTIVE PLAN</span>
            <div className="plan-details">
              <strong>Developer · Advanced</strong>
              <button onClick={() => openModule("Plans & Pricing")}>Plans ↗</button>
            </div>
          </div>
        )}
        <div className="sidebar-footer">
          {!collapsed && <span>© 2026 Samvix AI</span>}
        </div>
      </aside>

      {/* MAIN AREA */}
      <main className="main-area">
        {/* TOP NAVBAR */}
        <header className="top-navbar">
          <div className="welcome-block">
            <h1>Hi, Welcome back!</h1>
            <p>Samvix AI · Real Estate Developer Workspace</p>
          </div>

          <div className="navbar-actions">
            <div className="global-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search projects, leads, towers..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  ×
                </button>
              )}
            </div>

            <div className="segment-switcher">
              {["Developer", "Mandate", "CP"].map((item) => (
                <button
                  key={item}
                  className={segment === item ? "selected" : ""}
                  onClick={() => {
                    setSegment(item);
                    notify(`${item} workspace selected`);
                  }}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="notification-wrap">
              <button
                className="navbar-icon-button notification-button"
                onClick={() => setShowNotifications(!showNotifications)}
                aria-label="Notifications"
              >
                ♧<i />
              </button>
              {showNotifications && (
                <div className="notification-popover">
                  <strong>Notifications</strong>
                  <p>New AI call completed for Aarav Sharma.</p>
                  <p>Tower B slab QC has been passed.</p>
                  <p>One payment milestone received.</p>
                </div>
              )}
            </div>

            <button
              className="navbar-icon-button"
              onClick={() => setDarkMode(!darkMode)}
              title="Toggle theme"
            >
              {darkMode ? "☀" : "☾"}
            </button>

            <button className="profile-pill" onClick={() => openModule("Settings")}>
              <span className="profile-avatar">AD</span>
              <span>Admin</span>
              <small>⌄</small>
            </button>
          </div>
        </header>

        {activePage === "Dashboard" ? (
          <div className="dashboard-content">
            {/* KPI CARDS */}
            <section className="kpi-grid">
              {KPI_DATA.map((item) => (
                <div className={`kpi-card ${item.color}`} key={item.label}>
                  <div className="kpi-top">
                    <span className="kpi-icon">{item.icon}</span>
                    <span className="kpi-change">{item.change}</span>
                  </div>
                  <div className="kpi-label">{item.label}</div>
                  <div className="kpi-value">{item.value}</div>
                </div>
              ))}
            </section>

            {/* SALES VELOCITY + SIDE METRICS */}
            <section className="overview-grid">
              <div className="panel velocity-panel">
                <CardHeader
                  title="Sales & Lead Velocity"
                  subtitle="Current month breakdown"
                  action={
                    <select
                      value={period}
                      onChange={(event) => setPeriod(event.target.value)}
                      className="select-control"
                    >
                      <option>Monthly</option>
                      <option>Weekly</option>
                      <option>Yearly</option>
                    </select>
                  }
                />

                <div className="velocity-stats">
                  <MiniStat label="Pipeline Value" value="₹14.8 Cr" change="+12.4%" />
                  <MiniStat label="New Leads" value="1,428" change="+8.2%" />
                  <MiniStat label="Site Visits" value="314" change="+14.7%" />
                  <MiniStat label="Bookings" value="76" change="+16.9%" />
                </div>

                <div className="chart-legend">
                  <span><i className="legend-dot blue-dot" /> Leads</span>
                  <span><i className="legend-dot mint-dot" /> Site Visits</span>
                  <span><i className="legend-dot coral-dot" /> Bookings</span>
                </div>
                <SalesLineChart />
              </div>

              <div className="side-metrics">
                <div className="mini-metric-grid">
                  <div className="panel mini-metric">
                    <span className="metric-title">Active Team</span>
                    <strong>42</strong>
                    <small className="positive-text">● 94% Check-in</small>
                    <Sparkline />
                  </div>
                  <div className="panel mini-metric">
                    <span className="metric-title">AI Qualified</span>
                    <strong>86.4%</strong>
                    <small className="blue-text">↑ +4.8%</small>
                    <Sparkline color="#2563EB" />
                  </div>
                </div>

                <div className="panel engagement-panel">
                  <CardHeader
                    title="Engagement Channels"
                    subtitle="Offline walk-ins & field team vs digital & AI outreach."
                  />
                  <div className="donut-grid">
                    <Donut value={64} color="#F59E0B" label="OFFLINE" count="1,420" />
                    <Donut value={78} color="#2563EB" label="ONLINE / AI" count="2,840" />
                  </div>
                </div>
              </div>
            </section>

            {/* CONSTRUCTION DETAILS */}
            <section className="panel construction-panel">
              <CardHeader
                title="Construction Details & Progress"
                subtitle="Live overview of site execution and project milestones"
                action={
                  <div className="construction-actions">
                    <StatusBadge type="info">Live Site Tracking · Sample Data</StatusBadge>
                    <select
                      className="select-control"
                      value={projectFilter}
                      onChange={(event) => setProjectFilter(event.target.value)}
                    >
                      <option>All Projects</option>
                      <option>Skyline Residency</option>
                      <option>Emerald Heights Phase 2</option>
                      <option>Horizon Business Park</option>
                    </select>
                    <button
                      className="outline-button"
                      onClick={() => openModule("Construction")}
                    >
                      Open Full Module →
                    </button>
                  </div>
                }
              />

              <div className="construction-metrics">
                <div className="construction-metric">
                  <span>OVERALL COMPLETION</span>
                  <strong>68.4%</strong>
                  <small className="positive-text">↑ +2.4% vs last month</small>
                </div>
                <div className="construction-metric">
                  <span>ACTIVE TOWERS & SLABS</span>
                  <strong>6 Towers</strong>
                  <small>42 / 64 Slabs</small>
                </div>
                <div className="construction-metric">
                  <span>ON-SITE WORKFORCE TODAY</span>
                  <strong>348 Active</strong>
                  <small>Eng · Masons · MEP</small>
                </div>
                <div className="construction-metric">
                  <span>CONSTRUCTION BUDGET SPENT</span>
                  <strong>₹18.4 Cr / ₹26.2 Cr</strong>
                  <small className="blue-text">70.2% of budget</small>
                </div>
              </div>

              <div className="construction-charts">
                <div className="chart-card">
                  <div className="chart-card-heading">
                    <h4>Tower-wise Planned vs Actual</h4>
                    <div className="chart-legend compact">
                      <span><i className="legend-dot gray-dot" /> Plan</span>
                      <span><i className="legend-dot mint-dot" /> Actual</span>
                    </div>
                  </div>
                  <TowerBars onSelect={setSelectedTower} />
                </div>

                <div className="chart-card">
                  <div className="chart-card-heading">
                    <h4>Stage-wise Completion</h4>
                  </div>
                  <div className="stage-list">
                    {STAGES.map((stage) => (
                      <div className="stage-item" key={stage.name}>
                        <div className="stage-heading">
                          <span>{stage.name}</span>
                          <strong>{stage.value}%</strong>
                        </div>
                        <ProgressBar
                          value={stage.value}
                          color={
                            stage.type === "success"
                              ? "mint"
                              : stage.type === "warning"
                              ? "amber"
                              : stage.type === "danger"
                              ? "coral"
                              : stage.type === "neutral"
                              ? "gray"
                              : "blue"
                          }
                        />
                        <StatusBadge type={stage.type}>{stage.status}</StatusBadge>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="chart-card">
                  <div className="chart-card-heading">
                    <h4>Monthly Progress S-Curve</h4>
                    <StatusBadge type="success">+1.8% Ahead</StatusBadge>
                  </div>
                  <div className="scurve-legend">
                    <span><i className="legend-dot gray-dot" /> Planned</span>
                    <span><i className="legend-dot blue-dot" /> Actual</span>
                  </div>
                  <svg viewBox="0 0 380 220" className="scurve-chart">
                    {[25, 65, 105, 145, 185].map((y) => (
                      <line
                        key={y}
                        x1="25"
                        y1={y}
                        x2="365"
                        y2={y}
                        stroke="#E8EDF4"
                        strokeDasharray="4 4"
                      />
                    ))}
                    <path
                      d="M25 185 C70 178 90 165 125 145 S180 100 215 75 S285 45 365 25"
                      stroke="#94A3B8"
                      strokeWidth="2.5"
                      strokeDasharray="6 5"
                      fill="none"
                    />
                    <path
                      d="M25 185 C70 175 90 155 125 138 S180 92 215 68 S285 38 365 18 L365 185 L25 185Z"
                      fill="#2563EB"
                      opacity=".09"
                    />
                    <path
                      d="M25 185 C70 175 90 155 125 138 S180 92 215 68 S285 38 365 18"
                      stroke="#2563EB"
                      strokeWidth="3"
                      fill="none"
                      strokeLinecap="round"
                    />
                    {["Jan", "Mar", "May", "Jul", "Sep", "Nov"].map((month, index) => (
                      <text
                        key={month}
                        x={25 + index * 68}
                        y="207"
                        fill="#64748B"
                        fontSize="10"
                        textAnchor="middle"
                      >
                        {month}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              <div className="table-section">
                <div className="table-heading">
                  <h4>Tower-wise Progress Details</h4>
                  <span>{filteredTowers.length} towers</span>
                </div>
                <div className="table-scroll">
                  <table className="data-table tower-table">
                    <thead>
                      <tr>
                        <th>TOWER / WING</th>
                        <th>PROJECT</th>
                        <th>CURRENT FLOOR & SLAB STAGE</th>
                        <th>SITE ENGINEER / CONTRACTOR</th>
                        <th>COMPLETION</th>
                        <th>NEXT MILESTONE</th>
                        <th>MATERIAL / QC</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTowers.map((tower) => (
                        <tr
                          key={tower.tower}
                          onClick={() => setSelectedTower(tower)}
                          className="clickable-row"
                        >
                          <td><strong>{tower.tower}</strong></td>
                          <td>{tower.project}</td>
                          <td>{tower.floor}</td>
                          <td>
                            <strong>{tower.engineer}</strong>
                            <small>{tower.contractor}</small>
                          </td>
                          <td>
                            <div className="table-progress">
                              <strong>{tower.progress}%</strong>
                              <ProgressBar
                                value={tower.progress}
                                color={
                                  tower.progress >= 70
                                    ? "mint"
                                    : tower.progress >= 60
                                    ? "amber"
                                    : "coral"
                                }
                              />
                            </div>
                          </td>
                          <td>{tower.milestone}</td>
                          <td><StatusBadge type={tower.status}>{tower.qc}</StatusBadge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* FOLLOWUPS + RECENT ACTIVITY */}
            <section className="followup-grid">
              <div className="panel followup-panel">
                <CardHeader
                  title="Scheduled Follow-ups & Visits"
                  subtitle={`Showing ${showAllFollowups ? "5" : "5"} of 22 scheduled activities`}
                  action={
                    <select
                      className="select-control"
                      value={period}
                      onChange={(event) => setPeriod(event.target.value)}
                    >
                      <option>Monthly</option>
                      <option>Weekly</option>
                      <option>Yearly</option>
                    </select>
                  }
                />

                <div className="table-scroll">
                  <table className="data-table followup-table">
                    <thead>
                      <tr>
                        <th>LEAD</th>
                        <th>DATE & TIME</th>
                        <th>PROJECT / UNIT</th>
                        <th>TYPE</th>
                        <th>STATUS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {FOLLOWUPS.map((lead) => (
                        <tr
                          key={lead.initials}
                          className="clickable-row"
                          onClick={() => notify(`${lead.name} · ${lead.phone}`)}
                        >
                          <td>
                            <div className="lead-cell">
                              <span className={`lead-avatar ${lead.color}`}>
                                {lead.initials}
                              </span>
                              <div>
                                <strong>{lead.name}</strong>
                                <small>{lead.phone}</small>
                              </div>
                            </div>
                          </td>
                          <td>
                            <strong>{lead.date}</strong>
                            <small>{lead.time}</small>
                          </td>
                          <td>{lead.project}</td>
                          <td><StatusBadge type="info">{lead.type}</StatusBadge></td>
                          <td>
                            <StatusBadge
                              type={
                                lead.status === "Confirmed"
                                  ? "success"
                                  : "warning"
                              }
                            >
                              {lead.status}
                            </StatusBadge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="panel-bottom-action">
                  <button
                    className="primary-button"
                    onClick={() => setShowAllFollowups(true)}
                  >
                    View More (22 total) →
                  </button>
                </div>
              </div>

              <div className="panel activity-panel">
                <CardHeader
                  title="Recent Updates & AI Activity"
                  subtitle="Latest workspace activity"
                />
                <div className="activity-timeline">
                  {ACTIVITIES.map((activity, index) => (
                    <div className="activity-item" key={activity.title}>
                      <div className={`timeline-marker ${activity.color}`} />
                      <div className="activity-content">
                        <strong>{activity.title}</strong>
                        <p>{activity.description}</p>
                        <small>{activity.time}</small>
                      </div>
                      {index !== ACTIVITIES.length - 1 && (
                        <div className="timeline-line" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ANALYTICS */}
            <section className="analytics-grid">
              <div className="panel source-panel">
                <CardHeader
                  title="Lead Source Distribution"
                  subtitle="Qualified lead sources"
                />
                <div className="source-donut-wrap">
                  <div className="source-donut">
                    <div>
                      <strong>72%</strong>
                      <span>Qualified</span>
                    </div>
                  </div>
                </div>
                <div className="source-legend">
                  {[
                    ["Portals", "34%", "blue"],
                    ["CP", "28%", "mint"],
                    ["Ads", "22%", "amber"],
                    ["Walk-in", "16%", "coral"],
                  ].map(([name, value, color]) => (
                    <div key={name}>
                      <span><i className={`legend-dot ${color}-dot`} />{name}</span>
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
                <button
                  className="outline-button full-width"
                  onClick={() => openModule("Leads & Pre-Sales")}
                >
                  View More →
                </button>
              </div>

              <div className="panel monthly-sales-panel">
                <CardHeader
                  title="Monthly Sales & Bookings"
                  subtitle="Bookings Value vs Collections Received (Jul – Dec 2026)"
                />
                <div className="chart-legend">
                  <span><i className="legend-dot blue-dot" /> Bookings</span>
                  <span><i className="legend-dot sky-dot" /> Collections</span>
                </div>
                <MonthlyBarChart />
              </div>

              <div className="panel report-panel">
                <CardHeader
                  title="Sales Report Overview"
                  subtitle="Executive snapshot"
                />
                <p className="report-description">
                  Executive snapshot combining portal leads, scheduled site
                  visits, and closed bookings.
                </p>
                <div className="report-stats">
                  <div><span>Inquiries</span><strong>1,428</strong></div>
                  <div><span>Visits</span><strong>314</strong></div>
                  <div><span>Bookings</span><strong>76</strong></div>
                </div>
                <button
                  className="primary-button full-width"
                  onClick={() => openModule("AI Monitoring & Reports")}
                >
                  View Report →
                </button>
                <button className="outline-button full-width" onClick={downloadCSV}>
                  ⇩ Download CSV
                </button>
              </div>
            </section>

            {/* BOOKINGS TABLE */}
            <section className="panel bookings-panel">
              <CardHeader
                title="Open Bookings, Invoices & Demand Letters"
                subtitle="Click any row to open buyer booking details and payment timeline."
                action={<span className="booking-count">5 Records</span>}
              />
              <div className="table-scroll">
                <table className="data-table bookings-table">
                  <thead>
                    <tr>
                      <th>BOOKING / REF</th>
                      <th>BUYER NAME</th>
                      <th>PROJECT & UNIT</th>
                      <th>TOTAL VALUE</th>
                      <th>PAID / COLLECTED</th>
                      <th>DUE AMOUNT</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((booking) => (
                      <tr
                        key={booking.ref}
                        onClick={() => setSelectedBooking(booking)}
                        className="clickable-row"
                      >
                        <td><strong className="booking-ref">{booking.ref}</strong></td>
                        <td><strong>{booking.buyer}</strong></td>
                        <td>{booking.project}</td>
                        <td>{booking.total}</td>
                        <td><strong className="positive-text">{booking.paid}</strong></td>
                        <td>{booking.due}</td>
                        <td>
                          <StatusBadge
                            type={
                              booking.status === "Completed"
                                ? "success"
                                : booking.status === "Open"
                                ? "warning"
                                : booking.status === "On Hold"
                                ? "danger"
                                : "info"
                            }
                          >
                            {booking.status}
                          </StatusBadge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <footer className="dashboard-footer">
              Samvix AI UI Prototype · Illustrative demo data shown for design & workflow preview
            </footer>
          </div>
        ) : activePage === "Leads & Pre-Sales" ? (
          <LeadsPage />
        ) : activePage === "Inventory" ? (
          <InventoryPage />
        ) : activePage === "Construction" ? (
          <ConstructionPage />
        ) : activePage === "Channel Partners" ? (
          <ChannelPartnersPage />
        ) : activePage === "AI Calling Automation" ? (
          <AICallingPage />
        ) : activePage === "Team & Hierarchy" ? (
          <TeamHierarchyPage />
        ) : activePage === "Attendance & Field" ? (
          <AttendanceFieldPage />
        ) : activePage === "Plans & Pricing" ? (
          <PlansPricingPage />
        ) : activePage === "AI Monitoring & Reports" ? (
          <AIMonitoringPage />  
        ) : activePage === "Settings" ? (
          <SettingsPage />
        ) : activePage === "SIM-Based Calling" ? (
          <SimBasedCallingPage searchQuery={search} />
        ) : (
          <div className="dashboard-content">{renderModulePage()}</div>
        )}
      </main>

      {/* FLOATING CUSTOMIZER BUTTON */}
      <button
        className="floating-settings-button"
        onClick={() => setShowCustomizer(true)}
        title="Theme & Customizer"
      >
        ⚙
      </button>

      {/* CUSTOMIZER DRAWER */}
      {showCustomizer && (
        <div className="overlay" onClick={() => setShowCustomizer(false)}>
          <aside
            className="customizer-drawer"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="drawer-header">
              <div>
                <span className="eyebrow">WORKSPACE PREFERENCES</span>
                <h3>Theme & Customizer</h3>
              </div>
              <button onClick={() => setShowCustomizer(false)}>×</button>
            </div>

            <div className="drawer-section">
              <h4>Appearance</h4>
              <p>Switch between light and dark workspace modes.</p>
              <button
                className="outline-button full-width"
                onClick={() => setDarkMode(!darkMode)}
              >
                {darkMode ? "☀ Switch to Light Mode" : "☾ Switch to Dark Mode"}
              </button>
            </div>

            <div className="drawer-section">
              <h4>Workspace</h4>
              <p>Current workspace segment</p>
              <div className="drawer-segments">
                {["Developer", "Mandate", "CP"].map((item) => (
                  <button
                    key={item}
                    className={segment === item ? "selected" : ""}
                    onClick={() => setSegment(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="drawer-section">
              <h4>Dashboard preview</h4>
              <p>Current view uses illustrative sample data.</p>
              <StatusBadge type="success">Default preview</StatusBadge>
            </div>
          </aside>
        </div>
      )}

      {/* FOLLOW-UP MODAL */}
      {showAllFollowups && (
        <div className="overlay" onClick={() => setShowAllFollowups(false)}>
          <div className="detail-modal followup-modal" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span className="eyebrow">LEADS & PRE-SALES</span>
                <h3>All Scheduled Follow-ups</h3>
              </div>
              <button onClick={() => setShowAllFollowups(false)}>×</button>
            </div>
            <p className="modal-description">
              Follow-up preview. Five sample records are currently available.
            </p>
            {FOLLOWUPS.map((lead) => (
              <div className="modal-list-row" key={lead.initials}>
                <div className={`lead-avatar ${lead.color}`}>{lead.initials}</div>
                <div>
                  <strong>{lead.name}</strong>
                  <small>{lead.project}</small>
                  <small>{lead.date} · {lead.time}</small>
                </div>
                <StatusBadge type={lead.status === "Confirmed" ? "success" : "warning"}>
                  {lead.status}
                </StatusBadge>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TOWER INSPECTION MODAL */}
      {selectedTower && (
        <div className="overlay" onClick={() => setSelectedTower(null)}>
          <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span className="eyebrow">CONSTRUCTION · SITE DETAILS</span>
                <h3>{selectedTower.tower} Inspection</h3>
              </div>
              <button onClick={() => setSelectedTower(null)}>×</button>
            </div>
            <div className="detail-highlight">
              <span>Current completion</span>
              <strong>{selectedTower.progress}%</strong>
              <ProgressBar value={selectedTower.progress} color="blue" />
            </div>
            <div className="detail-information">
              <div><span>Project</span><strong>{selectedTower.project}</strong></div>
              <div><span>Current stage</span><strong>{selectedTower.floor}</strong></div>
              <div><span>Site engineer</span><strong>{selectedTower.engineer}</strong></div>
              <div><span>Contractor</span><strong>{selectedTower.contractor}</strong></div>
              <div><span>Next milestone</span><strong>{selectedTower.milestone}</strong></div>
              <div><span>Material / QC</span><strong>{selectedTower.qc}</strong></div>
            </div>
            <button className="primary-button full-width" onClick={() => setSelectedTower(null)}>
              Close Details
            </button>
          </div>
        </div>
      )}

      {/* BOOKING DETAILS MODAL */}
      {selectedBooking && (
        <div className="overlay" onClick={() => setSelectedBooking(null)}>
          <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-header">
              <div>
                <span className="eyebrow">BOOKING & PAYMENT DETAILS</span>
                <h3>{selectedBooking.ref}</h3>
              </div>
              <button onClick={() => setSelectedBooking(null)}>×</button>
            </div>
            <div className="booking-buyer">
              <span className="profile-avatar">BK</span>
              <div>
                <strong>{selectedBooking.buyer}</strong>
                <small>{selectedBooking.project}</small>
              </div>
            </div>
            <div className="detail-information">
              <div><span>Total property value</span><strong>{selectedBooking.total}</strong></div>
              <div><span>Paid / Collected</span><strong className="positive-text">{selectedBooking.paid}</strong></div>
              <div><span>Due amount</span><strong>{selectedBooking.due}</strong></div>
              <div><span>Booking status</span><StatusBadge type="info">{selectedBooking.status}</StatusBadge></div>
            </div>
            <div className="payment-timeline">
              <h4>Payment Timeline</h4>
              <div><i /> Booking record created <small>Sample record</small></div>
              <div><i /> Payment received <small>Illustrative payment data</small></div>
              <div><i /> Next demand milestone <small>Pending verification</small></div>
            </div>
            <button className="primary-button full-width" onClick={() => setSelectedBooking(null)}>
              Close Details
            </button>
          </div>
        </div>
      )}

      {toast && <div className="toast-message">{toast}</div>}
    </div>
  );
}
