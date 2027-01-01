
import React, { useMemo, useState } from "react";
import "./TeamHierarchyPage.css";

const INITIAL_EMPLOYEES = [
  {id:1, initials:"RA", name:"Rajesh Agarwal", role:"Managing Director", dept:"Executive", reportsTo:"—", leads:0, visits:0, target:96, attendance:"Present", city:"Indore", project:"All Projects", ai:true, bookings:0, time:"09:00 AM", site:"Indore Office"},
  {id:2, initials:"PN", name:"Priya Nair", role:"Sales Head", dept:"Closing/Sales", reportsTo:"Rajesh Agarwal", leads:74, visits:31, target:108, attendance:"Present", city:"Indore", project:"Skyline Residency", ai:true, bookings:9, time:"09:10 AM", site:"Indore Office"},
  {id:3, initials:"VD", name:"Vikram Desai", role:"Construction Head", dept:"Construction/Site", reportsTo:"Rajesh Agarwal", leads:0, visits:0, target:92, attendance:"On Field", city:"Indore", project:"All Projects", ai:false, bookings:0, time:"08:45 AM", site:"GPS Verified · All Projects"},
  {id:4, initials:"NV", name:"Neha Verma", role:"CP Relations Head", dept:"CP Relations", reportsTo:"Rajesh Agarwal", leads:49, visits:19, target:94, attendance:"Present", city:"Indore", project:"Horizon Business Park", ai:true, bookings:6, time:"09:22 AM", site:"Indore Office"},
  {id:5, initials:"AJ", name:"Amit Joshi", role:"Pre-Sales & AI Lead", dept:"Pre-Sales", reportsTo:"Rajesh Agarwal", leads:62, visits:24, target:99, attendance:"Present", city:"Indore", project:"All Projects", ai:true, bookings:5, time:"09:05 AM", site:"Indore Office"},
  {id:6, initials:"RK", name:"Rohan Kulkarni", role:"Sr. Closing Manager", dept:"Closing/Sales", reportsTo:"Priya Nair", leads:58, visits:26, target:95, attendance:"On Field", city:"Pune", project:"Skyline Residency", ai:true, bookings:7, time:"09:28 AM", site:"GPS Verified · Skyline Residency"},
  {id:7, initials:"SD", name:"Sneha Deshmukh", role:"Post-Sales Manager", dept:"Post-Sales/CRM", reportsTo:"Priya Nair", leads:28, visits:6, target:89, attendance:"Present", city:"Indore", project:"All Projects", ai:false, bookings:0, time:"09:16 AM", site:"Indore Office"},
  {id:8, initials:"KM", name:"Karan Malhotra", role:"Project Manager - Skyline", dept:"Construction/Site", reportsTo:"Vikram Desai", leads:0, visits:0, target:91, attendance:"On Field", city:"Indore", project:"Skyline Residency", ai:false, bookings:0, time:"08:50 AM", site:"GPS Verified · Skyline Residency"},
  {id:9, initials:"AT", name:"Anjali Tiwari", role:"Inventory Coordinator", dept:"Accounts", reportsTo:"Neha Verma", leads:18, visits:4, target:86, attendance:"Present", city:"Indore", project:"All Projects", ai:false, bookings:0, time:"09:30 AM", site:"Indore Office"},
  {id:10, initials:"VS", name:"Vikram Singh", role:"Sales Executive", dept:"Closing/Sales", reportsTo:"Rohan Kulkarni", leads:42, visits:15, target:74, attendance:"Late", city:"Indore", project:"Emerald Heights Phase 2", ai:true, bookings:0, time:"10:18 AM", site:"Indore Office"},
  {id:11, initials:"PA", name:"Pooja Agarwal", role:"Pre-Sales Executive", dept:"Pre-Sales", reportsTo:"Amit Joshi", leads:54, visits:18, target:88, attendance:"Present", city:"Ujjain", project:"Skyline Residency", ai:true, bookings:0, time:"09:12 AM", site:"Indore Office"},
  {id:12, initials:"SR", name:"Siddharth Rao", role:"Site Engineer - Tower B", dept:"Construction/Site", reportsTo:"Karan Malhotra", leads:0, visits:0, target:93, attendance:"On Field", city:"Indore", project:"Skyline Residency", ai:false, bookings:0, time:"08:55 AM", site:"GPS Verified · Skyline Residency"},
  {id:13, initials:"MP", name:"Manish Patidar", role:"Field Executive", dept:"Closing/Sales", reportsTo:"Rohan Kulkarni", leads:36, visits:22, target:84, attendance:"On Field", city:"Indore", project:"Emerald Heights Phase 2", ai:true, bookings:0, time:"09:35 AM", site:"GPS Verified · Emerald Heights"},
  {id:14, initials:"DC", name:"Divya Chouhan", role:"Telecaller", dept:"Pre-Sales", reportsTo:"Amit Joshi", leads:31, visits:8, target:68, attendance:"Absent", city:"Indore", project:"Skyline Residency", ai:true, bookings:0, time:"—", site:"—"},
  {id:15, initials:"HS", name:"Harsh Soni", role:"Sales Executive", dept:"Closing/Sales", reportsTo:"Rohan Kulkarni", leads:44, visits:16, target:91, attendance:"Present", city:"Indore", project:"Horizon Business Park", ai:true, bookings:0, time:"09:18 AM", site:"Indore Office"},
  {id:16, initials:"KS", name:"Kriti Sharma", role:"CP Coordinator", dept:"CP Relations", reportsTo:"Neha Verma", leads:29, visits:12, target:82, attendance:"Present", city:"Indore", project:"All Projects", ai:false, bookings:0, time:"09:24 AM", site:"Indore Office"}
];

