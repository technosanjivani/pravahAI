
import React, { useMemo, useState } from "react";
import "./ChannelPartnersPage.css";

const INITIAL_PARTNERS = [
  { id:"CP-001", initials:"DH", name:"Deccan Homes LLP", city:"Pune", rm:"Neha Verma", agents:16, rera:"A52100010294", reraStatus:"Verified", tier:"Platinum", leads:74, visits:31, bookings:9, sales:11.20, commission:6.4, color:"amber" },
  { id:"CP-002", initials:"AR", name:"Apex Realty Desk", city:"Indore", rm:"Priya Nair", agents:14, rera:"A52100018421", reraStatus:"Verified", tier:"Platinum", leads:68, visits:29, bookings:8, sales:9.45, commission:5.5, color:"navy" },
  { id:"CP-003", initials:"VR", name:"Vertex Realty Partners", city:"Pune", rm:"Neha Verma", agents:12, rera:"A52100017745", reraStatus:"Verified", tier:"Platinum", leads:59, visits:24, bookings:6, sales:7.80, commission:5.6, color:"teal" },
  { id:"CP-004", initials:"MP", name:"Malwa Property Hub", city:"Indore", rm:"Rohan Kulkarni", agents:9, rera:"A52100024903", reraStatus:"Expiring Soon", tier:"Gold", leads:52, visits:19, bookings:5, sales:5.80, commission:5.2, color:"orange" },
  { id:"CP-005", initials:"CI", name:"Central India Realtors", city:"Bhopal", rm:"Rohan Kulkarni", agents:11, rera:"A52100028199", reraStatus:"Verified", tier:"Gold", leads:44, visits:15, bookings:4, sales:4.90, commission:3.1, color:"mint" },
  { id:"CP-006", initials:"CE", name:"Coastal Estates Advisors", city:"Mumbai", rm:"Vikram Singh", agents:8, rera:"A52100039104", reraStatus:"Verified", tier:"Gold", leads:41, visits:12, bookings:3, sales:4.65, commission:3.4, color:"coral" },
  { id:"CP-007", initials:"SC", name:"Summit Commercial Desk", city:"Pune", rm:"Neha Verma", agents:9, rera:"A52100040918", reraStatus:"Verified", tier:"Gold", leads:38, visits:14, bookings:3, sales:4.40, commission:3.4, color:"amber" },
  { id:"CP-008", initials:"ME", name:"Metro Edge Properties", city:"Ahmedabad", rm:"Vikram Singh", agents:7, rera:"A52100033818", reraStatus:"Verified", tier:"Silver", leads:26, visits:7, bookings:2, sales:2.85, commission:1.6, color:"blue" },
  { id:"CP-009", initials:"CR", name:"Crestline Realty Pvt Ltd", city:"Indore", rm:"Priya Nair", agents:5, rera:"A52100044180", reraStatus:"Verified", tier:"Silver", leads:29, visits:9, bookings:2, sales:2.15, commission:2.2, color:"orange" },
  { id:"CP-010", initials:"SB", name:"Skyline Brokers Network", city:"Pune", rm:"Neha Verma", agents:6, rera:"A52100051022", reraStatus:"Pending KYC", tier:"Silver", leads:14, visits:4, bookings:1, sales:1.45, commission:4.2, color:"sky" },
  { id:"CP-011", initials:"LR", name:"Landmark Realty Group", city:"Mumbai", rm:"Vikram Singh", agents:4, rera:"A52100015009", reraStatus:"Suspended", tier:"Silver", leads:11, visits:2, bookings:1, sales:1.25, commission:0, color:"navy", suspended:true },
  { id:"CP-012", initials:"NE", name:"Narmada Estate Solutions", city:"Indore", rm:"Rohan Kulkarni", agents:6, rera:"A52100021908", reraStatus:"Expiring Soon", tier:"Silver", leads:22, visits:6, bookings:1, sales:1.10, commission:1.2, color:"slate" },
  { id:"CP-013", initials:"PS", name:"Prime Square Ventures", city:"Indore", rm:"Priya Nair", agents:4, rera:"A52100060411", reraStatus:"Pending KYC", tier:"New", leads:6, visits:1, bookings:0, sales:0, commission:0, color:"coral" },
  { id:"CP-014", initials:"UA", name:"UrbanAxis Advisory", city:"Bhopal", rm:"Vikram Singh", agents:5, rera:"A52100061105", reraStatus:"Pending KYC", tier:"New", leads:4, visits:0, bookings:0, sales:0, commission:0, color:"indigo" }
];

