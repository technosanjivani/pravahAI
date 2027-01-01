
import React, { useMemo, useState, useEffect } from "react";
import "./AICallingPage.css";

const INITIAL_CALLS = [
  {id:1,name:"Aarav Sharma",phone:"+91 98260 44120",time:"08:42 AM",campaign:"Skyline Tower B Launch",duration:"02:48",outcome:"Hot — Visit Booked",confidence:94,sentiment:"Positive"},
  {id:2,name:"Meera Deshmukh",phone:"+91 98930 11284",time:"08:35 AM",campaign:"99acres Instant Callback",duration:"01:54",outcome:"Warm — Brochure Sent",confidence:86,sentiment:"Positive"},
  {id:3,name:"Siddharth Jain",phone:"+91 94250 77812",time:"08:21 AM",campaign:"Weekend Open House Reminder",duration:"03:12",outcome:"Human Handoff",confidence:78,sentiment:"Callback"},
  {id:4,name:"Ananya Gupta",phone:"+91 97555 20341",time:"08:10 AM",campaign:"Abandoned Brochure Follow-up",duration:"02:05",outcome:"Callback Scheduled",confidence:82,sentiment:"Neutral"},
  {id:5,name:"Rajesh Tiwari",phone:"+91 98272 65093",time:"07:58 AM",campaign:"Emerald Phase 2 Site Visit Confirmation",duration:"01:32",outcome:"Hot — Visit Booked",confidence:91,sentiment:"Positive"},
  {id:6,name:"Kavita Menon",phone:"+91 98201 33419",time:"07:45 AM",campaign:"Skyline Tower B Launch",duration:"02:26",outcome:"Hot — Visit Booked",confidence:95,sentiment:"Positive"},
  {id:7,name:"Devendra Patidar",phone:"+91 98261 90412",time:"Yesterday",campaign:"Weekend Open House Reminder",duration:"01:47",outcome:"Warm — Brochure Sent",confidence:81,sentiment:"Neutral"},
  {id:8,name:"Pooja Agarwal",phone:"+91 97520 44198",time:"Yesterday",campaign:"99acres Instant Callback",duration:"01:18",outcome:"Callback Scheduled",confidence:74,sentiment:"Callback"},
  {id:9,name:"Pranav Kulkarni",phone:"+91 98271 67432",time:"Yesterday",campaign:"Cold Lead Reactivation",duration:"00:58",outcome:"Not Interested",confidence:88,sentiment:"Neutral"},
  {id:10,name:"Manish Maheshwari",phone:"+91 98270 11890",time:"Yesterday",campaign:"Emerald Phase 2 Site Visit Confirmation",duration:"02:09",outcome:"Hot — Visit Booked",confidence:90,sentiment:"Positive"},
  {id:11,name:"Sneha Kulkarni",phone:"+91 99260 55410",time:"2 days ago",campaign:"Skyline Tower B Launch",duration:"02:41",outcome:"Human Handoff",confidence:79,sentiment:"Callback"},
  {id:12,name:"Amitabh Joshi",phone:"+91 94253 66201",time:"2 days ago",campaign:"Cold Lead Reactivation",duration:"01:36",outcome:"Warm — Brochure Sent",confidence:83,sentiment:"Positive"}
];

const INITIAL_CAMPAIGNS = [
  {id:"CAM-001",name:"Skyline Tower B Launch",project:"Skyline Residency",agent:"Aarohi",status:"Active",leads:320,completed:286,connected:244,qualified:52,created:"Dec 02, 2026"},
  {id:"CAM-002",name:"99acres Instant Callback",project:"Skyline Residency",agent:"Aarohi",status:"Active",leads:180,completed:164,connected:143,qualified:38,created:"Dec 05, 2026"},
  {id:"CAM-003",name:"Weekend Open House Reminder",project:"Skyline Residency",agent:"Meera",status:"Active",leads:240,completed:218,connected:189,qualified:42,created:"Dec 08, 2026"},
  {id:"CAM-004",name:"Abandoned Brochure Follow-up",project:"Emerald Heights Phase 2",agent:"Aarohi",status:"Active",leads:190,completed:172,connected:139,qualified:29,created:"Dec 12, 2026"},
  {id:"CAM-005",name:"Emerald Phase 2 Site Visit Confirmation",project:"Emerald Heights Phase 2",agent:"Meera",status:"Paused",leads:160,completed:151,connected:128,qualified:35,created:"Dec 15, 2026"},
  {id:"CAM-006",name:"Cold Lead Reactivation",project:"Horizon Business Park",agent:"Kabir",status:"Completed",leads:194,completed:193,connected:156,qualified:0,created:"Dec 18, 2026"}
];

