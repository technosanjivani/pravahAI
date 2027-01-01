import { useMemo, useState } from "react";
import "./LeadsPage.css";

const owners = ["Priya Nair", "Rohan Kulkarni", "Neha Verma", "Vikram Singh", "Anjali Rao"];
const stages = ["New", "Contacted", "Qualified", "Site Visit", "Negotiation", "Booked", "Lost / Nurture"];
const sources = ["99acres", "MagicBricks", "Meta Ads", "Google Ads", "Channel Partner", "Walk-in"];

const initialLeads = [
  { id: 1, name: "Ananya Gupta", phone: "+91 97555 20341", city: "Bhopal", project: "Skyline Residency · 4 BHK", budget: "₹1.85 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Penthouse Reel", stage: "Qualified", priority: "Hot", score: 89, followup: "18 Dec 2026 · 03:30 PM", sla: "SLA Met", owner: "Vikram Singh" },
  { id: 2, name: "Harish Choudhary", phone: "+91 98260 33112", city: "Indore", project: "Horizon Business Park · Commercial Suite", budget: "₹1.45 Cr", requirement: "Investment", source: "Walk-in", campaign: "Site Direct", stage: "Qualified", priority: "Hot", score: 87, followup: "18 Dec 2026 · 08:45 AM", sla: "Overdue", owner: "Neha Verma" },
  { id: 3, name: "Amitabh Joshi", phone: "+91 94253 66201", city: "Indore", project: "Horizon Business Park · Commercial Suite", budget: "₹1.18 Cr", requirement: "Investment", source: "Meta Ads", campaign: "ROI Deck", stage: "Qualified", priority: "Warm", score: 74, followup: "21 Dec 2026 · 10:45 AM", sla: "SLA Met", owner: "Anjali Rao" },
  { id: 4, name: "Ritika Malhotra", phone: "+91 98264 77832", city: "Mumbai", project: "Skyline Residency · 4 BHK", budget: "₹2.45 Cr", requirement: "Luxury Indore", source: "Google Ads", campaign: "Luxury Indore", stage: "Qualified", priority: "Hot", score: 85, followup: "21 Dec 2026 · 03:15 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 5, name: "Shruti Deshpande", phone: "+91 98932 55671", city: "Pune", project: "Emerald Heights Phase 2 · 2 BHK", budget: "₹76 L", requirement: "Investment", source: "99acres", campaign: "Q4 Search", stage: "Qualified", priority: "Warm", score: 84, followup: "07 Dec 2026 · 02:30 PM", sla: "SLA Met", owner: "Anjali Rao" },
  { id: 6, name: "Nikhil Chatterjee", phone: "+91 99261 77812", city: "Indore", project: "Horizon Business Park · Commercial Suite", budget: "₹92 L", requirement: "End-Use", source: "Walk-in", campaign: "Site Direct", stage: "Qualified", priority: "Warm", score: 73, followup: "15 Dec 2026 · 11:20 AM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 7, name: "Aarav Sharma", phone: "+91 98260 44120", city: "Indore", project: "Skyline Residency · Tower B 3BHK", budget: "₹1.25 Cr", requirement: "End-Use", source: "99acres", campaign: "Q4 Search", stage: "Site Visit", priority: "Hot", score: 94, followup: "22 Dec 2026 · 11:00 AM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 8, name: "Meera Deshmukh", phone: "+91 98930 11284", city: "Indore", project: "Emerald Heights · Tower C 2BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "MagicBricks", campaign: "Property Search", stage: "Contacted", priority: "Warm", score: 82, followup: "23 Dec 2026 · 12:00 PM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 9, name: "Siddharth Jain", phone: "+91 94250 77812", city: "Bhopal", project: "Horizon Business Park · Suite 402", budget: "₹1.10 Cr", requirement: "Investment", source: "Google Ads", campaign: "Commercial Search", stage: "Negotiation", priority: "Hot", score: 91, followup: "24 Dec 2026 · 02:00 PM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 10, name: "Rajesh Tiwari", phone: "+91 98272 65093", city: "Indore", project: "Emerald Heights · Tower D 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Channel Partner", campaign: "Partner Referral", stage: "Booked", priority: "Warm", score: 88, followup: "26 Dec 2026 · 10:00 AM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 11, name: "Kavita Menon", phone: "+91 98201 33419", city: "Mumbai", project: "Skyline Residency · Tower A 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Lifestyle Reel", stage: "New", priority: "Hot", score: 80, followup: "27 Dec 2026 · 04:00 PM", sla: "Overdue", owner: "Rohan Kulkarni" },
  { id: 12, name: "Devendra Patidar", phone: "+91 98261 90412", city: "Indore", project: "Horizon Business Park · Unit 501", budget: "₹1.10 Cr", requirement: "Investment", source: "Walk-in", campaign: "Site Direct", stage: "Contacted", priority: "Warm", score: 76, followup: "27 Dec 2026 · 01:00 PM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 13, name: "Pooja Agarwal", phone: "+91 97520 44198", city: "Bhopal", project: "Skyline Residency · Tower B 2BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "MagicBricks", campaign: "Property Search", stage: "New", priority: "Hot", score: 83, followup: "28 Dec 2026 · 11:30 AM", sla: "Overdue", owner: "Vikram Singh" },
  { id: 14, name: "Manish Maheshwari", phone: "+91 98270 11890", city: "Indore", project: "Emerald Heights · Tower C 3BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "99acres", campaign: "Q4 Search", stage: "Site Visit", priority: "Warm", score: 79, followup: "28 Dec 2026 · 03:00 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 15, name: "Sneha Kulkarni", phone: "+91 99260 55410", city: "Pune", project: "Skyline Residency · Tower A 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Google Ads", campaign: "Search Campaign", stage: "Contacted", priority: "Warm", score: 72, followup: "29 Dec 2026 · 12:00 PM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 16, name: "Gaurav Bansal", phone: "+91 98931 20944", city: "Indore", project: "Emerald Heights · Tower D 2BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "99acres", campaign: "Q4 Search", stage: "Site Visit", priority: "Warm", score: 81, followup: "29 Dec 2026 · 02:30 PM", sla: "SLA Met", owner: "Vikram Singh" },
  { id: 17, name: "Nidhi Saxena", phone: "+91 97551 88920", city: "Bhopal", project: "Skyline Residency · Tower B 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Penthouse Reel", stage: "New", priority: "Hot", score: 86, followup: "30 Dec 2026 · 10:00 AM", sla: "Overdue", owner: "Rohan Kulkarni" },
  { id: 18, name: "Karan Malhotra", phone: "+91 98260 12340", city: "Mumbai", project: "Skyline Residency · Tower A 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Walk-in", campaign: "Site Direct", stage: "Booked", priority: "Warm", score: 90, followup: "30 Dec 2026 · 01:00 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 19, name: "Divya Chouhan", phone: "+91 97554 31209", city: "Indore", project: "Skyline Residency · Tower B 2BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "MagicBricks", campaign: "Property Search", stage: "Contacted", priority: "Warm", score: 75, followup: "30 Dec 2026 · 04:00 PM", sla: "SLA Met", owner: "Vikram Singh" },
  { id: 20, name: "Pranav Kulkarni", phone: "+91 98271 67432", city: "Pune", project: "Emerald Heights · Tower D 3BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "Channel Partner", campaign: "Partner Referral", stage: "Negotiation", priority: "Hot", score: 88, followup: "31 Dec 2026 · 11:00 AM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 21, name: "Aishwarya Rao", phone: "+91 98200 44312", city: "Mumbai", project: "Skyline Residency · Tower A 4BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Lifestyle Reel", stage: "Lost / Nurture", priority: "Warm", score: 68, followup: "02 Jan 2027 · 11:00 AM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 22, name: "Tanya Kapoor", phone: "+91 98265 11092", city: "Indore", project: "Emerald Heights · Tower C 3BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "Google Ads", campaign: "Search Campaign", stage: "New", priority: "Hot", score: 84, followup: "02 Jan 2027 · 12:00 PM", sla: "Overdue", owner: "Anjali Rao" },
  { id: 23, name: "Vivek Oberoiya", phone: "+91 98260 88711", city: "Indore", project: "Skyline Residency · Tower A 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "99acres", campaign: "Q4 Search", stage: "Site Visit", priority: "Warm", score: 78, followup: "03 Jan 2027 · 03:00 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 24, name: "Sonal Joshi", phone: "+91 98930 44229", city: "Bhopal", project: "Emerald Heights · Tower C 2BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "MagicBricks", campaign: "Property Search", stage: "Negotiation", priority: "Warm", score: 77, followup: "03 Jan 2027 · 04:00 PM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 25, name: "Rakesh Agrawal", phone: "+91 94250 11223", city: "Indore", project: "Horizon Business Park · Suite 102", budget: "₹1.10 Cr", requirement: "Investment", source: "Channel Partner", campaign: "Partner Referral", stage: "Booked", priority: "Hot", score: 92, followup: "04 Jan 2027 · 10:00 AM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 26, name: "Bhavna Mehta", phone: "+91 97555 90123", city: "Mumbai", project: "Skyline Residency · Tower B 4BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Penthouse Reel", stage: "Lost / Nurture", priority: "Warm", score: 65, followup: "05 Jan 2027 · 11:00 AM", sla: "SLA Met", owner: "Vikram Singh" },
  { id: 27, name: "Sameer Verma", phone: "+91 98272 44012", city: "Indore", project: "Emerald Heights · Tower D 3BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "Walk-in", campaign: "Site Direct", stage: "Booked", priority: "Warm", score: 90, followup: "05 Jan 2027 · 12:00 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 28, name: "Kriti Sharma", phone: "+91 98261 33409", city: "Pune", project: "Skyline Residency · Tower A 2BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "99acres", campaign: "Q4 Search", stage: "Site Visit", priority: "Warm", score: 79, followup: "06 Jan 2027 · 01:00 PM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 29, name: "Deepak Patni", phone: "+91 98931 55601", city: "Indore", project: "Horizon Business Park · Suite 502", budget: "₹1.10 Cr", requirement: "Investment", source: "Google Ads", campaign: "Commercial Search", stage: "Contacted", priority: "Warm", score: 74, followup: "06 Jan 2027 · 03:00 PM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 30, name: "Rashmi Dubey", phone: "+91 94253 77890", city: "Bhopal", project: "Emerald Heights · Tower C 2BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "MagicBricks", campaign: "Property Search", stage: "New", priority: "Hot", score: 81, followup: "07 Jan 2027 · 10:30 AM", sla: "Overdue", owner: "Anjali Rao" },
  { id: 31, name: "Arjun Sengupta", phone: "+91 97551 11290", city: "Mumbai", project: "Skyline Residency · Tower B 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Channel Partner", campaign: "Partner Referral", stage: "Site Visit", priority: "Warm", score: 83, followup: "07 Jan 2027 · 02:00 PM", sla: "SLA Met", owner: "Priya Nair" },
  { id: 32, name: "Neelam Bhatia", phone: "+91 98264 66701", city: "Indore", project: "Emerald Heights · Tower D 2BHK", budget: "₹1.10 Cr", requirement: "Investment", source: "99acres", campaign: "Q4 Search", stage: "Contacted", priority: "Warm", score: 72, followup: "08 Jan 2027 · 11:00 AM", sla: "SLA Met", owner: "Rohan Kulkarni" },
  { id: 33, name: "Piyush Kothari", phone: "+91 98270 99012", city: "Indore", project: "Horizon Business Park · Unit 301", budget: "₹1.10 Cr", requirement: "Investment", source: "Walk-in", campaign: "Site Direct", stage: "Booked", priority: "Warm", score: 89, followup: "08 Jan 2027 · 01:00 PM", sla: "SLA Met", owner: "Neha Verma" },
  { id: 34, name: "Monika Rathore", phone: "+91 99260 22318", city: "Indore", project: "Skyline Residency · Tower A 3BHK", budget: "₹1.10 Cr", requirement: "End-Use", source: "Meta Ads", campaign: "Lifestyle Reel", stage: "Site Visit", priority: "Warm", score: 80, followup: "09 Jan 2027 · 03:00 PM", sla: "SLA Met", owner: "Vikram Singh" },
];

const funnel = [
  ["New Inquiries", "1,428", "100%", "100", "#2563EB"],
  ["Contacted (<15m)", "1,234", "86%", "86", "#38BDF8"],
  ["Qualified (Budget + Loc)", "694", "49%", "49", "#6366F1"],
  ["Site Visit Scheduled", "314", "22%", "22", "#00C292"],
  ["Site Visit Completed", "198", "14%", "14", "#F59E0B"],
  ["Booking / Negotiation", "76", "5%", "5", "#F43F5E"],
];

const sourceStats = [
  ["99acres", 412, "52%", 98, "~3m 5s"],
  ["MagicBricks", 318, "48%", 71, "~4m 1s"],
  ["Meta Ads", 286, "39%", 54, "~4m 4s"],
  ["Google Ads", 194, "56%", 48, "~3m 3s"],
  ["Channel Partner", 142, "64%", 31, "~5m 1s"],
  ["Walk-in", 76, "71%", 12, "~1m 1s"],
];

const teamStats = [
  ["Priya Nair", "96%", 7],
  ["Rohan Kulkarni", "91%", 4],
  ["Neha Verma", "94%", 5],
  ["Vikram Singh", "83%", 5],
  ["Anjali Rao", "98%", 4],
];

const stageCounts = [
  ["All", 28], ["New", 3], ["Contacted", 4], ["Qualified", 6],
  ["Site Visit", 6], ["Negotiation", 3], ["Booked", 4], ["Lost / Nurture", 2],
];

const initials = (name) => name.split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase();

export default function LeadsPage() {
  const [leads, setLeads] = useState(initialLeads);
  const [activeStage, setActiveStage] = useState("Qualified");
  const [view, setView] = useState("Table");
  const [sourceFilter, setSourceFilter] = useState("All Sources");
  const [ownerFilter, setOwnerFilter] = useState("All Owners");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [quickFilter, setQuickFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState([]);
  const [selectedLead, setSelectedLead] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [toast, setToast] = useState("");
  const [newLead, setNewLead] = useState({
    name: "", phone: "", email: "", city: "Indore", project: "Skyline Residency",
    unit: "3 BHK", budget: "₹1.15 Cr", source: "99acres",
    priority: "Warm", owner: "Auto Round-Robin", note: "",
  });
  const [autoAssign, setAutoAssign] = useState(true);
  const [rules, setRules] = useState({
    strategy: "Round-Robin", sla: "5 min", escalation: "Notify Sales Manager", delay: "Instant",
  });

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2600);
  };

  const filteredLeads = useMemo(() => leads.filter((lead) => {
    const matchesStage = activeStage === "All" || lead.stage === activeStage;
    const matchesSource = sourceFilter === "All Sources" || lead.source === sourceFilter;
    const matchesOwner = ownerFilter === "All Owners" || lead.owner === ownerFilter;
    const matchesPriority = priorityFilter === "All" || lead.priority === priorityFilter;
    const matchesQuick =
      !quickFilter ||
      (quickFilter === "Hot" && lead.priority === "Hot") ||
      (quickFilter === "Overdue SLA" && lead.sla === "Overdue") ||
      (quickFilter === "Unassigned" && !lead.owner);
    const term = search.toLowerCase();
    const matchesSearch = !term || `${lead.name} ${lead.phone} ${lead.project} ${lead.owner}`.toLowerCase().includes(term);
    return matchesStage && matchesSource && matchesOwner && matchesPriority && matchesQuick && matchesSearch;
  }), [leads, activeStage, sourceFilter, ownerFilter, priorityFilter, quickFilter, search]);

  const addLead = (event) => {
    event.preventDefault();
    const lead = {
      id: Date.now(),
      name: newLead.name,
      phone: newLead.phone.startsWith("+91") ? newLead.phone : `+91 ${newLead.phone}`,
      city: newLead.city,
      project: `${newLead.project} · ${newLead.unit}`,
      budget: newLead.budget,
      requirement: "End-Use",
      source: newLead.source,
      campaign: "Direct Entry",
      stage: "New",
      priority: newLead.priority,
      score: 50,
      followup: "To be scheduled",
      sla: "Pending",
      owner: newLead.owner === "Auto Round-Robin" ? owners[leads.length % owners.length] : newLead.owner,
      note: newLead.note,
    };
    setLeads((current) => [lead, ...current]);
    setActiveStage("All");
    setShowAddModal(false);
    setNewLead({ name: "", phone: "", email: "", city: "Indore", project: "Skyline Residency", unit: "3 BHK", budget: "₹1.15 Cr", source: "99acres", priority: "Warm", owner: "Auto Round-Robin", note: "" });
    notify("New lead added successfully");
  };

  const updateLead = (id, changes) => {
    setLeads((current) => current.map((lead) => lead.id === id ? { ...lead, ...changes } : lead));
  };

  const toggleSelected = (id) => {
    setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const bulkAssign = (owner) => {
    setLeads((current) => current.map((lead) => selected.includes(lead.id) ? { ...lead, owner } : lead));
    notify(`${selected.length} leads assigned to ${owner}`);
    setSelected([]);
  };

  const bulkStage = (stage) => {
    setLeads((current) => current.map((lead) => selected.includes(lead.id) ? { ...lead, stage } : lead));
    notify(`${selected.length} leads moved to ${stage}`);
    setSelected([]);
  };

  const exportCSV = (items = filteredLeads) => {
    const headers = ["Name", "Phone", "City", "Project", "Budget", "Source", "Stage", "Priority", "Score", "Owner"];
    const rows = items.map((lead) => [lead.name, lead.phone, lead.city, lead.project, lead.budget, lead.source, lead.stage, lead.priority, lead.score, lead.owner]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "samvix-leads.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("CSV exported successfully");
  };

  const clearFilters = () => {
    setActiveStage("All");
    setSourceFilter("All Sources");
    setOwnerFilter("All Owners");
    setPriorityFilter("All");
    setQuickFilter("");
    setSearch("");
  };

  return (
    <div className="leads-page">
      <header className="lp-header">
        <div>
          <div className="lp-title-line">
            <h1>Leads &amp; Pre-Sales</h1>
            <span className="lp-admin-badge">OWNER ADMIN</span>
          </div>
          <p>Manage enquiries, qualify prospects and accelerate conversions.</p>
        </div>
        <div className="lp-header-search">
          <span>⌕</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search leads, phone, project, rep..." />
          <kbd>⌘ K</kbd>
        </div>
      </header>

      <section className="lp-filterbar">
        <div className="lp-filter-left">
          <button className="lp-filter-select">▦ &nbsp; Monthly <span>⌄</span></button>
          <button className="lp-filter-select">All Projects <span>⌄</span></button>
          <select className="lp-filter-select" value={sourceFilter} onChange={(e) => setSourceFilter(e.target.value)}>
            <option>All Sources</option>
            {sources.map((source) => <option key={source}>{source}</option>)}
          </select>
        </div>
        <div className="lp-filter-right">
          <button className="lp-outline-btn" onClick={() => setShowRules(true)}>⚙ Routing Rules</button>
          <button className="lp-outline-btn" onClick={() => exportCSV()}>⇩ Export CSV</button>
          <button className="lp-primary-btn" onClick={() => setShowAddModal(true)}>＋ Add Lead</button>
        </div>
      </section>

      <section className="lp-kpi-grid">
        <article className="lp-kpi-card green">
          <div className="lp-kpi-top"><span className="lp-kpi-icon">♙</span><span className="lp-trend positive">↗ 14.2%</span></div>
          <p>TOTAL LEADS</p><strong>1,428</strong><small>vs. previous month</small>
        </article>
        <article className="lp-kpi-card blue">
          <div className="lp-kpi-top"><span className="lp-kpi-icon">◈</span><span className="lp-trend positive">↗ 8.4%</span></div>
          <p>QUALIFIED (SQL) RATE</p><strong>48.6%</strong><small>694 SQL</small>
        </article>
        <article className="lp-kpi-card coral">
          <div className="lp-kpi-top"><span className="lp-kpi-icon">◷</span><span className="lp-trend positive">↘ 12.1%</span></div>
          <p>AVG FIRST RESPONSE</p><strong>4m 18s</strong><small>91% under 5 min</small>
        </article>
        <article className="lp-kpi-card amber">
          <div className="lp-kpi-top"><span className="lp-kpi-icon">⌂</span><span className="lp-trend positive">↗ 3.2%</span></div>
          <p>SITE VISIT CONVERSION</p><strong>22.0%</strong><small>314 Visits</small>
        </article>
      </section>

      <section className="lp-analytics-grid">
        <article className="lp-panel lp-funnel-panel">
          <div className="lp-panel-heading"><div><h2>Pre-Sales Conversion Funnel</h2><p>Lead journey from inquiry to booking</p></div><span className="lp-period-tag">DEC 2026</span></div>
          <div className="lp-funnel-list">
            {funnel.map((item, index) => (
              <button className="lp-funnel-row" key={item[0]} onClick={() => { setActiveStage(index === 0 ? "All" : stages[Math.min(index, stages.length - 1)]); document.querySelector(".lp-leads-section")?.scrollIntoView({ behavior: "smooth" }); }}>
                <div className="lp-funnel-label"><span className="lp-funnel-number">{index + 1}</span><strong>{item[0]}</strong><b>{item[1]}</b><small>{item[2]}</small></div>
                <div className="lp-funnel-track"><span style={{ width: `${item[3]}%`, background: item[4] }} /></div>
              </button>
            ))}
          </div>
          <div className="lp-bottleneck"><span>⚠</span><div><strong>Biggest drop-off bottleneck</strong><small>Booking / Negotiation · -62%</small></div></div>
        </article>

        <article className="lp-panel lp-velocity-panel">
          <div className="lp-panel-heading"><div><h2>Lead Inflow &amp; Pre-Sales Velocity</h2><p>Monthly lead performance overview</p></div><span className="lp-period-tag">DEC 2026⌄</span></div>
          <div className="lp-chart-legend"><span><i className="legend-new" />New</span><span><i className="legend-contacted" />Contacted</span><span><i className="legend-qualified" />Qualified</span><span><i className="legend-visits" />Visits</span></div>
          <div className="lp-chart">
            <div className="lp-chart-y"><span>320</span><span>240</span><span>160</span><span>80</span><span>0</span></div>
            <svg viewBox="0 0 620 210" preserveAspectRatio="none" role="img" aria-label="Monthly lead performance chart">
              {[18, 58, 98, 138, 178].map((y) => <line key={y} x1="0" y1={y} x2="620" y2={y} className="chart-gridline" />)}
              <polyline points="0,145 90,115 180,125 270,70 360,83 450,38 540,55 620,22" className="chart-line chart-new" />
              <polyline points="0,170 90,150 180,155 270,110 360,120 450,85 540,95 620,70" className="chart-line chart-contacted" />
              <polyline points="0,190 90,178 180,180 270,150 360,158 450,125 540,130 620,112" className="chart-line chart-qualified" />
              <polyline points="0,202 90,195 180,198 270,183 360,187 450,166 540,173 620,155" className="chart-line chart-visits" />
            </svg>
            <div className="lp-chart-x"><span>Wk 1</span><span>Wk 2</span><span>Wk 3</span><span>Wk 4</span></div>
          </div>
          <div className="lp-velocity-stats">
            <div><small>Speed-to-lead</small><strong>4m 18s</strong></div>
            <div><small>Contact Rate</small><strong>86.4%</strong></div>
            <div><small>Unassigned Queue</small><strong>3</strong></div>
            <div><small>AI Qualified</small><strong>86%</strong></div>
          </div>
        </article>
      </section>

      <section className="lp-performance-grid">
        <article className="lp-panel">
          <div className="lp-panel-heading"><div><h2>Source Performance &amp; ROI</h2><p>Lead quality by acquisition channel</p></div><span className="lp-more">•••</span></div>
          <div className="lp-source-table">
            <div className="lp-source-head"><span>CHANNEL</span><span>LEADS</span><span>QUALIFIED</span><span>VISITS</span><span>AVG SLA</span></div>
            {sourceStats.map((row) => <button className="lp-source-row" key={row[0]} onClick={() => { setSourceFilter(row[0]); setActiveStage("All"); }}>
              <strong>{row[0]}</strong><b>{row[1]}</b><span>{row[2]}</span><span>{row[3]}</span><small>{row[4]}</small>
            </button>)}
          </div>
        </article>

        <article className="lp-panel">
          <div className="lp-panel-heading"><div><h2>Team SLA &amp; Load</h2><p>First-response performance</p></div><span className="lp-live-dot">● LIVE</span></div>
          <div className="lp-team-list">
            {teamStats.map((member, index) => <div className="lp-team-row" key={member[0]}>
              <div className={`lp-team-avatar avatar-${index}`}>{initials(member[0])}</div>
              <strong>{member[0]}</strong><span className="lp-sla-value">{member[1]}</span><small>{member[2]} leads</small>
            </div>)}
          </div>
          <div className="lp-team-footer"><span><i /> Round-Robin active</span><button onClick={() => setShowRules(true)}>Rules →</button></div>
        </article>

        <article className="lp-panel lp-ai-panel">
          <div className="lp-panel-heading"><div><h2>AI Qualification Pulse</h2><p>Eva AI lead intelligence</p></div><span className="lp-live-dot">● LIVE</span></div>
          <div className="lp-ai-score">
            <div className="lp-donut"><div><strong>86%</strong><small>AI RATE</small></div></div>
            <div className="lp-ai-metrics"><div><span>🔥 Hot Found</span><strong>19</strong></div><div><span>◷ Callbacks</span><strong>12</strong></div></div>
          </div>
          <div className="lp-handoff-alert"><span>↗</span><div><strong>3 Handoffs Needed</strong><small>Leads waiting for human review</small></div></div>
          <button className="lp-ai-review-btn" onClick={() => { setQuickFilter("Hot"); setActiveStage("All"); }}>Review Handoff Queue →</button>
        </article>
      </section>

      <section className="lp-alert-grid">
        <button className="lp-alert-card alert-red" onClick={() => { setQuickFilter("Overdue SLA"); setActiveStage("All"); }}><span className="lp-alert-icon">◷</span><span><small>OVERDUE FOLLOW-UPS</small><strong>4</strong><em>Needs attention →</em></span></button>
        <div className="lp-alert-card alert-amber"><span className="lp-alert-icon">♙</span><span><small>UNASSIGNED</small><strong>3</strong><button onClick={() => { setQuickFilter("Unassigned"); setActiveStage("All"); notify("Showing unassigned leads"); }}>Auto-Assign</button></span></div>
        <button className="lp-alert-card alert-orange" onClick={() => { setQuickFilter("Hot"); setActiveStage("All"); }}><span className="lp-alert-icon">🔥</span><span><small>HOT (NO VISIT YET)</small><strong>5</strong><em>View hot leads →</em></span></button>
        <button className="lp-alert-card alert-blue" onClick={() => notify("Showing upcoming follow-ups and visits")}><span className="lp-alert-icon">▣</span><span><small>UPCOMING FOLLOW-UPS &amp; VISITS</small><strong>26 <small>scheduled items</small></strong><em>View more follow-ups →</em></span></button>
      </section>

      <section className="lp-leads-section">
        <div className="lp-leads-heading"><div><h2>Lead Management</h2><p>Track, prioritize and manage your sales pipeline</p></div><span className="lp-record-count">{filteredLeads.length} records</span></div>
        <div className="lp-stage-tabs">
          {stageCounts.map(([name, count]) => <button key={name} className={activeStage === name ? "active" : ""} onClick={() => { setActiveStage(name); setSelected([]); }}>{name}<span>{name === "All" ? leads.length : leads.filter((lead) => lead.stage === name).length}</span></button>)}
        </div>

        <div className="lp-table-controls">
          <div className="lp-quick-filters">
            {["Hot", "Overdue SLA", "Unassigned"].map((filter) => <button key={filter} className={quickFilter === filter ? "selected" : ""} onClick={() => setQuickFilter(quickFilter === filter ? "" : filter)}>{filter === "Hot" ? "🔥 " : ""}{filter}</button>)}
            <button className="lp-clear-filter" onClick={clearFilters}>Clear Filters</button>
          </div>
          <div className="lp-control-right">
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}><option value="All">Priority: All</option><option>Hot</option><option>Warm</option></select>
            <select value={ownerFilter} onChange={(e) => setOwnerFilter(e.target.value)}><option>All Owners</option>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select>
            <select defaultValue="Newest"><option>Sort: Newest</option><option>Oldest</option><option>Highest Score</option></select>
            <div className="lp-view-toggle"><button className={view === "Table" ? "active" : ""} onClick={() => setView("Table")}>▤</button><button className={view === "Kanban" ? "active" : ""} onClick={() => setView("Kanban")}>▦</button></div>
          </div>
        </div>

        {selected.length > 0 && <div className="lp-bulk-bar">
          <strong>{selected.length} selected</strong>
          <select defaultValue="" onChange={(e) => e.target.value && bulkAssign(e.target.value)}><option value="">Assign Owner</option>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select>
          <select defaultValue="" onChange={(e) => e.target.value && bulkStage(e.target.value)}><option value="">Move Stage</option>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select>
          <button onClick={() => { notify("AI call queued for selected leads"); setSelected([]); }}>✦ Queue AI Call</button>
          <button onClick={() => exportCSV(leads.filter((lead) => selected.includes(lead.id)))}>⇩ Export Selected</button>
          <button onClick={() => setSelected([])}>Clear</button>
        </div>}

        {view === "Table" ? <div className="lp-table-wrap">
          <table className="lp-leads-table">
            <thead><tr>
              <th><input type="checkbox" checked={filteredLeads.length > 0 && selected.length === filteredLeads.length} onChange={(e) => setSelected(e.target.checked ? filteredLeads.map((lead) => lead.id) : [])} /></th>
              <th>LEAD &amp; CONTACT</th><th>REQUIREMENT &amp; PROJECT</th><th>SOURCE</th><th>STAGE</th><th>PRIORITY &amp; SCORE</th><th>NEXT FOLLOW-UP / SLA</th><th>OWNER</th><th>ACTIONS</th>
            </tr></thead>
            <tbody>
              {filteredLeads.map((lead) => <tr key={lead.id}>
                <td><input type="checkbox" checked={selected.includes(lead.id)} onChange={() => toggleSelected(lead.id)} /></td>
                <td><button className="lp-lead-identity" onClick={() => setSelectedLead(lead)}><span className="lp-avatar">{initials(lead.name)}</span><span><strong>{lead.name}</strong><small>{lead.phone}</small><small>{lead.city}</small></span></button></td>
                <td><strong className="lp-project-name">{lead.project}</strong><small className="lp-project-sub">{lead.budget} · {lead.requirement}</small></td>
                <td><strong className="lp-source-name">{lead.source}</strong><small className="lp-project-sub">{lead.campaign}</small></td>
                <td><select className="lp-stage-select" value={lead.stage} onChange={(e) => updateLead(lead.id, { stage: e.target.value })}>{stages.map((stage) => <option key={stage}>{stage}</option>)}</select></td>
                <td><span className={`lp-priority ${lead.priority.toLowerCase()}`}>{lead.priority}</span><small className="lp-score">Score {lead.score}</small></td>
                <td><strong className="lp-followup">{lead.followup}</strong><small className={`lp-sla ${lead.sla === "Overdue" ? "overdue" : ""}`}>{lead.sla}</small></td>
                <td><select className="lp-owner-select" value={lead.owner || ""} onChange={(e) => updateLead(lead.id, { owner: e.target.value })}><option value="">Unassigned</option>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select></td>
                <td><div className="lp-row-actions"><button title="Call" onClick={() => notify(`Calling ${lead.name}...`)}>☎</button><button title="Message" onClick={() => notify(`Message queued for ${lead.name}`)}>▤</button><button title="Schedule" onClick={() => notify(`Follow-up scheduled for ${lead.name}`)}>▣</button></div></td>
              </tr>)}
            </tbody>
          </table>
          {filteredLeads.length === 0 && <div className="lp-empty-state">No leads match these filters. Try clearing your filters.</div>}
        </div> : <div className="lp-kanban">
          {stages.map((stage) => <div className="lp-kanban-column" key={stage}>
            <div className="lp-kanban-title"><strong>{stage}</strong><span>{leads.filter((lead) => lead.stage === stage).length}</span></div>
            {filteredLeads.filter((lead) => lead.stage === stage).map((lead) => <button className="lp-kanban-card" key={lead.id} onClick={() => setSelectedLead(lead)}><strong>{lead.name}</strong><small>{lead.project}</small><b>{lead.budget}</b><span>{lead.priority} · {lead.score} score</span><small>{lead.owner}</small></button>)}
          </div>)}
        </div>}

        <div className="lp-pagination"><span>Showing {filteredLeads.length ? 1 : 0}–{filteredLeads.length} of {filteredLeads.length} leads</span><div><select defaultValue="10"><option>10</option><option>20</option><option>50</option></select><button disabled>Previous</button><b>1</b><button disabled>Next</button></div></div>
      </section>

      {selectedLead && <div className="lp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setSelectedLead(null)}>
        <aside className="lp-detail-drawer">
          <div className="lp-modal-header"><div><small>LEAD PROFILE</small><h2>{selectedLead.name}</h2><p>{selectedLead.phone} · {selectedLead.city}</p></div><button onClick={() => setSelectedLead(null)}>×</button></div>
          <div className="lp-drawer-content">
            <div className="lp-drawer-score"><span>AI QUALIFICATION SCORE</span><strong>{selectedLead.score}%</strong></div>
            <div className="lp-detail-block"><label>PROJECT INTEREST</label><strong>{selectedLead.project}</strong><p>{selectedLead.budget} · {selectedLead.requirement}</p></div>
            <div className="lp-detail-block"><label>LEAD INFORMATION</label><div className="lp-detail-grid"><span>Stage<strong>{selectedLead.stage}</strong></span><span>Priority<strong>{selectedLead.priority}</strong></span><span>Source<strong>{selectedLead.source}</strong></span><span>Owner<strong>{selectedLead.owner || "Unassigned"}</strong></span></div></div>
            <div className="lp-detail-block"><label>FOLLOW-UP</label><strong>{selectedLead.followup}</strong><p>{selectedLead.sla}</p></div>
            <div className="lp-detail-actions"><button onClick={() => notify(`Calling ${selectedLead.name}...`)}>☎ Call Lead</button><button onClick={() => notify(`WhatsApp queued for ${selectedLead.name}`)}>◉ WhatsApp</button></div>
          </div>
        </aside>
      </div>}

      {showRules && <div className="lp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowRules(false)}>
        <div className="lp-dialog">
          <div className="lp-modal-header"><div><small>CONFIGURATION</small><h2>Lead Routing &amp; SLA Rules</h2><p>Configure how incoming leads are distributed.</p></div><button onClick={() => setShowRules(false)}>×</button></div>
          <div className="lp-dialog-body">
            <label className="lp-checkbox-row"><input type="checkbox" checked={autoAssign} onChange={(e) => setAutoAssign(e.target.checked)} /><span><strong>Auto-assign new leads</strong><small>Automatically distribute new enquiries to the sales team.</small></span></label>
            <label>Distribution Strategy<select value={rules.strategy} onChange={(e) => setRules({ ...rules, strategy: e.target.value })}><option>Round-Robin</option><option>Load Balanced</option><option>Manual Assignment</option></select></label>
            <label>First-Response SLA Target<select value={rules.sla} onChange={(e) => setRules({ ...rules, sla: e.target.value })}><option>5 min</option><option>10 min</option><option>15 min</option></select></label>
            <label>Auto-Escalation Rule<select value={rules.escalation} onChange={(e) => setRules({ ...rules, escalation: e.target.value })}><option>Notify Sales Manager</option><option>Reassign Lead</option><option>No Escalation</option></select></label>
            <label>AI Pre-Call Delay<select value={rules.delay} onChange={(e) => setRules({ ...rules, delay: e.target.value })}><option>Instant</option><option>1 minute</option><option>5 minutes</option></select></label>
          </div>
          <div className="lp-dialog-footer"><button onClick={() => setShowRules(false)}>Cancel</button><button className="lp-primary-btn" onClick={() => { setShowRules(false); notify("Routing rules saved"); }}>Save Rules</button></div>
        </div>
      </div>}

      {showAddModal && <div className="lp-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowAddModal(false)}>
        <div className="lp-dialog lp-add-dialog">
          <div className="lp-modal-header"><div><small>LEAD MANAGEMENT</small><h2>Add New Lead</h2><p>Enter prospect details to add them to your pipeline.</p></div><button onClick={() => setShowAddModal(false)}>×</button></div>
          <form onSubmit={addLead}>
            <div className="lp-dialog-body lp-form-grid">
              <label>Full Name *<input required placeholder="Enter full name" value={newLead.name} onChange={(e) => setNewLead({ ...newLead, name: e.target.value })} /></label>
              <label>Phone (+91) *<input required type="tel" placeholder="Enter phone number" value={newLead.phone} onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })} /></label>
              <label>Email<input type="email" placeholder="name@example.com" value={newLead.email} onChange={(e) => setNewLead({ ...newLead, email: e.target.value })} /></label>
              <label>City<input value={newLead.city} onChange={(e) => setNewLead({ ...newLead, city: e.target.value })} /></label>
              <label>Project<select value={newLead.project} onChange={(e) => setNewLead({ ...newLead, project: e.target.value })}><option>Skyline Residency</option><option>Emerald Heights</option><option>Horizon Business Park</option></select></label>
              <label>Unit Type<select value={newLead.unit} onChange={(e) => setNewLead({ ...newLead, unit: e.target.value })}><option>3 BHK</option><option>2 BHK</option><option>4 BHK</option><option>Commercial Suite</option></select></label>
              <label>Budget<input value={newLead.budget} onChange={(e) => setNewLead({ ...newLead, budget: e.target.value })} /></label>
              <label>Lead Source<select value={newLead.source} onChange={(e) => setNewLead({ ...newLead, source: e.target.value })}>{sources.map((source) => <option key={source}>{source}</option>)}</select></label>
              <label>Priority<select value={newLead.priority} onChange={(e) => setNewLead({ ...newLead, priority: e.target.value })}><option>Warm</option><option>Hot</option></select></label>
              <label>Lead Owner<select value={newLead.owner} onChange={(e) => setNewLead({ ...newLead, owner: e.target.value })}><option>Auto Round-Robin</option>{owners.map((owner) => <option key={owner}>{owner}</option>)}</select></label>
              <label className="lp-full-field">Requirement Note<textarea rows="3" placeholder="Add buyer requirements, preferences or notes..." value={newLead.note} onChange={(e) => setNewLead({ ...newLead, note: e.target.value })} /></label>
            </div>
            <div className="lp-dialog-footer"><button type="button" onClick={() => setShowAddModal(false)}>Cancel</button><button type="submit" className="lp-primary-btn">＋ Add Lead</button></div>
          </form>
        </div>
      </div>}

      {toast && <div className="lp-toast">✓ &nbsp; {toast}</div>}
    </div>
  );
}