const INITIAL_INVOICES = [
  { id:"INV-CP-401", partner:"Apex Realty Desk", booking:"BK-5014 · B-1202", buyer:"Aarav Sharma", value:125, slab:"3.50%", gross:4.38, gst:0.79, tds:0.22, net:4.95, milestone:"Met", status:"Pending Review" },
  { id:"INV-CP-402", partner:"Malwa Property Hub", booking:"BK-5018 · C-1102", buyer:"Manish Maheshwari", value:108, slab:"3.50%", gross:3.78, gst:0.68, tds:0.19, net:4.27, milestone:"Met", status:"RM Approved" },
  { id:"INV-CP-403", partner:"Deccan Homes LLP", booking:"BK-5019 · F-402", buyer:"Amitabh Joshi", value:140, slab:"4.50%", gross:6.30, gst:1.13, tds:0.32, net:7.11, milestone:"Met", status:"Accounts Approved" },
  { id:"INV-CP-404", partner:"Vertex Realty Partners", booking:"BK-5020 · A-903", buyer:"Riya Shah", value:95, slab:"4.50%", gross:4.27, gst:0.77, tds:0.21, net:4.83, milestone:"Pending", status:"Pending Review" },
  { id:"INV-CP-405", partner:"Central India Realtors", booking:"BK-5021 · D-501", buyer:"Kabir Mehta", value:85, slab:"3.00%", gross:2.55, gst:0.46, tds:0.13, net:2.88, milestone:"Met", status:"Paid" }
];

const TABS = [
  ["directory","CP Directory","14"],
  ["conflicts","Lead Tagging & Conflicts","3"],
  ["payouts","Brokerage & Payouts","9"],
  ["compliance","Onboarding & Compliance","5"]
];

const money = n => `₹${Number(n).toFixed(2)} Cr`;
const statusClass = status => status.toLowerCase().replaceAll(" ","-");

function Modal({ title, close, children, footer }) {
  return (
    <div className="cp-overlay" onMouseDown={e => e.target === e.currentTarget && close()}>
      <section className="cp-modal">
        <header className="cp-modal-head">
          <strong>{title}</strong>
          <button onClick={close}>✕</button>
        </header>
        <div className="cp-modal-body">{children}</div>
        {footer && <footer className="cp-modal-foot">{footer}</footer>}
      </section>
    </div>
  );
}