const INITIAL_RETRIES = [
  {id:1,name:"Harish Choudhary",phone:"+91 99260 33112",campaign:"Skyline Tower B Launch",reason:"No Answer (Attempt 1/3)",next:"Today · 11:30 AM",dnd:"Clean",status:"Queued"},
  {id:2,name:"Nidhi Saxena",phone:"+91 97551 88920",campaign:"99acres Instant Callback",reason:"Voicemail Detected",next:"Today · 12:15 PM",dnd:"Clean",status:"Queued"},
  {id:3,name:"Gaurav Bansal",phone:"+91 98931 20944",campaign:"Abandoned Brochure Follow-up",reason:"User Busy",next:"Today · 02:00 PM",dnd:"Clean",status:"Queued"},
  {id:4,name:"Rakesh Agrawal",phone:"+91 94250 11223",campaign:"Cold Lead Reactivation",reason:"TRAI DND Registry Match",next:"Blocked",dnd:"DND Match",status:"Blocked"},
  {id:5,name:"Bhavna Mehta",phone:"+91 97555 90123",campaign:"Weekend Open House Reminder",reason:"No Answer (Attempt 2/3)",next:"Tomorrow · 10:00 AM",dnd:"Clean",status:"Queued"},
  {id:6,name:"Deepak Patni",phone:"+91 98931 55601",campaign:"Cold Lead Reactivation",reason:"TRAI DND Registry Match",next:"Blocked",dnd:"DND Match",status:"Blocked"}
];

const AGENTS = [
  {name:"Aarohi",role:"Hindi / English Pre-Sales",language:"Hindi + English (Hinglish)",tone:"Warm, Consultative & Clear",window:"09:00 AM – 08:00 PM IST",retries:3,calls:112,connect:"86.4%",avatar:"A"},
  {name:"Kabir",role:"Commercial & Mandate Desk",language:"English",tone:"Crisp, Executive & ROI-Focused",window:"09:30 AM – 07:30 PM IST",retries:2,calls:38,connect:"82.1%",avatar:"K"},
  {name:"Meera",role:"Site Visit & Post-Sales",language:"Hindi + English",tone:"Polite, Prompt & Helpful",window:"09:00 AM – 07:00 PM IST",retries:3,calls:34,connect:"91.8%",avatar:"M"}
];

const TABS = [
  ["campaigns","Campaigns","6"],
  ["logs","Live Call Logs & Transcripts","12"],
  ["agents","Voice Agents & Scripts","3"],
  ["retry","Retry & Compliance Queue","6"]
];

const transcriptLines = [
  {time:"00:02",speaker:"AI - AAROHI",text:"Namaste Aarav ji! Main Samvix AI se Aarohi bol rahi hoon Skyline Residency Tower B ke baare mein. Kya yeh baat karne ka sahi samay hai?",type:"ai"},
  {time:"00:11",speaker:"BUYER",text:"Haan ji, maine brochure download kiya tha kal raat. East-facing 3BHK available hai kya?",type:"buyer"},
  {time:"00:22",speaker:"AI - AAROHI",text:"Ji bilkul! Floor 10 se 12 par East-facing 3BHK units available hain, starting ₹1.18 Cr se. Aapka loan pre-approved hai ya plan kar rahe hain?",type:"ai"},
  {time:"00:38",speaker:"BUYER",text:"HDFC se ₹95L pre-approved hai. Saturday subah dekhne aa sakte hain kya?",type:"buyer"},
  {time:"00:51",speaker:"AI - AAROHI",text:"Perfect! Maine Saturday 10:30 AM ka site visit slot book kar diya hai. Location pin aur floor plan WhatsApp par bhej rahi hoon.",type:"ai"}
];

function Pill({children,type=""}) {
  return <span className={`ai-pill ${type || "neutral"}`}>{children}</span>;
}