const DEPARTMENTS = [
  "Executive","Closing/Sales","Construction/Site","CP Relations",
  "Pre-Sales","Post-Sales/CRM","Accounts"
];

const MANAGERS = [
  "Rajesh Agarwal","Priya Nair","Vikram Desai","Neha Verma",
  "Amit Joshi","Rohan Kulkarni","Anjali Tiwari"
];

const MODULES = [
  "Leads","Inventory","Sales","Construction",
  "CP Mgmt","AI Calling","Team","Billing"
];

const INITIAL_PERMISSIONS = {
  "Owner/Admin": [["V","E","X"],["V","E","X"],["V","E","X"],["V","E","X"],["V","E","X"],["V","E","X"],["V","E","X"],["V","E","X"]],
  "Sales Head": [["V","E","X"],["V","E"],["V","E","X"],["V"],["V","E"],["V","E"],["V"],["V"]],
  "Closing Manager": [["V","E"],["V"],["V","E"],[],["V"],["V"],[],[]],
  "Pre-Sales Exec": [["V","E"],["V"],[],[],[],["V"],[],[]],
  "Field Exec": [["V","E"],["V"],[],[],["V"],[],[],[]],
  "Site Engineer": [[],["V"],[],["V","E"],[],[],[],[]],
  "CP Manager": [["V"],["V"],[],[],["V","E","X"],[],[],["V"]]
};

const ROLE_LIST = Object.keys(INITIAL_PERMISSIONS);

const initials = name =>
  name.split(" ").map(part => part[0]).slice(0,2).join("").toUpperCase();

const statusClass = status =>
  status.toLowerCase().replaceAll(" ","-");