export default function ChannelPartnersPage() {
  const [partners,setPartners] = useState(INITIAL_PARTNERS);
  const [invoices,setInvoices] = useState(INITIAL_INVOICES);
  const [project,setProject] = useState("All Projects");
  const [tier,setTier] = useState("Tier: All");
  const [rera,setRera] = useState("RERA: All");
  const [search,setSearch] = useState("");
  const [tab,setTab] = useState("directory");
  const [view,setView] = useState("table");
  const [selected,setSelected] = useState([]);
  const [drawer,setDrawer] = useState(null);
  const [modal,setModal] = useState("");
  const [toast,setToast] = useState("");
  const [paused,setPaused] = useState([]);
  const [invoiceFilter,setInvoiceFilter] = useState("All");
  const [rules,setRules] = useState({silver:"0.25",gold:"0.5",platinum:"1",days:"45",autoHold:true});
  const [newPartner,setNewPartner] = useState({name:"",contact:"",phone:"",city:"Indore",rera:"",rm:"Priya Nair",tier:"New",project:"Skyline Residency"});
  const [newInvoice,setNewInvoice] = useState({partner:"Apex Realty Desk",buyer:"",unit:"B-1204",value:"120",slab:"2.5",bonus:"0.5",tds:"5"});

  const notify = message => {
    setToast(message);
    window.clearTimeout(window.__cpToast);
    window.__cpToast = window.setTimeout(() => setToast(""),3000);
  };

  const filtered = useMemo(() => partners.filter(p => {
    const matchesSearch = `${p.name} ${p.rera} ${p.rm} ${p.city}`.toLowerCase().includes(search.toLowerCase());
    const matchesTier = tier === "Tier: All" || p.tier === tier;
    const matchesRera = rera === "RERA: All" || p.reraStatus === rera;
    const matchesProject = project === "All Projects" || (project === "Skyline Residency" ? ["CP-001","CP-002","CP-010","CP-013"].includes(p.id) : project === "Emerald Heights Phase 2" ? ["CP-003","CP-004","CP-005","CP-009"].includes(p.id) : ["CP-006","CP-007","CP-008","CP-011","CP-012","CP-014"].includes(p.id));
    return matchesSearch && matchesTier && matchesRera && matchesProject;
  }),[partners,search,tier,rera,project]);

  const toggleSelect = id => setSelected(old => old.includes(id) ? old.filter(x=>x!==id) : [...old,id]);

  const updatePartner = (id, changes) => setPartners(old => old.map(p => p.id === id ? {...p,...changes} : p));

  const exportCSV = () => {
    const rows = [["ID","Firm","City","RM","RERA","Tier","Leads","Visits","Bookings","Sales Cr","Commission L"],...filtered.map(p=>[p.id,p.name,p.city,p.rm,p.rera,p.tier,p.leads,p.visits,p.bookings,p.sales,p.commission])];
    const csv = rows.map(row=>row.map(v=>`"${String(v).replaceAll('"','""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv],{type:"text/csv"}));
    const a = document.createElement("a");
    a.href=url; a.download="samvix-channel-partners.csv"; a.click();
    URL.revokeObjectURL(url);
    notify("Channel Partners CSV exported");
  };

  const approveInvoice = (id,status) => {
    setInvoices(old=>old.map(i=>i.id===id?{...i,status}:i));
    notify(`Invoice ${id} updated`);
  };

  const submitPartner = () => {
    if(!newPartner.name.trim() || !newPartner.contact.trim() || !newPartner.phone.trim() || !newPartner.rera.trim()) {
      notify("Please complete all required fields"); return;
    }
    const name = newPartner.name.trim();
    setPartners(old=>[...old,{
      id:`CP-${String(old.length+1).padStart(3,"0")}`,
      initials:name.split(" ").map(x=>x[0]).join("").slice(0,2).toUpperCase(),
      name,city:newPartner.city,rm:newPartner.rm,agents:0,rera:newPartner.rera,
      reraStatus:"Pending KYC",tier:newPartner.tier,leads:0,visits:0,bookings:0,
      sales:0,commission:0,color:"blue",project:newPartner.project
    }]);
    setModal("");
    setNewPartner({name:"",contact:"",phone:"",city:"Indore",rera:"",rm:"Priya Nair",tier:"New",project:"Skyline Residency"});
    notify(`${name} onboarded successfully`);
  };

  const commission = Number(newInvoice.value||0)*(Number(newInvoice.slab||0)+Number(newInvoice.bonus||0))/100;
  const gstAmount = commission*.18;
  const tdsAmount = commission*Number(newInvoice.tds||0)/100;
  const netAmount = commission+gstAmount-tdsAmount;

  const createInvoice = () => {
    if(!newInvoice.buyer.trim()){notify("Enter buyer name");return;}
    const item = {
      id:`INV-CP-${401+invoices.length}`,partner:newInvoice.partner,
      booking:`New · ${newInvoice.unit}`,buyer:newInvoice.buyer,
      value:Number(newInvoice.value),slab:`${Number(newInvoice.slab)+Number(newInvoice.bonus)}%`,
      gross:commission,gst:gstAmount,tds:tdsAmount,net:netAmount,
      milestone:"Pending",status:"Pending Review"
    };
    setInvoices(old=>[item,...old]);
    setModal("");
    notify("Brokerage invoice created");
  };

  const visibleInvoices = invoices.filter(i => invoiceFilter === "All" || i.status === invoiceFilter);

  return (
    <div className="cp-page">
      <div className="cp-heading">
        <div>
          <div className="cp-title-line">
            <h1>Channel Partners</h1>
            <span className="cp-owner">OWNER ADMIN</span>
          </div>
          <p>Samvix AI · Real Estate Developer — CP Network & Brokerage</p>
        </div>
        <div className="cp-search">
          <span>⌕</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search CP firms, RERA ID, RM, city..." />
        </div>
      </div>

      <div className="cp-toolbar">
        <span className="cp-network-label">Developer · Direct Network</span>
        <select value={project} onChange={e=>setProject(e.target.value)}>
          {["All Projects","Skyline Residency","Emerald Heights Phase 2","Horizon Business Park"].map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={tier} onChange={e=>setTier(e.target.value)}>
          {["Tier: All","Platinum","Gold","Silver","New"].map(x=><option key={x}>{x}</option>)}
        </select>
        <select value={rera} onChange={e=>setRera(e.target.value)}>
          {["RERA: All","Verified","Expiring Soon","Pending KYC","Suspended"].map(x=><option key={x}>{x}</option>)}
        </select>
        <button className="cp-text-btn" onClick={()=>{setProject("All Projects");setTier("Tier: All");setRera("RERA: All");setSearch("");}}>Reset</button>
        <div className="cp-toolbar-actions">
          <button className="cp-outline-btn" onClick={()=>setModal("rules")}>Commission Slabs</button>
          <button className="cp-outline-btn" onClick={exportCSV}>⇩ Export CSV</button>
          <button className="cp-primary-btn" onClick={()=>setModal("onboard")}>＋ Onboard CP</button>
        </div>
      </div>

      <section className="cp-kpis">
        <article className="cp-kpi mint"><div className="cp-kpi-icon">$</div><span>ACTIVE CP FIRMS</span><strong>10 / 14</strong><small>57% Verified</small></article>
        <article className="cp-kpi blue"><div className="cp-kpi-icon">₹</div><span>CP-SOURCED SALES</span><strong>₹57.0 Cr</strong><small>45 Bookings</small></article>
        <article className="cp-kpi coral"><div className="cp-kpi-icon">▤</div><span>PENDING PAYOUTS</span><strong>₹45.7 L</strong><small>9 Invoices</small></article>
        <article className="cp-kpi amber"><div className="cp-kpi-icon">⚠</div><span>CONFLICTS & KYC ALERTS</span><strong>8</strong><small>3 Conflicts</small></article>
      </section>

      <section className="cp-top-analytics">
        <article className="cp-card cp-velocity">
          <div className="cp-card-heading"><div><h3>CP Sourcing Velocity</h3><p>Current month CP funnel · December 2026</p></div><select defaultValue="December 2026"><option>December 2026</option><option>November 2026</option></select></div>
          <div className="cp-stat-row">
            <div><small>TAGGED LEADS</small><strong>541</strong><em>↑ 12.8%</em></div>
            <div><small>CP VISITS</small><strong>175</strong><em>↑ 14.7%</em></div>
            <div><small>CP BOOKINGS</small><strong>46</strong><em>₹56.9 Cr</em></div>
            <div><small>AVG PAYOUT CYCLE</small><strong>4.6 Days</strong><em>↓ 0.8d</em></div>
          </div>
          <div className="cp-chart-legend"><span><i className="dot blue-dot"/>Tagged Leads</span><span><i className="dot mint-dot"/>Site Visits</span><span><i className="dot coral-dot"/>Bookings</span></div>
          <svg className="cp-line-chart" viewBox="0 0 650 170" role="img" aria-label="CP sourcing velocity line chart">
            {[20,55,90,125].map(y=><line key={y} x1="35" x2="635" y1={y} y2={y} stroke="#E5E7EB" strokeDasharray="4 4"/>)}
            <polyline points="35,105 125,80 215,90 305,48 395,65 485,30 575,43 635,20" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round"/>
            <polyline points="35,130 125,115 215,120 305,92 395,98 485,73 575,85 635,62" fill="none" stroke="#00C292" strokeWidth="3" strokeLinecap="round"/>
            <polyline points="35,150 125,140 215,145 305,130 395,136 485,112 575,121 635,100" fill="none" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round"/>
            {["Wk 1","Wk 2","Wk 3","Wk 4"].map((x,i)=><text key={x} x={45+i*195} y="166" fill="#64748B" fontSize="11">{x}</text>)}
          </svg>
        </article>
        <div className="cp-health-column">
          <div className="cp-mini-grid">
            <article className="cp-card cp-mini-card"><small>AVG TAG SLA</small><strong>4.0h</strong><em>Target &lt;6h</em><div className="cp-spark mint-spark">⌁⌁⌁⌁⌁</div></article>
            <article className="cp-card cp-mini-card"><small>AI REACTIVATION</small><strong>84.6%</strong><em>↑ +6.2%</em><div className="cp-spark blue-spark">⌁⌁⌁⌁⌁</div></article>
          </div>
          <article className="cp-card cp-network-health">
            <h3>Network Health & Compliance</h3>
            <div className="cp-rings">
              <div><div className="cp-ring amber-ring"><b>57%</b></div><small>RERA OK</small></div>
              <div><div className="cp-ring blue-ring"><b>83%</b></div><small>MILESTONE READY</small></div>
            </div>
          </article>
        </div>
      </section>

      <section className="cp-alerts">
        <article className="cp-alert coral-alert"><div><small>DUPLICATE LEAD CONFLICTS</small><strong>3</strong></div><button onClick={()=>setTab("conflicts")}>Resolve Conflicts →</button></article>
        <article className="cp-alert amber-alert"><div><small>PENDING KYC / EXPIRING RERA</small><strong>5</strong></div><button onClick={()=>setTab("compliance")}>Review Compliance →</button></article>
        <article className="cp-alert blue-alert"><div><small>INVOICES AWAITING APPROVAL</small><strong>4</strong></div><button onClick={()=>setTab("payouts")}>Open Payout Queue →</button></article>
      </section>

      <section className="cp-intelligence">
        <article className="cp-card">
          <div className="cp-card-heading"><h3>Partner Tier Distribution</h3><span className="cp-count">14 Firms</span></div>
          <div className="cp-tier-layout"><div className="cp-tier-donut"><div><strong>14</strong><small>CP FIRMS</small></div></div>
            <div className="cp-tier-legend">
              <span><i className="dot indigo-dot"/>Platinum <b>3 · ₹28.4Cr</b></span>
              <span><i className="dot amber-dot-dot"/>Gold <b>4 · ₹19.8Cr</b></span>
              <span><i className="dot sky-dot"/>Silver <b>5 · ₹8.8Cr</b></span>
              <span><i className="dot slate-dot"/>New <b>2 · ₹0.0Cr</b></span>
            </div>
          </div>
        </article>
        <article className="cp-card">
          <h3>Top Performing CP Firms</h3><p className="cp-muted">By sales value</p>
          {[
            ["Deccan Homes LLP","₹11.20 Cr","9 bk · 4.50%",100],
            ["Apex Realty Desk","₹9.45 Cr","8 bk · 3.50%",84],
            ["Vertex Realty Partners","₹7.80 Cr","6 bk · 4.50%",70],
            ["Malwa Property Hub","₹5.80 Cr","5 bk · 3.00%",52],
            ["Central India Realtors","₹4.90 Cr","4 bk · 3.00%",44]
          ].map(([name,value,meta,width],i)=><div className="cp-rank" key={name}><div><b>{i+1}. {name}</b><strong>{value}</strong></div><div className="cp-progress"><span style={{width:`${width}%`}}/></div><small>{meta}</small></div>)}
        </article>
        <article className="cp-card">
          <div className="cp-card-heading"><h3>AI Partner Intelligence</h3><span className="cp-live">● LIVE</span></div>
          <p className="cp-muted">3 dormant active-tier CPs (≥14d idle) & 3 duplicate-number risk alert(s).</p>
          {[
            ["Coastal Estates Advisors","Gold · Idle 16d"],
            ["Central India Realtors","Gold · Idle 19d"],
            ["Narmada Estate Solutions","Silver · Idle 21d"]
          ].map(([name,meta])=><div className="cp-dormant" key={name}><div><b>{name}</b><small>{meta}</small></div>{paused.includes(name)?<button className="cp-resume" onClick={()=>{setPaused(old=>old.filter(x=>x!==name));notify(`AI resumed for ${name}`)}}>Resume AI</button>:<div className="cp-dormant-actions"><button onClick={()=>notify(`AI call initiated for ${name}`)}>AI Call</button><button onClick={()=>{setPaused(old=>[...old,name]);notify(`AI paused for ${name} (Human Handoff)`)}}>Pause</button></div>}</div>)}
        </article>
      </section>

      <section className="cp-workspace cp-card">
        <div className="cp-tabs">{TABS.map(([id,label,count])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label} <span>{count}</span></button>)}</div>

        {tab==="directory" && <>
          {selected.length>0 && <div className="cp-bulk"><b>{selected.length} selected</b><select defaultValue=""><option value="" disabled>Assign RM...</option>{["Neha Verma","Priya Nair","Rohan Kulkarni","Vikram Singh"].map(x=><option key={x}>{x}</option>)}</select><select defaultValue=""><option value="" disabled>Set Tier...</option>{["Platinum","Gold","Silver","New"].map(x=><option key={x}>{x}</option>)}</select><button onClick={()=>{setPartners(old=>old.map(p=>selected.includes(p.id)?{...p,suspended:!p.suspended}:p));notify("Selected partner status updated")}}>Toggle Suspend</button><button onClick={()=>setSelected([])}>Clear</button></div>}
          <div className="cp-table-toolbar"><div><h3>Channel Partner Directory</h3><p>{filtered.length} firms in your network</p></div><div className="cp-view-toggle"><button className={view==="table"?"selected":""} onClick={()=>setView("table")}>☷ Table</button><button className={view==="cards"?"selected":""} onClick={()=>setView("cards")}>▦ Cards</button></div></div>
          {view==="table"?<div className="cp-table-wrap"><table className="cp-table"><thead><tr><th><input type="checkbox" checked={selected.length===filtered.length&&filtered.length>0} onChange={e=>setSelected(e.target.checked?filtered.map(p=>p.id):[])}/></th><th>CP FIRM</th><th>RERA STATUS</th><th>TIER</th><th>LEADS</th><th>VISITS</th><th>BOOKINGS</th><th>SALES VALUE</th><th>PENDING COMM</th><th>ACTIONS</th></tr></thead><tbody>{filtered.map(p=><tr key={p.id}><td><input type="checkbox" checked={selected.includes(p.id)} onChange={()=>toggleSelect(p.id)}/></td><td><div className="cp-firm-cell"><span className={`cp-avatar ${p.color}`}>{p.initials}</span><div><b>{p.name}</b><small>{p.city} · RM: {p.rm} · {p.agents} agents</small></div></div></td><td><span className={`cp-pill ${statusClass(p.reraStatus)}`}>{p.reraStatus}</span><small className="cp-rera-id">{p.rera}</small></td><td><span className={`cp-pill tier-${p.tier.toLowerCase()}`}>{p.tier}</span></td><td>{p.leads}</td><td>{p.visits}</td><td>{p.bookings}</td><td className="cp-number">{money(p.sales)}</td><td className="cp-negative">₹{p.commission.toFixed(1)} L</td><td><div className="cp-actions"><button title="Phone" onClick={()=>notify(`Calling ${p.name}`)}>☎</button><button title="WhatsApp" onClick={()=>notify(`WhatsApp for ${p.name}`)}>◉</button><button title="Documents" onClick={()=>setDrawer(p)}>▤</button><button className="cp-suspend" onClick={()=>{updatePartner(p.id,{suspended:!p.suspended});notify(`${p.name} ${p.suspended?"activated":"suspended"}`)}}>{p.suspended?"Activate":"Suspend"}</button></div></td></tr>)}</tbody></table></div>:<div className="cp-partner-cards">{filtered.map(p=><article className="cp-partner-card" key={p.id}><div className="cp-partner-card-head"><span className={`cp-avatar ${p.color}`}>{p.initials}</span><span className={`cp-pill tier-${p.tier.toLowerCase()}`}>{p.tier}</span></div><h4>{p.name}</h4><small>{p.id} · {p.city}</small><div><span className={`cp-pill ${statusClass(p.reraStatus)}`}>{p.reraStatus}</span><strong>{money(p.sales)}</strong></div><div className="cp-card-stats"><span>Leads <b>{p.leads}</b></span><span>Visits <b>{p.visits}</b></span><span>Bookings <b>{p.bookings}</b></span></div><button className="cp-primary-btn full" onClick={()=>setDrawer(p)}>Open Partner Drawer</button></article>)}</div>}
        </>}

        {tab==="payouts" && <>
          <div className="cp-table-toolbar"><div><h3>Brokerage & Payouts</h3><p>Track commission invoices and payment approvals</p></div><button className="cp-primary-btn" onClick={()=>setModal("invoice")}>＋ Generate Invoice</button></div>
          <div className="cp-filter-pills">{["All","Pending Review","RM Approved","Accounts Approved","Paid","Disputed","On Hold"].map(x=><button className={invoiceFilter===x?"active":""} key={x} onClick={()=>setInvoiceFilter(x)}>{x}</button>)}</div>
          <div className="cp-table-wrap"><table className="cp-table cp-invoice-table"><thead><tr><th>INVOICE ID</th><th>CP FIRM</th><th>BOOKING / UNIT</th><th>AGRMT VAL</th><th>SLAB+BONUS</th><th>GROSS COMM</th><th>GST (18%)</th><th>TDS</th><th>NET PAYABLE</th><th>MILESTONE</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{visibleInvoices.map(i=><tr key={i.id}><td className="cp-blue-text">{i.id}</td><td><b>{i.partner}</b></td><td>{i.booking}<small>{i.buyer}</small></td><td>₹{i.value} L</td><td>{i.slab}</td><td>₹{i.gross.toFixed(2)} L</td><td className="cp-positive">+₹{i.gst.toFixed(2)} L</td><td className="cp-negative">-₹{i.tds.toFixed(2)} L</td><td><b>₹{i.net.toFixed(2)} L</b></td><td><span className={`cp-pill ${i.milestone==="Met"?"verified":"pending-review"}`}>{i.milestone}</span></td><td><span className={`cp-pill ${statusClass(i.status)}`}>{i.status}</span></td><td>{i.status==="Pending Review"?<button className="cp-primary-btn small" onClick={()=>approveInvoice(i.id,"RM Approved")}>Approve RM</button>:i.status==="RM Approved"?<button className="cp-primary-btn small" onClick={()=>approveInvoice(i.id,"Accounts Approved")}>Approve Accounts</button>:i.status==="Accounts Approved"?<button className="cp-primary-btn small mint-button" onClick={()=>approveInvoice(i.id,"Paid")}>Mark Paid</button>:<span className="cp-muted">—</span>}</td></tr>)}</tbody></table></div>
        </>}

        {tab==="conflicts" && <div className="cp-placeholder"><h3>Lead Tagging & Conflicts</h3><p>3 duplicate lead conflicts require review.</p>{["Duplicate phone number detected","Existing lead tagged by multiple partners","Lead ownership dispute pending review"].map((x,i)=><div className="cp-review-row" key={x}><div><b>Conflict #{i+1}</b><small>{x}</small></div><button className="cp-primary-btn small" onClick={()=>notify("Conflict review opened")}>Review</button></div>)}</div>}

        {tab==="compliance" && <div className="cp-placeholder"><h3>Onboarding & Compliance</h3><p>5 partners require KYC or RERA attention.</p>{partners.filter(p=>p.reraStatus!=="Verified").map(p=><div className="cp-review-row" key={p.id}><div><b>{p.name}</b><small>{p.rera} · {p.reraStatus}</small></div><button className="cp-primary-btn small" onClick={()=>setDrawer(p)}>Review</button></div>)}</div>}
      </section>

      {drawer && <div className="cp-drawer-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setDrawer(null)}><aside className="cp-drawer"><header><div><small>CHANNEL PARTNER PROFILE</small><h3>{drawer.name}</h3></div><button onClick={()=>setDrawer(null)}>✕</button></header><div className="cp-drawer-content"><div className="cp-drawer-profile"><span className={`cp-avatar large ${drawer.color}`}>{drawer.initials}</span><div><b>{drawer.id}</b><small>{drawer.city} · {drawer.tier}</small></div></div><div className="cp-drawer-grid"><div><small>SALES VALUE</small><b>{money(drawer.sales)}</b></div><div><small>PENDING COMMISSION</small><b>₹{drawer.commission.toFixed(1)} L</b></div><div><small>LEADS</small><b>{drawer.leads}</b></div><div><small>BOOKINGS</small><b>{drawer.bookings}</b></div></div><h4>Partner Information</h4><dl><dt>Relationship Manager</dt><dd>{drawer.rm}</dd><dt>Agents</dt><dd>{drawer.agents}</dd><dt>RERA ID</dt><dd>{drawer.rera}</dd><dt>RERA Status</dt><dd>{drawer.reraStatus}</dd></dl><button className="cp-primary-btn full" onClick={()=>notify(`Contact action for ${drawer.name}`)}>Contact Partner</button></div></aside></div>}

      {modal==="rules" && <Modal title="Commission Slabs & Rules" close={()=>setModal("")} footer={<><button className="cp-outline-btn" onClick={()=>setModal("")}>Cancel</button><button className="cp-primary-btn" onClick={()=>{setModal("");notify("Commission slab rules saved successfully")}}>Save Rules</button></>}>
        <div className="cp-form-grid">
          <label>Silver Bonus %<input value={rules.silver} onChange={e=>setRules({...rules,silver:e.target.value})}/></label>
          <label>Gold Bonus %<input value={rules.gold} onChange={e=>setRules({...rules,gold:e.target.value})}/></label>
          <label>Platinum Bonus %<input value={rules.platinum} onChange={e=>setRules({...rules,platinum:e.target.value})}/></label>
          <label>Tag Window (Days)<select value={rules.days} onChange={e=>setRules({...rules,days:e.target.value})}>{["30","45","60","90"].map(x=><option key={x} value={x}>{x} Days</option>)}</select></label>
        </div>
        <label className="cp-toggle-row"><span>Auto-hold payout on expired RERA</span><input type="checkbox" checked={rules.autoHold} onChange={e=>setRules({...rules,autoHold:e.target.checked})}/></label>
      </Modal>}

      {modal==="onboard" && <Modal title="Onboard New Channel Partner (CP)" close={()=>setModal("")} footer={<><button className="cp-outline-btn" onClick={()=>setModal("")}>Cancel</button><button className="cp-primary-btn" onClick={submitPartner}>Onboard Firm</button></>}>
        <div className="cp-form-grid">
          <label>CP Firm Name *<input placeholder="Enter firm name" value={newPartner.name} onChange={e=>setNewPartner({...newPartner,name:e.target.value})}/></label>
          <label>Contact Person *<input placeholder="Contact person" value={newPartner.contact} onChange={e=>setNewPartner({...newPartner,contact:e.target.value})}/></label>
          <label>Phone (+91) *<input placeholder="Phone number" value={newPartner.phone} onChange={e=>setNewPartner({...newPartner,phone:e.target.value})}/></label>
          <label>City<select value={newPartner.city} onChange={e=>setNewPartner({...newPartner,city:e.target.value})}>{["Indore","Pune","Mumbai","Bhopal","Ahmedabad"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>RERA ID *<input placeholder="A52100070011" value={newPartner.rera} onChange={e=>setNewPartner({...newPartner,rera:e.target.value})}/></label>
          <label>RM Select<select value={newPartner.rm} onChange={e=>setNewPartner({...newPartner,rm:e.target.value})}>{["Priya Nair","Neha Verma","Rohan Kulkarni","Vikram Singh"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Tier<select value={newPartner.tier} onChange={e=>setNewPartner({...newPartner,tier:e.target.value})}>{["New","Silver","Gold","Platinum"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Project<select value={newPartner.project} onChange={e=>setNewPartner({...newPartner,project:e.target.value})}>{["Skyline Residency","Emerald Heights Phase 2","Horizon Business Park"].map(x=><option key={x}>{x}</option>)}</select></label>
        </div>
      </Modal>}

      {modal==="invoice" && <Modal title="Generate Brokerage Invoice (GST + TDS)" close={()=>setModal("")} footer={<><button className="cp-outline-btn" onClick={()=>setModal("")}>Cancel</button><button className="cp-primary-btn" onClick={createInvoice}>Create Invoice</button></>}>
        <div className="cp-form-grid">
          <label>CP Firm<select value={newInvoice.partner} onChange={e=>setNewInvoice({...newInvoice,partner:e.target.value})}>{partners.map(p=><option key={p.id}>{p.name}</option>)}</select></label>
          <label>Buyer Name *<input value={newInvoice.buyer} onChange={e=>setNewInvoice({...newInvoice,buyer:e.target.value})} placeholder="Buyer name"/></label>
          <label>Unit No<input value={newInvoice.unit} onChange={e=>setNewInvoice({...newInvoice,unit:e.target.value})}/></label>
          <label>Agreement Value in Lakhs<input type="number" value={newInvoice.value} onChange={e=>setNewInvoice({...newInvoice,value:e.target.value})}/></label>
          <label>Base Slab %<input type="number" value={newInvoice.slab} onChange={e=>setNewInvoice({...newInvoice,slab:e.target.value})}/></label>
          <label>Milestone Bonus %<input type="number" value={newInvoice.bonus} onChange={e=>setNewInvoice({...newInvoice,bonus:e.target.value})}/></label>
          <label className="cp-full-field">TDS Select<select value={newInvoice.tds} onChange={e=>setNewInvoice({...newInvoice,tds:e.target.value})}><option value="5">TDS 5% (u/s 194H Standard)</option><option value="2">TDS 2%</option><option value="0">No TDS</option></select></label>
        </div>
        <div className="cp-tax-box"><b>Live Tax Breakdown</b><span>Gross Commission ({Number(newInvoice.slab)+Number(newInvoice.bonus)}%): <strong>₹{commission.toFixed(2)} L</strong></span><span>+ GST (18%): <strong className="cp-positive">+₹{gstAmount.toFixed(2)} L</strong></span><span>- TDS ({newInvoice.tds}%): <strong className="cp-negative">-₹{tdsAmount.toFixed(2)} L</strong></span><hr/><span className="cp-net-total">Net Payable <strong>₹{netAmount.toFixed(2)} L</strong></span></div>
      </Modal>}

      {toast && <div className="cp-toast">{toast}</div>}
    </div>
  );
}