function Modal({title,onClose,children,footer}) {
  return (
    <div className="ai-overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
      <section className="ai-modal">
        <header className="ai-modal-header"><strong>{title}</strong><button onClick={onClose}>✕</button></header>
        <div className="ai-modal-body">{children}</div>
        <footer className="ai-modal-footer">{footer}</footer>
      </section>
    </div>
  );
}

function getOutcomeType(value) {
  if(value==="Hot — Visit Booked") return "mint";
  if(value==="Warm — Brochure Sent") return "blue";
  if(value==="Human Handoff") return "coral";
  if(value==="Callback Scheduled" || value==="Callback") return "amber";
  return "slate";
}

export default function AICallingPage() {
  const [tab,setTab] = useState("logs");
  const [calls,setCalls] = useState(INITIAL_CALLS);
  const [campaigns,setCampaigns] = useState(INITIAL_CAMPAIGNS);
  const [retries,setRetries] = useState(INITIAL_RETRIES);
  const [search,setSearch] = useState("");
  const [outcome,setOutcome] = useState("Outcome: All");
  const [selectedCall,setSelectedCall] = useState(null);
  const [modal,setModal] = useState("");
  const [toast,setToast] = useState("");
  const [playing,setPlaying] = useState(false);
  const [elapsed,setElapsed] = useState(0);
  const [pausedAgents,setPausedAgents] = useState([]);
  const [campaignForm,setCampaignForm] = useState({
    name:"",project:"Skyline Residency",agent:"Aarohi",
    language:"Hindi + English",cap:"100",leads:"250",
    window:"09:30 AM – 07:30 PM"
  });
  const [scriptAgent,setScriptAgent] = useState(null);
  const [scriptText,setScriptText] = useState("You are a helpful real estate pre-sales assistant. Greet the buyer politely, understand their requirements, answer project questions, qualify interest and offer a site visit when appropriate.");

  const notify = message => {
    setToast(message);
    window.clearTimeout(window.__aiToast);
    window.__aiToast=window.setTimeout(()=>setToast(""),3000);
  };

  useEffect(()=>{
    if(!playing) return;
    const timer=window.setInterval(()=>setElapsed(v=>v>=168?0:v+1),1000);
    return ()=>window.clearInterval(timer);
  },[playing]);

  const filteredCalls = useMemo(()=>calls.filter(c=>{
    const q=search.toLowerCase();
    const matchesSearch=`${c.name} ${c.phone} ${c.campaign}`.toLowerCase().includes(q);
    const matchesOutcome=outcome==="Outcome: All"||c.outcome===outcome;
    return matchesSearch&&matchesOutcome;
  }),[calls,search,outcome]);

  const launchCampaign = () => {
    if(!campaignForm.name.trim()) {notify("Please enter a campaign name");return;}
    const item={
      id:`CAM-${String(campaigns.length+1).padStart(3,"0")}`,
      name:campaignForm.name.trim(),project:campaignForm.project,
      agent:campaignForm.agent,status:"Active",leads:Number(campaignForm.leads),
      completed:0,connected:0,qualified:0,created:"Dec 31, 2026"
    };
    setCampaigns(old=>[item,...old]);
    setModal("");
    setTab("campaigns");
    setCampaignForm({name:"",project:"Skyline Residency",agent:"Aarohi",language:"Hindi + English",cap:"100",leads:"250",window:"09:30 AM – 07:30 PM"});
    notify("New AI calling campaign launched successfully");
  };

  const updateCampaignStatus=(id,status)=>{
    setCampaigns(old=>old.map(c=>c.id===id?{...c,status}:c));
    notify(`Campaign ${status.toLowerCase()}`);
  };

  const retryNow=id=>{
    const item=retries.find(r=>r.id===id);
    if(!item||item.dnd!=="Clean") return;
    setRetries(old=>old.map(r=>r.id===id?{...r,status:"Retry Initiated"}:r));
    notify(`Retry initiated for ${item.name}`);
  };

  const skipRetry=id=>{
    setRetries(old=>old.map(r=>r.id===id?{...r,status:"Skipped"}:r));
    notify("Retry skipped");
  };

  const openCall=call=>{
    setSelectedCall(call);
    setElapsed(0);
    setPlaying(false);
  };

  const formatTime=seconds=>`${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;

  const saveScript=()=>{
    notify(`${scriptAgent} voice script saved`);
    setScriptAgent(null);
  };

  return (
    <div className="ai-page">
      <div className="ai-heading">
        <div>
          <div className="ai-title-row"><h1>AI Calling Automation</h1><span className="ai-owner">OWNER ADMIN</span></div>
          <p>Samvix AI · Real Estate Developer Workspace</p>
        </div>
        <div className="ai-search"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search campaigns, leads, phone..."/></div>
      </div>

      <div className="ai-statusbar">
        <div className="ai-status-pills">
          <Pill type="mint"><i className="ai-live-dot"/> Live Dialer Active</Pill>
          <Pill type="blue">{campaigns.filter(c=>c.status==="Active").length} Active Campaigns</Pill>
          <Pill type="slate">TRAI DND Guard On</Pill>
        </div>
        <div className="ai-status-actions">
          <button className="ai-month-button">▦ December 2026⌄</button>
          <button className="ai-primary" onClick={()=>setModal("campaign")}>＋ New AI Campaign</button>
        </div>
      </div>

      <section className="ai-kpis">
        <article className="ai-kpi mint"><span className="ai-kpi-icon">☎</span><small>AI CALLS COMPLETED</small><strong>1,284</strong><em>+18.4%</em></article>
        <article className="ai-kpi blue"><span className="ai-kpi-icon">▥</span><small>PICKUP & CONNECT RATE</small><strong>84.2%</strong><em>+4.6%</em></article>
        <article className="ai-kpi coral"><span className="ai-kpi-icon">ϟ</span><small>HOT LEADS QUALIFIED</small><strong>196</strong><em>15.3% Conv.</em></article>
        <article className="ai-kpi amber"><span className="ai-kpi-icon">▦</span><small>SITE VISITS BOOKED BY AI</small><strong>64</strong><em>₹0.85/min</em></article>
      </section>

      <section className="ai-telemetry">
        <article className="ai-card ai-telemetry-main">
          <div className="ai-card-heading">
            <div><h3>Live AI Dialer Telemetry</h3><p>Current month breakdown · December 2026</p></div>
            <div className="ai-chart-legend"><span><i className="dot attempted"/>Attempted</span><span><i className="dot connected"/>Connected</span><span><i className="dot qualified"/>Qualified</span></div>
          </div>
          <div className="ai-inline-stats">
            <div><small>AVG DURATION</small><strong>02:18</strong></div>
            <div><small>DND FILTERED</small><strong>42</strong></div>
            <div><small>RETRY QUEUE</small><strong>54</strong></div>
            <div><small>HUMAN HANDOFFS</small><strong>18</strong></div>
          </div>
          <svg className="ai-chart" viewBox="0 0 700 180" role="img" aria-label="Live AI dialer telemetry chart">
            {[20,55,90,125].map(y=><line key={y} x1="38" x2="680" y1={y} y2={y} stroke="#E5E7EB" strokeDasharray="4 4"/>)}
            <polyline points="38,105 145,74 252,86 359,45 466,61 573,26 680,35" fill="none" stroke="#2563EB" strokeWidth="3" strokeLinecap="round"/>
            <polyline points="38,135 145,112 252,120 359,89 466,96 573,69 680,77" fill="none" stroke="#00C292" strokeWidth="3" strokeLinecap="round"/>
            <polyline points="38,154 145,144 252,148 359,130 466,135 573,116 680,122" fill="none" stroke="#F43F5E" strokeWidth="3" strokeLinecap="round"/>
            {["Wk 1","Wk 2","Wk 3","Wk 4"].map((x,i)=><text key={x} x={55+i*205} y="174" fontSize="11" fill="#64748B">{x}</text>)}
          </svg>
        </article>

        <div className="ai-telemetry-side">
          <div className="ai-mini-grid">
            <article className="ai-card ai-mini"><small>ACTIVE CHANNELS</small><strong>18 <span>/ 24</span></strong><em>3 Voice Agents</em><div className="ai-mini-line mint-line"/></article>
            <article className="ai-card ai-mini"><small>AI CONFIDENCE</small><strong>86.4%</strong><em>↑ +2.1% avg</em><div className="ai-mini-line blue-line"/></article>
          </div>
          <article className="ai-card ai-sentiment">
            <h3>Call Sentiment Pulse</h3><p>Real-time NLP classification across connected calls.</p>
            <div className="ai-sentiment-rings">
              <div><div className="ai-ring ring-mint"><b>62%</b></div><small>Positive</small></div>
              <div><div className="ai-ring ring-slate"><b>25%</b></div><small>Neutral</small></div>
              <div><div className="ai-ring ring-amber"><b>13%</b></div><small>Callback</small></div>
            </div>
          </article>
        </div>
      </section>

      <section className="ai-workspace ai-card">
        <nav className="ai-tabs">
          {TABS.map(([id,label,count])=><button key={id} className={tab===id?"active":""} onClick={()=>setTab(id)}>{label}<span>{id==="campaigns"?campaigns.length:count}</span></button>)}
        </nav>

        {tab==="logs" && <>
          <div className="ai-section-toolbar">
            <div><h3>Live Call Logs & Transcripts</h3><p>Review AI conversations, outcomes and lead qualification.</p></div>
            <select value={outcome} onChange={e=>setOutcome(e.target.value)}>
              {["Outcome: All","Hot — Visit Booked","Warm — Brochure Sent","Callback Scheduled","Human Handoff","Not Interested"].map(x=><option key={x}>{x}</option>)}
            </select>
          </div>
          <div className="ai-table-wrap"><table className="ai-table">
            <thead><tr><th>LEAD & PHONE</th><th>CAMPAIGN</th><th>DURATION</th><th>AI OUTCOME</th><th>CONFIDENCE</th><th>SENTIMENT</th><th>ACTION</th></tr></thead>
            <tbody>{filteredCalls.map(c=><tr key={c.id}>
              <td><b>{c.name}</b><small>{c.phone} · {c.time}</small></td>
              <td className="ai-campaign-cell">{c.campaign}</td><td className="ai-tabular">{c.duration}</td>
              <td><Pill type={getOutcomeType(c.outcome)}>{c.outcome}</Pill></td>
              <td className="ai-confidence">{c.confidence}%</td>
              <td><Pill type={getOutcomeType(c.sentiment)}>{c.sentiment}</Pill></td>
              <td><button className="ai-listen-button" onClick={()=>openCall(c)}>▶ Listen / Transcript</button></td>
            </tr>)}</tbody>
          </table>{filteredCalls.length===0&&<div className="ai-empty">No call records match your search or filter.</div>}</div>
        </>}

        {tab==="campaigns" && <>
          <div className="ai-section-toolbar"><div><h3>AI Calling Campaigns</h3><p>Monitor campaign delivery, connections and lead qualification.</p></div><button className="ai-primary" onClick={()=>setModal("campaign")}>＋ New AI Campaign</button></div>
          <div className="ai-campaign-grid">{campaigns.map(c=><article className="ai-campaign-card" key={c.id}>
            <div className="ai-campaign-top"><span className="ai-campaign-icon">☎</span><Pill type={c.status==="Active"?"mint":c.status==="Paused"?"amber":"slate"}>{c.status}</Pill></div>
            <small>{c.id} · {c.created}</small><h4>{c.name}</h4><p>{c.project}</p>
            <div className="ai-campaign-meta"><span>Voice Agent</span><b>{c.agent}</b></div>
            <div className="ai-campaign-stats"><div><small>LEADS</small><b>{c.leads}</b></div><div><small>COMPLETED</small><b>{c.completed}</b></div><div><small>CONNECTED</small><b>{c.connected}</b></div><div><small>QUALIFIED</small><b>{c.qualified}</b></div></div>
            <div className="ai-progress"><span style={{width:`${c.leads?Math.min(100,c.completed/c.leads*100):0}%`}}/></div>
            <div className="ai-campaign-actions">{c.status==="Active"?<button className="ai-pause-button" onClick={()=>updateCampaignStatus(c.id,"Paused")}>Ⅱ Pause Campaign</button>:c.status==="Paused"?<button className="ai-resume-button" onClick={()=>updateCampaignStatus(c.id,"Active")}>▶ Resume Campaign</button>:<span className="ai-muted-label">Campaign completed</span>}<button onClick={()=>notify(`${c.name}: campaign details opened`)}>View Details →</button></div>
          </article>)}</div>
        </>}

        {tab==="agents" && <>
          <div className="ai-section-toolbar"><div><h3>Voice Agents & Scripts</h3><p>Manage AI voice personas, calling windows and scripts.</p></div><Pill type="mint">3 Active Agents</Pill></div>
          <div className="ai-agent-grid">{AGENTS.map(a=><article className="ai-agent-card" key={a.name}>
            <div className="ai-agent-heading"><div className="ai-agent-avatar">{a.avatar}</div><div><h3>{a.name}</h3><p>{a.role}</p></div><Pill type="mint">Active</Pill></div>
            <div className="ai-agent-details"><div><small>LANGUAGE</small><b>{a.language}</b></div><div><small>TONE</small><b>{a.tone}</b></div><div><small>TRAI WINDOW</small><b>{a.window}</b></div><div><small>MAX RETRIES</small><b>{a.retries} attempts</b></div></div>
            <div className="ai-agent-stats"><div><small>CALLS TODAY</small><b>{a.calls}</b></div><div><small>CONNECT %</small><b>{a.connect}</b></div></div>
            <button className="ai-script-button" onClick={()=>{setScriptAgent(a.name);setScriptText(`You are ${a.name}, a ${a.role} assistant. Your tone is ${a.tone}. Speak naturally, qualify the buyer's requirements, answer questions accurately and offer a relevant next step.`)}}>Edit Prompt / Script</button>
          </article>)}</div>
        </>}

        {tab==="retry" && <>
          <div className="ai-section-toolbar"><div><h3>Retry & Compliance Queue</h3><p>Scheduled callbacks with TRAI DND protection.</p></div><Pill type="amber">{retries.filter(r=>r.status==="Queued").length} In Queue</Pill></div>
          <div className="ai-table-wrap"><table className="ai-table ai-retry-table">
            <thead><tr><th>LEAD & PHONE</th><th>CAMPAIGN</th><th>RETRY REASON</th><th>NEXT ATTEMPT</th><th>TRAI DND CHECK</th><th>ACTION</th></tr></thead>
            <tbody>{retries.map(r=><tr key={r.id}>
              <td><b>{r.name}</b><small>{r.phone}</small></td><td>{r.campaign}</td><td>{r.reason}</td><td className="ai-tabular">{r.next}</td>
              <td><Pill type={r.dnd==="Clean"?"mint":"coral"}>{r.dnd}</Pill></td>
              <td>{r.status==="Blocked"?<span className="ai-auto-blocked">Auto-Blocked</span>:r.status==="Skipped"?<span className="ai-muted-label">Skipped</span>:r.status==="Retry Initiated"?<span className="ai-positive-label">Retry Initiated</span>:<div className="ai-retry-actions"><button onClick={()=>retryNow(r.id)}>Retry Now</button><button onClick={()=>skipRetry(r.id)}>Skip</button></div>}</td>
            </tr>)}</tbody>
          </table></div>
        </>}
      </section>

      {selectedCall && <div className="ai-drawer-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setSelectedCall(null)}>
        <aside className="ai-drawer">
          <header className="ai-drawer-header">
            <div><div className="ai-drawer-title"><h2>{selectedCall.name}</h2><Pill type={getOutcomeType(selectedCall.outcome)}>{selectedCall.outcome}</Pill></div><p>{selectedCall.phone} · {selectedCall.campaign} · {selectedCall.duration}</p></div>
            <button onClick={()=>{setSelectedCall(null);setPlaying(false)}}>✕</button>
          </header>
          <div className="ai-drawer-body">
            <section className="ai-audio-box">
              <div className="ai-audio-top"><button className="ai-play-button" onClick={()=>setPlaying(!playing)}>{playing?"Ⅱ":"▶"}</button><div className={`ai-waveform ${playing?"is-playing":""}`}>{Array.from({length:46},(_,i)=><i key={i} style={{height:`${12+(Math.abs(Math.sin(i*2.13))*31)}px`,animationDelay:`${i*18}ms`}}/>)}</div></div>
              <div className="ai-audio-bottom"><span>AI Call Recording (Demo)</span><span>{formatTime(elapsed)} / 02:48</span></div>
            </section>

            <section className="ai-lead-details">
              <div><small>BUDGET</small><b>₹1.25 Cr</b></div><div><small>CONFIGURATION</small><b>3 BHK East</b></div>
              <div><small>POSSESSION</small><b>6–12 Months</b></div><div><small>LOAN STATUS</small><b>Pre-approved (HDFC)</b></div>
            </section>

            <section className="ai-qualification"><div><b>AI Qualification Summary</b><Pill type="blue">{selectedCall.confidence}% Conf.</Pill></div><p>Buyer confirmed strong interest in higher-floor East-facing 3BHK in Tower B. Confirmed family site visit for Saturday at 10:30 AM.</p></section>

            <section className="ai-transcript"><h4>TIMESTAMPED TRANSCRIPT</h4>{transcriptLines.map((line,i)=><div className={`ai-chat-row ${line.type}`} key={i}><div className="ai-chat-bubble"><small>{line.time} · {line.speaker}</small><p>{line.text}</p></div></div>)}</section>
          </div>
          <div className="ai-drawer-actions">
            <div><button className="ai-handoff-button" onClick={()=>{notify(`Human handoff initiated for ${selectedCall.name}`);setSelectedCall(null)}}>Human Handoff / Pause AI</button><button className="ai-whatsapp-button" onClick={()=>notify(`WhatsApp follow-up prepared for ${selectedCall.name}`)}>Send WhatsApp Follow-up</button></div>
            <button className="ai-schedule-button" onClick={()=>notify(`Site visit scheduling started for ${selectedCall.name}`)}>▦ Schedule Site Visit</button>
          </div>
        </aside>
      </div>}

      {modal==="campaign" && <Modal title="Create New AI Calling Campaign" onClose={()=>setModal("")} footer={<><button className="ai-secondary-button" onClick={()=>setModal("")}>Cancel</button><button className="ai-primary" onClick={launchCampaign}>Launch Campaign</button></>}>
        <div className="ai-form-grid">
          <label className="ai-full-field">Campaign Name *<input placeholder="e.g. Festive Launch Recall" value={campaignForm.name} onChange={e=>setCampaignForm({...campaignForm,name:e.target.value})}/></label>
          <label>Project<select value={campaignForm.project} onChange={e=>setCampaignForm({...campaignForm,project:e.target.value})}>{["Skyline Residency","Emerald Heights Phase 2","Horizon Business Park"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Voice Agent<select value={campaignForm.agent} onChange={e=>setCampaignForm({...campaignForm,agent:e.target.value})}>{["Aarohi","Kabir","Meera"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Language<select value={campaignForm.language} onChange={e=>setCampaignForm({...campaignForm,language:e.target.value})}>{["Hindi + English","Hindi","English"].map(x=><option key={x}>{x}</option>)}</select></label>
          <label>Daily Cap<input type="number" value={campaignForm.cap} onChange={e=>setCampaignForm({...campaignForm,cap:e.target.value})}/></label>
          <label>Target Leads Count<input type="number" value={campaignForm.leads} onChange={e=>setCampaignForm({...campaignForm,leads:e.target.value})}/></label>
          <label>TRAI Calling Window<select value={campaignForm.window} onChange={e=>setCampaignForm({...campaignForm,window:e.target.value})}>{["09:30 AM – 07:30 PM","09:00 AM – 08:00 PM","09:00 AM – 07:00 PM"].map(x=><option key={x}>{x}</option>)}</select></label>
        </div>
      </Modal>}

      {scriptAgent && <Modal title={`Edit ${scriptAgent} Prompt / Script`} onClose={()=>setScriptAgent(null)} footer={<><button className="ai-secondary-button" onClick={()=>setScriptAgent(null)}>Cancel</button><button className="ai-primary" onClick={saveScript}>Save Script</button></>}>
        <label className="ai-script-label">Voice Agent System Prompt<textarea rows="8" value={scriptText} onChange={e=>setScriptText(e.target.value)}/></label>
        <p className="ai-script-note">Changes are demo-only and are not connected to a live voice service.</p>
      </Modal>}

      {toast && <div className="ai-toast"><span>✓</span>{toast}</div>}
    </div>
  );
}