export default function TeamHierarchyPage() {
  const [employees,setEmployees] = useState(INITIAL_EMPLOYEES);
  const [activeTab,setActiveTab] = useState("directory");
  const [search,setSearch] = useState("");
  const [deptFilter,setDeptFilter] = useState("All");
  const [statusFilter,setStatusFilter] = useState("All");
  const [selected,setSelected] = useState(null);
  const [showAdd,setShowAdd] = useState(false);
  const [toast,setToast] = useState("");
  const [collapsed,setCollapsed] = useState({});
  const [zoom,setZoom] = useState(80);

  const [reportEmployee,setReportEmployee] = useState("Vikram Singh");
  const [reportManager,setReportManager] = useState("Priya Nair");
  const [transferFrom,setTransferFrom] = useState("Divya Chouhan");
  const [transferTo,setTransferTo] = useState("Pooja Agarwal");

  const [permissions,setPermissions] = useState(INITIAL_PERMISSIONS);

  const [form,setForm] = useState({
    name:"",email:"",phone:"",dept:"Closing/Sales",
    role:"",reportsTo:"Rajesh Agarwal",city:"Indore",
    quota:"₹2.5 Cr",ai:true
  });

  const notify = message => {
    setToast(message);
    window.clearTimeout(window.__teamToast);
    window.__teamToast = window.setTimeout(()=>setToast(""),2800);
  };

  const filteredEmployees = useMemo(() => {
    return employees.filter(employee => {
      const matchesDept =
        deptFilter === "All" || employee.dept === deptFilter;

      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && employee.attendance !== "Absent" && employee.attendance !== "Inactive") ||
        (statusFilter === "Field Visit" && employee.attendance === "On Field") ||
        (statusFilter === "On Leave" && employee.attendance === "Absent") ||
        (statusFilter === "Inactive" && employee.attendance === "Inactive");

      const text =
        `${employee.name} ${employee.role} ${employee.dept} ${employee.city}`.toLowerCase();

      return matchesDept && matchesStatus && text.includes(search.toLowerCase());
    });
  },[employees,deptFilter,statusFilter,search]);

  const updateEmployee = (name,changes) => {
    setEmployees(previous =>
      previous.map(employee =>
        employee.name === name ? {...employee,...changes} : employee
      )
    );
  };

  const markPresent = name => {
    updateEmployee(name,{attendance:"Present"});
    notify(`${name} marked present.`);
  };

  const addEmployee = event => {
    event.preventDefault();

    if(!form.name.trim() || !form.email.trim() ||
       !form.phone.trim() || !form.role.trim()) {
      notify("Please complete all required fields.");
      return;
    }

    const employee = {
      id:Date.now(),
      initials:initials(form.name),
      name:form.name.trim(),
      role:form.role.trim(),
      dept:form.dept,
      reportsTo:form.reportsTo,
      leads:0,
      visits:0,
      target:0,
      attendance:"Present",
      city:form.city || "Indore",
      project:"All Projects",
      ai:form.ai,
      bookings:0,
      time:"—",
      site:"Indore Office",
      email:form.email,
      phone:form.phone
    };

    setEmployees(previous=>[employee,...previous]);
    setShowAdd(false);
    setForm({
      name:"",email:"",phone:"",dept:"Closing/Sales",
      role:"",reportsTo:"Rajesh Agarwal",city:"Indore",
      quota:"₹2.5 Cr",ai:true
    });
    notify("Employee added successfully.");
  };

  const updateReporting = () => {
    if(reportEmployee === reportManager) {
      notify("An employee cannot report to themselves.");
      return;
    }

    updateEmployee(reportEmployee,{reportsTo:reportManager});
    notify(`${reportEmployee}'s reporting line updated.`);
  };

  const transferLeads = () => {
    if(transferFrom === transferTo) {
      notify("Choose two different employees.");
      return;
    }

    const from = employees.find(e=>e.name===transferFrom);
    const to = employees.find(e=>e.name===transferTo);

    if(!from || !to) return;

    updateEmployee(transferFrom,{leads:0});
    updateEmployee(transferTo,{leads:from.leads+to.leads});
    notify(`${from.leads} leads transferred to ${to.name}.`);
  };

  const exportCSV = () => {
    const header = [
      "Name","Role","Department","Reports To",
      "Leads","Visits","Target","Attendance"
    ];

    const rows = employees.map(e=>[
      e.name,e.role,e.dept,e.reportsTo,
      e.leads,e.visits,`${e.target}%`,e.attendance
    ]);

    const csv = [header,...rows]
      .map(row=>row.map(value=>
        `"${String(value).replaceAll('"','""')}"`
      ).join(","))
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv],{type:"text/csv;charset=utf-8;"})
    );

    const link = document.createElement("a");
    link.href = url;
    link.download = "samvix-team-directory.csv";
    link.click();
    URL.revokeObjectURL(url);
    notify("Employee directory exported.");
  };

  const renderNode = (employee,depth=0) => {
    const children = employees.filter(
      e=>e.reportsTo===employee.name
    );

    const colors = {
      "Rajesh Agarwal":"#2563EB",
      "Priya Nair":"#F59E0B",
      "Vikram Desai":"#0D9488",
      "Neha Verma":"#F43F5E",
      "Amit Joshi":"#00C292"
    };

    return (
      <div className={`org-node-wrap depth-${depth}`} key={employee.id}>
        <button className="org-node" onClick={()=>setSelected(employee)}>
          <span
            className="org-avatar"
            style={{background:colors[employee.name] || "#64748B"}}
          >
            {employee.initials}
          </span>

          <span className="org-node-copy">
            <b>{employee.name}</b>
            <small>{employee.role}</small>
            <em>{employee.dept}</em>
          </span>

          <span className={`target-chip ${employee.target>=90?"good":"low"}`}>
            {employee.target}%
          </span>
        </button>

        {children.length>0 && (
          <button
            className="branch-toggle"
            onClick={()=>setCollapsed(p=>({...p,[employee.name]:!p[employee.name]}))}
          >
            {collapsed[employee.name]?"+":"−"}
          </button>
        )}

        {!collapsed[employee.name] && children.length>0 && (
          <div className="org-children">
            {children.map(child=>renderNode(child,depth+1))}
          </div>
        )}
      </div>
    );
  };

  const tabs = [
    ["directory","Employee Directory",employees.length],
    ["permissions","Roles & Permissions Matrix",null],
    ["attendance","Attendance & Field Roster",null],
    ["reporting","Reporting & Reassignment",null]
  ];

  const selectedReports = selected
    ? employees.filter(e=>e.reportsTo===selected.name)
    : [];

  return (
    <div className="team-page">

      <header className="team-heading">
        <div>
          <div className="team-title-row">
            <h1>Team &amp; Hierarchy</h1>
            <span className="owner-badge">OWNER ADMIN</span>
          </div>
          <p>Samvix AI · Real Estate Developer Workspace</p>
        </div>

        <div className="team-search">
          <span>⌕</span>
          <input
            value={search}
            onChange={e=>setSearch(e.target.value)}
            placeholder="Search employees, roles, depts..."
          />
        </div>
      </header>

      <div className="team-info-strip">
        <div>
          <span className="info-pill blue-pill">Developer Workspace</span>
          <span className="info-pill mint-pill">9 AI Calling Seats Assigned</span>
        </div>
        <span>
          Team &amp; Hierarchy is included in Basic Tool Inclusion across all plans.
        </span>
      </div>

      <section className="team-kpis">
        <div className="team-kpi mint-kpi">
          <span className="kpi-icon">♙</span>
          <label>TOTAL HEADCOUNT</label>
          <strong>{employees.length}</strong>
          <small>15 Active · 1 Leave</small>
        </div>

        <div className="team-kpi blue-kpi">
          <span className="kpi-icon">⌖</span>
          <label>ACTIVE &amp; PRESENT TODAY</label>
          <strong>94%</strong>
          <small>5 On Field (GPS)</small>
        </div>

        <div className="team-kpi coral-kpi">
          <span className="kpi-icon">◎</span>
          <label>TARGET ACHIEVEMENT</label>
          <strong>89%</strong>
          <small>Top: Priya</small>
        </div>

        <div className="team-kpi amber-kpi">
          <span className="kpi-icon">♧</span>
          <label>AVG LEADS / EXECUTIVE</label>
          <strong>44</strong>
          <small>1 Late Check-in</small>
        </div>
      </section>

      <section className="team-overview-grid">
        <div className="team-card org-card">
          <div className="card-heading">
            <div>
              <h2>Interactive Org Chart &amp; Reporting Tree</h2>
              <p>
                Click any employee node to view profile &amp; permissions.
                Use (− / +) to collapse branches.
              </p>
            </div>

            <div className="zoom-controls">
              <button onClick={()=>setZoom(z=>Math.max(55,z-5))}>−</button>
              <b>{zoom}%</b>
              <button onClick={()=>setZoom(z=>Math.min(110,z+5))}>+</button>
              <button onClick={()=>{setZoom(80);setCollapsed({});}}>Reset</button>
            </div>
          </div>

          <div className="org-canvas">
            <div
              className="org-tree"
              style={{
                transform:`scale(${zoom/80})`,
                transformOrigin:"top center"
              }}
            >
              {renderNode(employees[0])}
            </div>
          </div>
        </div>

        <div className="team-side-stack">
          <div className="team-card department-card">
            <div className="card-heading">
              <h2>Department Headcount</h2>
            </div>

            <div className="department-content">
              <div className="department-donut">
                <div>
                  <b>{employees.length}</b>
                  <small>STAFF</small>
                </div>
              </div>

              <div className="department-legend">
                {[
                  ["Closing/Sales",5,"#00C292"],
                  ["Construction/Site",3,"#F59E0B"],
                  ["Pre-Sales",3,"#38BDF8"],
                  ["CP Relations",2,"#2563EB"],
                  ["Executive",1,"#F43F5E"],
                  ["Post-Sales/CRM",1,"#6366F1"]
                ].map(item=>(
                  <div key={item[0]}>
                    <i style={{background:item[2]}}/>
                    <span>{item[0]}</span>
                    <b>{item[1]}</b>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="team-card attendance-snapshot">
            <div className="card-heading">
              <h2>Today's Attendance Snapshot</h2>
            </div>

            {[
              ["Present (Office)",9,56,"#00C292"],
              ["On Field (GPS)",5,31,"#2563EB"],
              ["Late Check-in",1,6,"#F59E0B"],
              ["Absent / On Leave",1,6,"#F43F5E"]
            ].map(row=>(
              <div className="snapshot-row" key={row[0]}>
                <div>
                  <span>{row[0]}</span>
                  <b>{row[1]} <small>({row[2]}%)</small></b>
                </div>
                <div className="snapshot-track">
                  <i style={{width:`${row[2]}%`,background:row[3]}}/>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="team-performance-grid">
        <div className="team-card performance-card">
          <div className="card-heading">
            <div>
              <h2>Department Target vs Achieved</h2>
              <p>Average quota completion % across active teams</p>
            </div>
            <div className="chart-legend">
              <span><i className="legend-target"/>Target</span>
              <span><i className="legend-achieved"/>Achieved</span>
            </div>
          </div>

          <div className="bar-chart">
            {[
              ["Executive",96],
              ["Closing",90],
              ["Construction",92],
              ["CP",88],
              ["Pre-Sales",85],
              ["Post-Sales",89]
            ].map(([name,value])=>(
              <div className="bar-group" key={name}>
                <div className="bar-pair">
                  <i className="target-bar" style={{height:"83%"}}/>
                  <i
                    className={`achieved-bar ${value>=90?"mint-bar":"blue-bar"}`}
                    style={{height:`${value/120*100}%`}}
                  />
                </div>
                <b>{value}%</b>
                <small>{name}</small>
              </div>
            ))}
          </div>
        </div>

        <div className="team-card leaderboard-card">
          <div className="card-heading">
            <div>
              <h2>Top Performing Executives</h2>
              <p>Click any row to inspect employee profile</p>
            </div>
            <span className="leaderboard-label">LEADERBOARD</span>
          </div>

          {[
            ["🥇","Priya Nair","PN",108,9],
            ["🥈","Amit Joshi","AJ",99,5],
            ["🥉","Rohan Kulkarni","RK",95,7],
            ["4","Neha Verma","NV",94,6],
            ["5","Siddharth Rao","SR",93,0]
          ].map(row=>{
            const employee = employees.find(e=>e.name===row[1]);

            return (
              <button
                className="leader-row"
                key={row[1]}
                onClick={()=>employee&&setSelected(employee)}
              >
                <span className="rank">{row[0]}</span>
                <span className="leader-avatar">{row[2]}</span>
                <span className="leader-name">
                  <b>{row[1]}</b>
                  <i>
                    <em
                      style={{
                        width:`${Math.min(row[3],110)/110*100}%`,
                        background:row[3]>=94?"#00C292":"#2563EB"
                      }}
                    />
                  </i>
                </span>
                <strong>{row[3]}%</strong>
                <small>{row[4]} bookings</small>
              </button>
            );
          })}
        </div>
      </section>

      <section className="team-card workspace-card">
        <div className="workspace-top">
          <div className="team-tabs">
            {tabs.map(([id,label,count])=>(
              <button
                key={id}
                className={activeTab===id?"active":""}
                onClick={()=>setActiveTab(id)}
              >
                {label}
                {count!==null&&<span>{count}</span>}
              </button>
            ))}
          </div>

          <div className="workspace-actions">
            <button className="secondary-btn" onClick={exportCSV}>
              ⇩ Export CSV
            </button>
            <button className="primary-btn" onClick={()=>setShowAdd(true)}>
              ＋ Add Employee
            </button>
          </div>
        </div>

        {activeTab==="directory" && (
          <div className="tab-content">
            <div className="filter-row">
              <select value={deptFilter} onChange={e=>setDeptFilter(e.target.value)}>
                <option>All</option>
                {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
              </select>

              <select value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}>
                <option>All</option>
                <option>Active</option>
                <option>Field Visit</option>
                <option>On Leave</option>
                <option>Inactive</option>
              </select>

              <span>Showing {filteredEmployees.length} of {employees.length} employees</span>
            </div>

            <div className="table-scroll">
              <table className="team-table">
                <thead>
                  <tr>
                    <th><input type="checkbox" aria-label="Select all"/></th>
                    <th>EMPLOYEE</th>
                    <th>ROLE &amp; DEPT</th>
                    <th>REPORTS TO</th>
                    <th>LEADS</th>
                    <th>VISITS</th>
                    <th>TARGET %</th>
                    <th>ATTENDANCE</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map(employee=>(
                    <tr key={employee.id}>
                      <td><input type="checkbox" aria-label={`Select ${employee.name}`}/></td>

                      <td>
                        <div className="employee-cell">
                          <span className="employee-avatar">{employee.initials}</span>
                          <span>
                            <b>
                              {employee.name}
                              {employee.ai&&<i className="ai-badge">AI</i>}
                            </b>
                            <small>{employee.city} · {employee.project}</small>
                          </span>
                        </div>
                      </td>

                      <td>
                        <b>{employee.role}</b>
                        <small className="sub-cell">{employee.dept}</small>
                      </td>

                      <td>{employee.reportsTo}</td>
                      <td>{employee.leads}</td>
                      <td>{employee.visits}</td>

                      <td>
                        <div className="target-cell">
                          <i>
                            <em
                              style={{
                                width:`${Math.min(employee.target,120)/120*100}%`,
                                background:employee.target>=90?"#00C292":employee.target>=80?"#2563EB":"#F59E0B"
                              }}
                            />
                          </i>
                          <b>{employee.target}%</b>
                        </div>
                      </td>

                      <td>
                        <span className={`status-pill ${statusClass(employee.attendance)}`}>
                          {employee.attendance}
                        </span>
                      </td>

                      <td>
                        <div className="row-actions">
                          <button onClick={()=>setSelected(employee)}>View</button>
                          <button
                            className="deactivate-btn"
                            onClick={()=>{
                              updateEmployee(employee.name,{attendance:"Inactive"});
                              notify(`${employee.name} marked inactive.`);
                            }}
                          >
                            Deactivate
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredEmployees.length===0&&(
                <div className="empty-state">No employees match your filters.</div>
              )}
            </div>
          </div>
        )}

        {activeTab==="permissions" && (
          <div className="tab-content">
            <p className="tab-help">
              Click any toggle pill (V = View, E = Edit, X = Export) to update role permissions live.
            </p>

            <div className="table-scroll">
              <table className="permissions-table">
                <thead>
                  <tr>
                    <th>ROLE</th>
                    {MODULES.map(module=><th key={module}>{module.toUpperCase()}</th>)}
                  </tr>
                </thead>

                <tbody>
                  {ROLE_LIST.map(role=>(
                    <tr key={role}>
                      <td><b>{role}</b></td>
                      {MODULES.map((module,index)=>(
                        <td key={module}>
                          <div className="permission-pills">
                            {["V","E","X"].map(code=>(
                              <button
                                key={code}
                                className={`permission ${permissions[role][index].includes(code)?`perm-${code.toLowerCase()}`:""}`}
                                onClick={()=>{
                                  setPermissions(previous=>({
                                    ...previous,
                                    [role]:previous[role].map((list,i)=>
                                      i===index
                                        ? list.includes(code)
                                          ? list.filter(item=>item!==code)
                                          : [...list,code]
                                        : list
                                    )
                                  }));
                                }}
                              >
                                {code}
                              </button>
                            ))}
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="permission-key">
              <span><i className="perm-v"/> V View</span>
              <span><i className="perm-e"/> E Edit</span>
              <span><i className="perm-x"/> X Export</span>
            </div>
          </div>
        )}

        {activeTab==="attendance" && (
          <div className="tab-content">
            <div className="table-scroll">
              <table className="team-table attendance-table">
                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>CHECK-IN TIME</th>
                    <th>GPS / FIELD SITE</th>
                    <th>STATUS</th>
                    <th>QUICK ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.filter(e=>e.id<=10).map(employee=>(
                    <tr key={employee.id}>
                      <td>
                        <b>{employee.name}</b>
                        <small className="sub-cell">{employee.role} · {employee.dept}</small>
                      </td>
                      <td className="numeric">{employee.time}</td>
                      <td>
                        {employee.site.startsWith("GPS")
                          ? <span className="gps-pill">{employee.site}</span>
                          : employee.site}
                      </td>
                      <td>
                        <span className={`status-pill ${statusClass(employee.attendance)}`}>
                          {employee.attendance}
                        </span>
                      </td>
                      <td>
                        {employee.attendance==="Present"
                          ? "—"
                          : <button className="mark-present" onClick={()=>markPresent(employee.name)}>Mark Present</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab==="reporting" && (
          <div className="tab-content reassignment-grid">
            <div className="reassign-card">
              <h3>Change Reporting Manager</h3>
              <p>Updates the hierarchy tree immediately when someone moves teams.</p>

              <label>EMPLOYEE</label>
              <select value={reportEmployee} onChange={e=>setReportEmployee(e.target.value)}>
                {employees.filter(e=>e.id!==1).map(e=>(
                  <option key={e.id}>{e.name}</option>
                ))}
              </select>

              <label>NEW REPORTING MANAGER</label>
              <select value={reportManager} onChange={e=>setReportManager(e.target.value)}>
                {MANAGERS.map(manager=><option key={manager}>{manager}</option>)}
              </select>

              <button className="primary-btn full-btn" onClick={updateReporting}>
                Update Reporting Line
              </button>
            </div>

            <div className="reassign-card">
              <h3>Bulk Transfer Leads</h3>
              <p>Safely reassign active leads from an executive on leave to an active peer.</p>

              <label>FROM EMPLOYEE</label>
              <select value={transferFrom} onChange={e=>setTransferFrom(e.target.value)}>
                {employees.filter(e=>e.leads>0).map(e=>(
                  <option key={e.id} value={e.name}>{e.name} ({e.leads} leads)</option>
                ))}
              </select>

              <label>TO EXECUTIVE</label>
              <select value={transferTo} onChange={e=>setTransferTo(e.target.value)}>
                {employees.filter(e=>e.leads>0).map(e=>(
                  <option key={e.id} value={e.name}>{e.name} ({e.leads} leads)</option>
                ))}
              </select>

              <button className="mint-action full-btn" onClick={transferLeads}>
                Transfer All Leads
              </button>
            </div>
          </div>
        )}
      </section>

      {showAdd&&(
        <div className="team-overlay" onMouseDown={e=>e.target===e.currentTarget&&setShowAdd(false)}>
          <form className="add-employee-modal" onSubmit={addEmployee}>
            <div className="modal-dark-head">
              <h2>Add New Employee</h2>
              <button type="button" onClick={()=>setShowAdd(false)}>×</button>
            </div>

            <div className="add-form-grid">
              <label>
                Full Name *
                <input required value={form.name} onChange={e=>setForm(p=>({...p,name:e.target.value}))} placeholder="Employee name"/>
              </label>

              <label>
                Email *
                <input required type="email" value={form.email} onChange={e=>setForm(p=>({...p,email:e.target.value}))} placeholder="name@company.com"/>
              </label>

              <label>
                Phone (+91) *
                <input required value={form.phone} onChange={e=>setForm(p=>({...p,phone:e.target.value}))} placeholder="98765 43210"/>
              </label>

              <label>
                Department
                <select value={form.dept} onChange={e=>setForm(p=>({...p,dept:e.target.value}))}>
                  {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
                </select>
              </label>

              <label>
                Role *
                <input required value={form.role} onChange={e=>setForm(p=>({...p,role:e.target.value}))} placeholder="e.g. Sales Executive"/>
              </label>

              <label>
                Reports To
                <select value={form.reportsTo} onChange={e=>setForm(p=>({...p,reportsTo:e.target.value}))}>
                  {MANAGERS.map(m=><option key={m}>{m}</option>)}
                </select>
              </label>

              <label>
                City
                <input value={form.city} onChange={e=>setForm(p=>({...p,city:e.target.value}))}/>
              </label>

              <label>
                Target Quota
                <input value={form.quota} onChange={e=>setForm(p=>({...p,quota:e.target.value}))}/>
              </label>

              <label className="ai-seat-check">
                <input type="checkbox" checked={form.ai} onChange={e=>setForm(p=>({...p,ai:e.target.checked}))}/>
                Assign AI Calling Seat
              </label>

              <div className="modal-actions">
                <button type="button" className="secondary-btn" onClick={()=>setShowAdd(false)}>Cancel</button>
                <button className="primary-btn" type="submit">Add Employee</button>
              </div>
            </div>
          </form>
        </div>
      )}

      {selected&&(
        <div className="team-overlay drawer-overlay" onMouseDown={e=>e.target===e.currentTarget&&setSelected(null)}>
          <aside className="employee-drawer">
            <div className="drawer-head">
              <button className="drawer-close" onClick={()=>setSelected(null)}>×</button>

              <div className="drawer-person">
                <span className="drawer-avatar">{selected.initials}</span>
                <div>
                  <h2>
                    {selected.name}
                    <span className="active-tag">
                      {selected.attendance==="Inactive"?"Inactive":"Active"}
                    </span>
                  </h2>
                  <p>{selected.role} · {selected.dept}</p>
                </div>
              </div>

              <div className="drawer-actions">
                <button onClick={()=>notify(`Calling ${selected.name} (demo).`)}>Call</button>
                <button onClick={()=>notify(`Opening WhatsApp for ${selected.name} (demo).`)}>WhatsApp</button>
                <button onClick={()=>notify(`Email action for ${selected.name} (demo).`)}>Email</button>
              </div>
            </div>

            <div className="drawer-body">
              <div className="profile-stats">
                {[
                  ["LEADS",selected.leads],
                  ["VISITS",selected.visits],
                  ["BOOKINGS",selected.bookings||0],
                  ["TARGET",`${selected.target}%`]
                ].map(item=>(
                  <div key={item[0]}>
                    <b>{item[1]}</b>
                    <small>{item[0]}</small>
                  </div>
                ))}
              </div>

              <div className="profile-section">
                <h4>REPORTING LINE</h4>
                <div className="reporting-line">
                  <span>Reports To</span>
                  <b>{selected.reportsTo}</b>
                </div>

                <h4>DIRECT REPORTS ({selectedReports.length})</h4>
                <div className="report-chips">
                  {selectedReports.length
                    ? selectedReports.map(e=><span key={e.id}>{e.name}</span>)
                    : <span>No direct reports</span>}
                </div>
              </div>

              <div className="profile-section">
                <h4>MODULE ACCESS TOGGLES</h4>
                <div className="access-grid">
                  {["View Records","Edit / Update","Delete Records","Export CSV"].map((item,index)=>(
                    <label key={item}>
                      <input type="checkbox" defaultChecked={[0,1,3].includes(index)}/>
                      {item}
                    </label>
                  ))}
                </div>
              </div>

              <div className="profile-section">
                <h4>RECENT ACTIVITY &amp; AUDIT LOG</h4>
                <div className="activity-log">Closed 3 BHK East-facing unit B-1202.</div>
                <div className="activity-log">Led Monday closing pipeline standup.</div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {toast&&<div className="team-toast">✓ {toast}</div>}
    </div>
  );
}
