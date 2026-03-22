import { useState, useCallback, useRef } from "react";

// ─── ROLES ───
const ROLES = {
  superadmin: { label: "Super Admin", color: "#DC2626", permissions: ["all","meta","manage_admins"] },
  admin:      { label: "Admin",       color: "#7C3AED", permissions: ["all","meta"] },
  supervisor: { label: "Supervisor",  color: "#2563EB", permissions: ["view_all","edit_all","assign","reports","import"] },
  agent:      { label: "Agent",       color: "#059669", permissions: ["view_own","edit_own","add_leads"] },
};

const USERS_INIT = [
  { id:1, name:"Rajesh Sharma",   email:"rajesh@propdesk.in", role:"superadmin", active:true },
  { id:2, name:"Priya Singhania", email:"priya@propdesk.in",  role:"admin",      active:true },
  { id:3, name:"Rahul Deshpande", email:"rahul@propdesk.in",  role:"supervisor", active:true },
  { id:4, name:"Amit Kulkarni",   email:"amit@propdesk.in",   role:"agent",      active:true },
  { id:5, name:"Neha Tiwari",     email:"neha@propdesk.in",   role:"agent",      active:true },
  { id:6, name:"Sanjay Mane",     email:"sanjay@propdesk.in", role:"agent",      active:false },
];

const LEADS_INIT = [
  { id:1, name:"Arjun Mehta",     email:"arjun@email.com",    phone:"+91 98765 43210", source:"Website",     status:"Hot",  assignedTo:"Priya Singhania", notes:"Looking for 3BHK in Baner",    budget:12500000, createdAt:"2026-03-10", metaData:null },
  { id:2, name:"Sneha Kulkarni",  email:"sneha.k@email.com",  phone:"+91 87654 32109", source:"Referral",    status:"Warm", assignedTo:"Rahul Deshpande", notes:"Budget 1.2Cr, gated community", budget:12000000, createdAt:"2026-03-05", metaData:null },
  { id:3, name:"Vikram Joshi",    email:"vikram.j@email.com", phone:"+91 76543 21098", source:"MagicBricks", status:"Cold", assignedTo:"Priya Singhania", notes:"Investor, 2BHK rental yield",  budget:7500000,  createdAt:"2026-02-28", metaData:null },
  { id:4, name:"Ananya Deshmukh", email:"ananya.d@email.com", phone:"+91 65432 10987", source:"Walk-in",     status:"Hot",  assignedTo:"Amit Kulkarni",   notes:"Ready to book, home loan",     budget:32000000, createdAt:"2026-03-15", metaData:null },
  { id:5, name:"Rohan Patil",     email:"rohan.p@email.com",  phone:"+91 54321 09876", source:"Meta Ad",     status:"New",  assignedTo:"Rahul Deshpande", notes:"Campaign: Pune 3BHK | Ad: Baner Premium", budget:5000000, createdAt:"2026-03-18", metaData:{ campaignName:"Pune 3BHK Launch", adName:"Baner Premium", leadgenId:"lg_98765" } },
  { id:6, name:"Meera Iyer",      email:"meera.i@email.com",  phone:"+91 91234 56789", source:"Meta Ad",     status:"Warm", assignedTo:"Neha Tiwari",     notes:"Campaign: NRI Buyers | Ad: Koregaon Park", budget:25000000, createdAt:"2026-03-12", metaData:{ campaignName:"NRI Buyers", adName:"KP Luxury", leadgenId:"lg_12345" } },
  { id:7, name:"Karan Malhotra",  email:"karan.m@email.com",  phone:"+91 82345 67890", source:"Meta Ad",     status:"Hot",  assignedTo:"Amit Kulkarni",   notes:"Campaign: Commercial | Ad: IT Park", budget:45000000, createdAt:"2026-03-14", metaData:{ campaignName:"Commercial Pune", adName:"IT Park Office", leadgenId:"lg_67890" } },
];

const PROPS_INIT = [
  { id:1, name:"Skyline Residency 3BHK", location:"Baner, Pune",     type:"Apartment", price:12500000, area:1450, status:"Available",   bedrooms:3, img:"🏢" },
  { id:2, name:"Green Valley Villa",      location:"Kothrud, Pune",   type:"Villa",     price:32000000, area:3200, status:"Available",   bedrooms:4, img:"🏡" },
  { id:3, name:"Urban Nest 2BHK",         location:"Hinjewadi, Pune", type:"Apartment", price:7500000,  area:980,  status:"Under Offer", bedrooms:2, img:"🏢" },
  { id:4, name:"Palm Grove Row House",    location:"NIBM, Pune",      type:"Row House", price:18500000, area:2100, status:"Available",   bedrooms:3, img:"🏘️" },
  { id:5, name:"Tech Park Office",        location:"Hinjewadi Ph 2",  type:"Commercial",price:45000000, area:4500, status:"Available",   bedrooms:0, img:"🏗️" },
];

const STAGES = ["New Inquiry","Site Visit","Negotiation","Booking","Documentation","Closed Won"];

const DEALS_INIT = [
  { id:1, leadName:"Arjun Mehta",     property:"Skyline Residency 3BHK", value:12500000, stage:"Negotiation", probability:70, assignedTo:"Priya Singhania" },
  { id:2, leadName:"Ananya Deshmukh", property:"Green Valley Villa",     value:32000000, stage:"Booking",     probability:90, assignedTo:"Amit Kulkarni" },
  { id:3, leadName:"Karan Malhotra",  property:"Tech Park Office",       value:45000000, stage:"Site Visit",  probability:50, assignedTo:"Amit Kulkarni" },
  { id:4, leadName:"Sneha Kulkarni",  property:"Palm Grove Row House",   value:18500000, stage:"Site Visit",  probability:40, assignedTo:"Rahul Deshpande" },
];

const TASKS_INIT = [
  { id:1, title:"Follow up Arjun on price",    leadName:"Arjun Mehta",     dueDate:"2026-03-22", priority:"High",   status:"Pending",   assignedTo:"Priya Singhania", type:"Call" },
  { id:2, title:"Schedule site visit for Sneha",leadName:"Sneha Kulkarni", dueDate:"2026-03-23", priority:"Medium", status:"Pending",   assignedTo:"Rahul Deshpande", type:"Meeting" },
  { id:3, title:"Send booking form to Ananya", leadName:"Ananya Deshmukh", dueDate:"2026-03-21", priority:"High",   status:"Completed", assignedTo:"Amit Kulkarni",   type:"Email" },
  { id:4, title:"Follow up Karan for IT Park", leadName:"Karan Malhotra",  dueDate:"2026-03-22", priority:"High",   status:"Pending",   assignedTo:"Amit Kulkarni",   type:"Call" },
];

const CAPI_LOG_INIT = [
  { id:1, leadName:"Rohan Patil",    event:"Lead",             sentAt:"2026-03-18 14:32", status:"Success", pixel:"29384756..." },
  { id:2, leadName:"Meera Iyer",     event:"Lead",             sentAt:"2026-03-12 09:15", status:"Success", pixel:"29384756..." },
  { id:3, leadName:"Karan Malhotra", event:"Lead",             sentAt:"2026-03-14 11:45", status:"Success", pixel:"29384756..." },
  { id:4, leadName:"Karan Malhotra", event:"Schedule",         sentAt:"2026-03-16 16:00", status:"Success", pixel:"29384756..." },
  { id:5, leadName:"Ananya Deshmukh",event:"InitiateCheckout", sentAt:"2026-03-20 10:22", status:"Success", pixel:"29384756..." },
];

const ACTIVITY_INIT = [
  { id:1, user:"System",          action:"Meta Ad lead received",        target:"Karan Malhotra",  time:"2h ago", icon:"📱" },
  { id:2, user:"System",          action:"CAPI: Schedule event sent",    target:"Karan Malhotra",  time:"2h ago", icon:"📡" },
  { id:3, user:"Amit Kulkarni",   action:"Moved deal to Booking",       target:"Ananya Deshmukh", time:"3h ago", icon:"📋" },
  { id:4, user:"System",          action:"CAPI: InitiateCheckout sent", target:"Ananya Deshmukh", time:"3h ago", icon:"📡" },
  { id:5, user:"Rajesh Sharma",   action:"Imported 5 leads via CSV",    target:"Bulk Import",     time:"6h ago", icon:"📤" },
  { id:6, user:"Neha Tiwari",     action:"Completed follow-up call",    target:"Meera Iyer",      time:"1d ago", icon:"📞" },
];

// ─── UTILS ───
const fmt = v => { if(v>=1e7) return `₹${(v/1e7).toFixed(2)} Cr`; if(v>=1e5) return `₹${(v/1e5).toFixed(1)} L`; return `₹${v.toLocaleString("en-IN")}`; };
const hasPerm = (u,p) => { if(!u) return false; const r=ROLES[u.role]; return r.permissions.includes("all")||r.permissions.includes(p); };

function Badge({children,variant}){
  const S={Hot:{bg:"#FEE2E2",c:"#DC2626"},Warm:{bg:"#FEF3C7",c:"#D97706"},Cold:{bg:"#DBEAFE",c:"#2563EB"},New:{bg:"#E0E7FF",c:"#4F46E5"},Available:{bg:"#D1FAE5",c:"#059669"},"Under Offer":{bg:"#FEF3C7",c:"#D97706"},Sold:{bg:"#F3F4F6",c:"#6B7280"},High:{bg:"#FEE2E2",c:"#DC2626"},Medium:{bg:"#FEF3C7",c:"#D97706"},Low:{bg:"#DBEAFE",c:"#2563EB"},Pending:{bg:"#FEF3C7",c:"#92400E"},Completed:{bg:"#D1FAE5",c:"#065F46"},Call:{bg:"#EDE9FE",c:"#7C3AED"},Meeting:{bg:"#FCE7F3",c:"#DB2777"},Email:{bg:"#CFFAFE",c:"#0891B2"},Task:{bg:"#F3F4F6",c:"#4B5563"},superadmin:{bg:"#FEE2E2",c:"#DC2626"},admin:{bg:"#EDE9FE",c:"#7C3AED"},supervisor:{bg:"#DBEAFE",c:"#2563EB"},agent:{bg:"#D1FAE5",c:"#059669"},Success:{bg:"#D1FAE5",c:"#059669"},Failed:{bg:"#FEE2E2",c:"#DC2626"},"Meta Ad":{bg:"#DBEAFE",c:"#1D4ED8"},default:{bg:"#F3F4F6",c:"#4B5563"}};
  const s=S[children]||S[variant]||S.default;
  return <span style={{background:s.bg,color:s.c,padding:"2px 10px",borderRadius:"999px",fontSize:"11px",fontWeight:600,letterSpacing:"0.3px",whiteSpace:"nowrap"}}>{children}</span>;
}

function Av({name,size=32,color}){
  const i=(name||"?").split(" ").map(w=>w[0]).join("").slice(0,2);
  const cs=["#7C3AED","#2563EB","#059669","#D97706","#DC2626","#DB2777"];
  return <div style={{width:size,height:size,borderRadius:"50%",background:color||cs[(name||"").charCodeAt(0)%cs.length],display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:size*.38,fontWeight:700,flexShrink:0}}>{i}</div>;
}

function Modal({open,onClose,title,children,wide}){
  if(!open) return null;
  return <div style={{position:"fixed",inset:0,zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center"}}>
    <div onClick={onClose} style={{position:"absolute",inset:0,background:"rgba(0,0,0,.45)",backdropFilter:"blur(6px)"}}/>
    <div style={{position:"relative",background:"#fff",borderRadius:"16px",padding:"28px 32px",width:"92%",maxWidth:wide?"780px":"520px",maxHeight:"88vh",overflowY:"auto",boxShadow:"0 25px 60px rgba(0,0,0,.18)"}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"22px"}}>
        <h2 style={{margin:0,fontSize:"18px",fontWeight:700,color:"#1a1a2e"}}>{title}</h2>
        <button onClick={onClose} style={{background:"#f5f5f5",border:"none",borderRadius:"50%",width:"30px",height:"30px",cursor:"pointer",fontSize:"14px",display:"flex",alignItems:"center",justifyContent:"center",color:"#666"}}>✕</button>
      </div>{children}
    </div>
  </div>;
}

function FF({label,children}){ return <div style={{marginBottom:"14px"}}><label style={{display:"block",fontSize:"11px",fontWeight:600,color:"#64748B",marginBottom:"5px",textTransform:"uppercase",letterSpacing:"0.5px"}}>{label}</label>{children}</div>; }

const IS={width:"100%",padding:"9px 12px",border:"1.5px solid #E2E8F0",borderRadius:"10px",fontSize:"13px",outline:"none",fontFamily:"inherit",boxSizing:"border-box"};
const BP={background:"linear-gradient(135deg,#1a1a2e,#16213e)",color:"#fff",border:"none",borderRadius:"10px",padding:"10px 22px",fontSize:"13px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"};
const BS={background:"#F1F5F9",color:"#475569",border:"1.5px solid #E2E8F0",borderRadius:"10px",padding:"9px 18px",fontSize:"13px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"};
const BD={...BP,background:"#EF4444"};

// ═══════════════════════ LOGIN ═══════════════════════
function LoginScreen({users,onLogin}){
  const [sel,setSel]=useState(null);
  return <div style={{minHeight:"100vh",background:"linear-gradient(135deg,#1a1a2e 0%,#16213e 40%,#0f3460 100%)",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'DM Sans',system-ui,sans-serif"}}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
    <div style={{width:"90%",maxWidth:"480px"}}>
      <div style={{textAlign:"center",marginBottom:"36px"}}>
        <div style={{fontSize:"36px",fontWeight:800,color:"#fff",letterSpacing:"-1px"}}>⬡ PropDesk</div>
        <div style={{color:"rgba(255,255,255,.5)",fontSize:"13px",marginTop:"8px"}}>Real Estate CRM + Meta Ads Integration</div>
      </div>
      <div style={{background:"rgba(255,255,255,.06)",backdropFilter:"blur(20px)",borderRadius:"20px",padding:"28px",border:"1px solid rgba(255,255,255,.08)"}}>
        {users.filter(u=>u.active).map(u=>(
          <div key={u.id} onClick={()=>setSel(u)} style={{display:"flex",alignItems:"center",gap:"14px",padding:"14px 16px",borderRadius:"12px",cursor:"pointer",marginBottom:"6px",background:sel?.id===u.id?"rgba(255,255,255,.12)":"rgba(255,255,255,.03)",border:sel?.id===u.id?"1.5px solid rgba(255,255,255,.25)":"1.5px solid rgba(255,255,255,.06)",transition:"all .2s"}}>
            <Av name={u.name} size={40} color={ROLES[u.role].color}/>
            <div style={{flex:1}}>
              <div style={{color:"#fff",fontWeight:600,fontSize:"14px"}}>{u.name}</div>
              <div style={{color:"rgba(255,255,255,.4)",fontSize:"12px"}}>{u.email}</div>
            </div>
            <Badge variant={u.role}>{ROLES[u.role].label}</Badge>
          </div>
        ))}
        <button onClick={()=>sel&&onLogin(sel)} disabled={!sel} style={{...BP,width:"100%",marginTop:"16px",padding:"13px",background:sel?"linear-gradient(135deg,#DC2626,#7C3AED)":"rgba(255,255,255,.1)",color:sel?"#fff":"rgba(255,255,255,.3)",fontSize:"14px"}}>
          {sel?`Sign in as ${sel.name.split(" ")[0]}`:"Select an account"}
        </button>
      </div>
      <div style={{textAlign:"center",marginTop:"14px",color:"rgba(255,255,255,.25)",fontSize:"11px"}}>
        Super Admin → full control + Meta  |  Admin → manage team  |  Supervisor → team view  |  Agent → own data
      </div>
    </div>
  </div>;
}

// ═══════════════════════ DASHBOARD ═══════════════════════
function Dashboard({leads,deals,properties,tasks,user,activity,capiLog}){
  const my=r=>user.role==="agent"?r:r;
  const mL=user.role==="agent"?leads.filter(l=>l.assignedTo===user.name):leads;
  const mD=user.role==="agent"?deals.filter(d=>d.assignedTo===user.name):deals;
  const mT=user.role==="agent"?tasks.filter(t=>t.assignedTo===user.name):tasks;
  const tp=mD.reduce((s,d)=>s+d.value,0);
  const metaCount=mL.filter(l=>l.source==="Meta Ad").length;
  const stats=[
    {l:"Pipeline",v:fmt(tp),i:"💰",a:"#059669"},
    {l:"Hot Leads",v:mL.filter(l=>l.status==="Hot").length,i:"🔥",a:"#DC2626"},
    {l:"Meta Ad Leads",v:metaCount,i:"📱",a:"#1D4ED8"},
    {l:"CAPI Events",v:capiLog.length,i:"📡",a:"#7C3AED"},
    {l:"Pending Tasks",v:mT.filter(t=>t.status==="Pending").length,i:"📋",a:"#D97706"},
    {l:"Properties",v:properties.filter(p=>p.status==="Available").length,i:"🏠",a:"#2563EB"},
  ];
  return <div>
    <div style={{marginBottom:"18px"}}>
      <h2 style={{margin:"0 0 4px",fontSize:"20px",fontWeight:800,color:"#1a1a2e"}}>{user.role==="agent"?"My Dashboard":"Command Center"}</h2>
      <p style={{margin:0,fontSize:"13px",color:"#94A3B8"}}>Welcome, {user.name.split(" ")[0]} · {ROLES[user.role].label}</p>
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(155px,1fr))",gap:"12px",marginBottom:"22px"}}>
      {stats.map((s,i)=><div key={i} style={{background:"#fff",borderRadius:"14px",padding:"16px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",borderLeft:`4px solid ${s.a}`}}>
        <div style={{fontSize:"20px",marginBottom:"2px"}}>{s.i}</div>
        <div style={{fontSize:"22px",fontWeight:800,color:"#1a1a2e"}}>{s.v}</div>
        <div style={{fontSize:"10px",color:"#94A3B8",fontWeight:600,textTransform:"uppercase",letterSpacing:".5px"}}>{s.l}</div>
      </div>)}
    </div>
    <div style={{display:"grid",gridTemplateColumns:hasPerm(user,"view_all")?"1fr 1fr":"1fr",gap:"14px"}}>
      <div style={{background:"#fff",borderRadius:"14px",padding:"18px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 12px",fontSize:"14px",fontWeight:700}}>Pipeline by Stage</h3>
        {STAGES.map(st=>{const v=mD.filter(d=>d.stage===st).reduce((s,d)=>s+d.value,0);const p=tp>0?(v/tp)*100:0;return <div key={st} style={{marginBottom:"9px"}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:"11px",marginBottom:"3px"}}><span style={{fontWeight:600,color:"#475569"}}>{st}</span><span style={{color:"#94A3B8"}}>{mD.filter(d=>d.stage===st).length} · {fmt(v)}</span></div>
          <div style={{height:"5px",background:"#F1F5F9",borderRadius:"3px",overflow:"hidden"}}><div style={{height:"100%",width:`${p}%`,background:"linear-gradient(90deg,#1a1a2e,#16213e)",borderRadius:"3px"}}/></div>
        </div>;})}
      </div>
      {hasPerm(user,"view_all")&&<div style={{background:"#fff",borderRadius:"14px",padding:"18px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 12px",fontSize:"14px",fontWeight:700}}>Recent Activity</h3>
        {activity.slice(0,7).map((a,i)=><div key={i} style={{display:"flex",alignItems:"center",gap:"10px",padding:"8px 0",borderBottom:"1px solid #F8FAFC",fontSize:"12px"}}>
          <span style={{fontSize:"16px"}}>{a.icon}</span>
          <div style={{flex:1}}><strong>{a.user}</strong> <span style={{color:"#64748B"}}>{a.action}</span> <strong>{a.target}</strong></div>
          <span style={{fontSize:"10px",color:"#CBD5E1",whiteSpace:"nowrap"}}>{a.time}</span>
        </div>)}
      </div>}
    </div>
  </div>;
}

// ═══════════════════════ LEADS ═══════════════════════
function LeadsView({leads,setLeads,user,users,addAct}){
  const [search,setSearch]=useState("");
  const [fs,setFs]=useState("All");
  const [modal,setModal]=useState(false);
  const [edit,setEdit]=useState(null);
  const [form,setForm]=useState({});
  const agents=users.filter(u=>u.active);
  const vis=user.role==="agent"?leads.filter(l=>l.assignedTo===user.name):leads;
  const filt=vis.filter(l=>{const m=l.name.toLowerCase().includes(search.toLowerCase());return m&&(fs==="All"||l.status===fs);});
  const canE=l=>hasPerm(user,"all")||hasPerm(user,"edit_all")||l.assignedTo===user.name;
  const openN=()=>{setEdit(null);setForm({name:"",email:"",phone:"",source:"Website",status:"New",assignedTo:user.name,notes:"",budget:""});setModal(true);};
  const openE=l=>{setEdit(l);setForm({...l});setModal(true);};
  const save=()=>{if(!form.name)return;const d={...form,budget:Number(form.budget)||0};if(edit){setLeads(leads.map(l=>l.id===edit.id?{...l,...d}:l));}else{setLeads([...leads,{...d,id:Date.now(),createdAt:"2026-03-21",metaData:null}]);}addAct(user.name,edit?"Updated lead":"Added lead",form.name);setModal(false);};

  return <div>
    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"16px",flexWrap:"wrap",gap:"8px"}}>
      <div style={{display:"flex",gap:"6px",alignItems:"center",flexWrap:"wrap"}}>
        <input placeholder="Search..." value={search} onChange={e=>setSearch(e.target.value)} style={{...IS,width:"180px"}}/>
        {["All","Hot","Warm","Cold","New"].map(s=><button key={s} onClick={()=>setFs(s)} style={{padding:"6px 12px",borderRadius:"8px",border:fs===s?"none":"1.5px solid #E2E8F0",background:fs===s?"#1a1a2e":"#fff",color:fs===s?"#fff":"#64748B",fontSize:"11px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{s}</button>)}
      </div>
      <div style={{display:"flex",gap:"8px",alignItems:"center"}}>
        <span style={{fontSize:"11px",color:"#94A3B8"}}>{filt.length} leads · {filt.filter(l=>l.source==="Meta Ad").length} from Meta</span>
        <button onClick={openN} style={BP}>+ Add</button>
      </div>
    </div>
    <div style={{background:"#fff",borderRadius:"14px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:"12px"}}>
        <thead><tr style={{borderBottom:"2px solid #F1F5F9"}}>{["Name","Contact","Source","Status","Budget","Assigned",""].map(h=><th key={h} style={{textAlign:"left",padding:"11px 12px",color:"#94A3B8",fontWeight:600,fontSize:"10px",textTransform:"uppercase",letterSpacing:".5px"}}>{h}</th>)}</tr></thead>
        <tbody>{filt.map(l=><tr key={l.id} style={{borderBottom:"1px solid #F8FAFC",cursor:canE(l)?"pointer":"default"}} onClick={()=>canE(l)&&openE(l)} onMouseEnter={e=>e.currentTarget.style.background="#FAFBFC"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
          <td style={{padding:"11px 12px"}}><div style={{fontWeight:700,color:"#1E293B",fontSize:"13px"}}>{l.name}</div><div style={{fontSize:"10px",color:"#94A3B8",marginTop:"2px"}}>{l.notes?.slice(0,45)}</div></td>
          <td style={{padding:"11px 12px",color:"#475569"}}><div>{l.email}</div><div style={{fontSize:"10px",color:"#94A3B8"}}>{l.phone}</div></td>
          <td style={{padding:"11px 12px"}}><Badge>{l.source}</Badge>{l.metaData&&<span style={{display:"inline-block",marginLeft:"4px",fontSize:"10px",color:"#1D4ED8"}} title={`Campaign: ${l.metaData.campaignName}`}>📱</span>}</td>
          <td style={{padding:"11px 12px"}}><Badge>{l.status}</Badge></td>
          <td style={{padding:"11px 12px",fontWeight:600,color:"#1a1a2e"}}>{l.budget?fmt(l.budget):"—"}</td>
          <td style={{padding:"11px 12px"}}><div style={{display:"flex",alignItems:"center",gap:"5px"}}><Av name={l.assignedTo} size={20}/><span style={{fontSize:"11px",color:"#475569"}}>{l.assignedTo?.split(" ")[0]}</span></div></td>
          <td style={{padding:"11px 12px"}}>{canE(l)&&<button onClick={e=>{e.stopPropagation();setLeads(leads.filter(x=>x.id!==l.id));}} style={{background:"none",border:"none",color:"#CBD5E1",cursor:"pointer",fontSize:"14px"}}>🗑</button>}</td>
        </tr>)}</tbody>
      </table>
      {filt.length===0&&<div style={{padding:"40px",textAlign:"center",color:"#94A3B8"}}>No leads found</div>}
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Edit Lead":"Add Lead"}>
      <FF label="Name"><input style={IS} value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></FF>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}><FF label="Email"><input style={IS} value={form.email||""} onChange={e=>setForm({...form,email:e.target.value})}/></FF><FF label="Phone"><input style={IS} value={form.phone||""} onChange={e=>setForm({...form,phone:e.target.value})}/></FF></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}>
        <FF label="Source"><select style={IS} value={form.source||"Website"} onChange={e=>setForm({...form,source:e.target.value})}>{["Website","Referral","MagicBricks","99acres","Walk-in","Facebook Ad","Google Ad","Meta Ad","CSV Import","Other"].map(s=><option key={s}>{s}</option>)}</select></FF>
        <FF label="Status"><select style={IS} value={form.status||"New"} onChange={e=>setForm({...form,status:e.target.value})}>{["New","Hot","Warm","Cold"].map(s=><option key={s}>{s}</option>)}</select></FF>
        <FF label="Budget (₹)"><input type="number" style={IS} value={form.budget||""} onChange={e=>setForm({...form,budget:e.target.value})}/></FF>
      </div>
      <FF label="Assigned To"><select style={IS} value={form.assignedTo||user.name} onChange={e=>setForm({...form,assignedTo:e.target.value})} disabled={user.role==="agent"}>{agents.map(m=><option key={m.id} value={m.name}>{m.name} ({ROLES[m.role].label})</option>)}</select></FF>
      <FF label="Notes"><textarea style={{...IS,minHeight:"60px",resize:"vertical"}} value={form.notes||""} onChange={e=>setForm({...form,notes:e.target.value})}/></FF>
      <button onClick={save} style={{...BP,width:"100%",marginTop:"6px"}}>{edit?"Update":"Add Lead"}</button>
    </Modal>
  </div>;
}

// ═══════════════════════ PROPERTIES ═══════════════════════
function PropsView({properties,setProperties,user}){
  const [ft,setFt]=useState("All");
  const [modal,setModal]=useState(false);const [edit,setEdit]=useState(null);const [form,setForm]=useState({});
  const canE=hasPerm(user,"all")||hasPerm(user,"edit_all");
  const filt=properties.filter(p=>ft==="All"||p.type===ft);
  const save=()=>{if(!form.name)return;const d={...form,price:+form.price,area:+form.area,bedrooms:+form.bedrooms};if(edit)setProperties(properties.map(p=>p.id===edit.id?{...p,...d}:p));else setProperties([...properties,{...d,id:Date.now(),img:({Villa:"🏡",Plot:"🗺️","Row House":"🏘️",Commercial:"🏗️"})[form.type]||"🏢"}]);setModal(false);};
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px",flexWrap:"wrap",gap:"8px"}}>
      <div style={{display:"flex",gap:"6px"}}>{["All","Apartment","Villa","Row House","Plot","Commercial"].map(t=><button key={t} onClick={()=>setFt(t)} style={{padding:"6px 12px",borderRadius:"8px",border:ft===t?"none":"1.5px solid #E2E8F0",background:ft===t?"#1a1a2e":"#fff",color:ft===t?"#fff":"#64748B",fontSize:"11px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{t}</button>)}</div>
      {canE&&<button onClick={()=>{setEdit(null);setForm({name:"",location:"",type:"Apartment",price:"",area:"",bedrooms:2,status:"Available"});setModal(true);}} style={BP}>+ Add</button>}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(250px,1fr))",gap:"14px"}}>
      {filt.map(p=><div key={p.id} onClick={()=>{if(canE){setEdit(p);setForm({...p});setModal(true);}}} style={{background:"#fff",borderRadius:"14px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,.06)",cursor:canE?"pointer":"default",transition:"transform .2s"}} onMouseEnter={e=>e.currentTarget.style.transform="translateY(-2px)"} onMouseLeave={e=>e.currentTarget.style.transform="none"}>
        <div style={{height:"85px",background:"linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:"34px"}}>{p.img}</div>
        <div style={{padding:"14px"}}><div style={{display:"flex",justifyContent:"space-between",marginBottom:"6px"}}><div style={{fontWeight:700,fontSize:"13px",color:"#1E293B"}}>{p.name}</div><Badge>{p.status}</Badge></div><div style={{fontSize:"11px",color:"#94A3B8",marginBottom:"8px"}}>📍 {p.location}</div><div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:800,fontSize:"15px",color:"#1a1a2e"}}>{fmt(p.price)}</span><span style={{fontSize:"10px",color:"#94A3B8"}}>{p.area} sq.ft{p.bedrooms>0?` · ${p.bedrooms}BHK`:""}</span></div></div>
      </div>)}
    </div>
    {canE&&<Modal open={modal} onClose={()=>setModal(false)} title={edit?"Edit Property":"Add Property"}>
      <FF label="Name"><input style={IS} value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></FF>
      <FF label="Location"><input style={IS} value={form.location||""} onChange={e=>setForm({...form,location:e.target.value})}/></FF>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}><FF label="Type"><select style={IS} value={form.type||"Apartment"} onChange={e=>setForm({...form,type:e.target.value})}>{["Apartment","Villa","Row House","Plot","Commercial"].map(t=><option key={t}>{t}</option>)}</select></FF><FF label="Status"><select style={IS} value={form.status||"Available"} onChange={e=>setForm({...form,status:e.target.value})}>{["Available","Under Offer","Sold"].map(s=><option key={s}>{s}</option>)}</select></FF></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}><FF label="Price (₹)"><input type="number" style={IS} value={form.price||""} onChange={e=>setForm({...form,price:e.target.value})}/></FF><FF label="Area"><input type="number" style={IS} value={form.area||""} onChange={e=>setForm({...form,area:e.target.value})}/></FF><FF label="Bedrooms"><input type="number" style={IS} value={form.bedrooms??""} onChange={e=>setForm({...form,bedrooms:e.target.value})}/></FF></div>
      <div style={{display:"flex",gap:"8px",marginTop:"8px"}}><button onClick={save} style={{...BP,flex:1}}>{edit?"Update":"Add"}</button>{edit&&<button onClick={()=>{setProperties(properties.filter(p=>p.id!==edit.id));setModal(false);}} style={{...BD,padding:"10px 16px"}}>Delete</button>}</div>
    </Modal>}
  </div>;
}

// ═══════════════════════ PIPELINE ═══════════════════════
function PipelineView({deals,setDeals,user,addAct}){
  const [modal,setModal]=useState(false);const[edit,setEdit]=useState(null);const[form,setForm]=useState({});
  const mD=user.role==="agent"?deals.filter(d=>d.assignedTo===user.name):deals;
  const canE=d=>hasPerm(user,"all")||hasPerm(user,"edit_all")||d.assignedTo===user.name;
  const tp=mD.reduce((s,d)=>s+d.value,0);
  const move=(d,ns)=>{setDeals(deals.map(x=>x.id===d.id?{...x,stage:ns}:x));addAct(user.name,`Moved to ${ns}`,d.leadName);};
  const save=()=>{if(!form.leadName)return;const d={...form,value:+form.value,probability:+form.probability};if(edit)setDeals(deals.map(x=>x.id===edit.id?{...x,...d}:x));else{setDeals([...deals,{...d,id:Date.now()}]);addAct(user.name,"Created deal",form.leadName);}setModal(false);};
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px"}}><div style={{fontSize:"12px",color:"#94A3B8"}}>Total: <strong style={{color:"#1a1a2e"}}>{fmt(tp)}</strong> · {mD.length} deals</div><button onClick={()=>{setEdit(null);setForm({leadName:"",property:"",value:"",stage:STAGES[0],probability:20,assignedTo:user.name});setModal(true);}} style={BP}>+ Add Deal</button></div>
    <div style={{display:"flex",gap:"10px",overflowX:"auto",paddingBottom:"8px"}}>
      {STAGES.map(st=>{const sd=mD.filter(d=>d.stage===st);return <div key={st} style={{minWidth:"190px",flex:1}}>
        <div style={{background:"#F8FAFC",borderRadius:"10px 10px 0 0",padding:"10px 12px",borderBottom:"2px solid #1a1a2e"}}><div style={{fontWeight:700,fontSize:"11px",color:"#1a1a2e",textTransform:"uppercase",letterSpacing:".5px"}}>{st}</div><div style={{fontSize:"10px",color:"#94A3B8"}}>{sd.length} · {fmt(sd.reduce((s,d)=>s+d.value,0))}</div></div>
        <div style={{background:"#F8FAFC",borderRadius:"0 0 10px 10px",padding:"6px",minHeight:"160px",display:"flex",flexDirection:"column",gap:"6px"}}>
          {sd.map(d=><div key={d.id} onClick={()=>{if(canE(d)){setEdit(d);setForm({...d});setModal(true);}}} style={{background:"#fff",borderRadius:"10px",padding:"12px",cursor:canE(d)?"pointer":"default",boxShadow:"0 1px 2px rgba(0,0,0,.05)"}}>
            <div style={{fontWeight:700,fontSize:"12px",color:"#1E293B",marginBottom:"3px"}}>{d.leadName}</div>
            <div style={{fontSize:"10px",color:"#94A3B8",marginBottom:"6px"}}>{d.property}</div>
            <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:800,fontSize:"13px",color:"#1a1a2e"}}>{fmt(d.value)}</span><span style={{fontSize:"9px",color:"#94A3B8",background:"#F1F5F9",padding:"2px 6px",borderRadius:"4px"}}>{d.probability}%</span></div>
            {canE(d)&&<div style={{display:"flex",justifyContent:"space-between",marginTop:"8px",borderTop:"1px solid #F1F5F9",paddingTop:"6px"}}>
              {STAGES.indexOf(st)>0&&<button onClick={e=>{e.stopPropagation();move(d,STAGES[STAGES.indexOf(st)-1]);}} style={{background:"#F1F5F9",border:"none",borderRadius:"6px",padding:"3px 8px",fontSize:"10px",cursor:"pointer",color:"#64748B",fontFamily:"inherit"}}>←</button>}
              <div style={{flex:1}}/>
              {STAGES.indexOf(st)<STAGES.length-1&&<button onClick={e=>{e.stopPropagation();move(d,STAGES[STAGES.indexOf(st)+1]);}} style={{background:"#1a1a2e",border:"none",borderRadius:"6px",padding:"3px 8px",fontSize:"10px",cursor:"pointer",color:"#fff",fontFamily:"inherit"}}>→</button>}
            </div>}
          </div>)}
        </div>
      </div>;})}
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Edit Deal":"Add Deal"}>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}><FF label="Lead"><input style={IS} value={form.leadName||""} onChange={e=>setForm({...form,leadName:e.target.value})}/></FF><FF label="Property"><input style={IS} value={form.property||""} onChange={e=>setForm({...form,property:e.target.value})}/></FF></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}><FF label="Value"><input type="number" style={IS} value={form.value||""} onChange={e=>setForm({...form,value:e.target.value})}/></FF><FF label="Probability %"><input type="number" style={IS} value={form.probability||""} onChange={e=>setForm({...form,probability:e.target.value})}/></FF><FF label="Stage"><select style={IS} value={form.stage||STAGES[0]} onChange={e=>setForm({...form,stage:e.target.value})}>{STAGES.map(s=><option key={s}>{s}</option>)}</select></FF></div>
      <div style={{display:"flex",gap:"8px",marginTop:"8px"}}><button onClick={save} style={{...BP,flex:1}}>{edit?"Update":"Add"}</button>{edit&&<button onClick={()=>{setDeals(deals.filter(d=>d.id!==edit.id));setModal(false);}} style={{...BD,padding:"10px 16px"}}>Del</button>}</div>
    </Modal>
  </div>;
}

// ═══════════════════════ TASKS ═══════════════════════
function TasksView({tasks,setTasks,user,users,addAct}){
  const [fp,setFp]=useState("All");const[modal,setModal]=useState(false);const[edit,setEdit]=useState(null);const[form,setForm]=useState({});
  const ag=users.filter(u=>u.active);
  const mT=user.role==="agent"?tasks.filter(t=>t.assignedTo===user.name):tasks;
  const filt=mT.filter(t=>fp==="All"||t.priority===fp);
  const canE=t=>hasPerm(user,"all")||hasPerm(user,"edit_all")||t.assignedTo===user.name;
  const tog=t=>{const ns=t.status==="Completed"?"Pending":"Completed";setTasks(tasks.map(x=>x.id===t.id?{...x,status:ns}:x));addAct(user.name,ns==="Completed"?"Completed":"Reopened",t.title);};
  const save=()=>{if(!form.title)return;if(edit)setTasks(tasks.map(t=>t.id===edit.id?{...t,...form}:t));else{setTasks([...tasks,{...form,id:Date.now()}]);addAct(user.name,"Created task",form.title);}setModal(false);};
  return <div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:"16px",flexWrap:"wrap",gap:"8px"}}>
      <div style={{display:"flex",gap:"6px"}}>{["All","High","Medium","Low"].map(p=><button key={p} onClick={()=>setFp(p)} style={{padding:"6px 12px",borderRadius:"8px",border:fp===p?"none":"1.5px solid #E2E8F0",background:fp===p?"#1a1a2e":"#fff",color:fp===p?"#fff":"#64748B",fontSize:"11px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{p}</button>)}</div>
      <button onClick={()=>{setEdit(null);setForm({title:"",leadName:"",dueDate:"2026-03-22",priority:"Medium",status:"Pending",assignedTo:user.name,type:"Task"});setModal(true);}} style={BP}>+ Add Task</button>
    </div>
    <div style={{display:"flex",flexDirection:"column",gap:"6px"}}>
      {filt.map(t=><div key={t.id} style={{background:"#fff",borderRadius:"12px",padding:"13px 16px",display:"flex",alignItems:"center",gap:"12px",boxShadow:"0 1px 3px rgba(0,0,0,.06)",opacity:t.status==="Completed"?.55:1,cursor:canE(t)?"pointer":"default"}} onClick={()=>{if(canE(t)){setEdit(t);setForm({...t});setModal(true);}}}>
        <button onClick={e=>{e.stopPropagation();tog(t);}} style={{width:"22px",height:"22px",borderRadius:"50%",border:t.status==="Completed"?"none":"2px solid #CBD5E1",background:t.status==="Completed"?"#059669":"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:"11px",flexShrink:0}}>{t.status==="Completed"&&"✓"}</button>
        <div style={{flex:1}}><div style={{fontWeight:700,fontSize:"13px",color:"#1E293B",textDecoration:t.status==="Completed"?"line-through":"none"}}>{t.title}</div><div style={{fontSize:"10px",color:"#94A3B8",marginTop:"2px"}}>{t.leadName} · {t.assignedTo?.split(" ")[0]}</div></div>
        <div style={{display:"flex",gap:"6px",alignItems:"center",flexShrink:0}}><Badge>{t.type}</Badge><Badge>{t.priority}</Badge><span style={{fontSize:"11px",color:t.dueDate<"2026-03-21"&&t.status!=="Completed"?"#DC2626":"#94A3B8",fontWeight:600}}>{t.dueDate}</span></div>
      </div>)}
    </div>
    <Modal open={modal} onClose={()=>setModal(false)} title={edit?"Edit Task":"Add Task"}>
      <FF label="Title"><input style={IS} value={form.title||""} onChange={e=>setForm({...form,title:e.target.value})}/></FF>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}><FF label="Lead"><input style={IS} value={form.leadName||""} onChange={e=>setForm({...form,leadName:e.target.value})}/></FF><FF label="Due"><input type="date" style={IS} value={form.dueDate||""} onChange={e=>setForm({...form,dueDate:e.target.value})}/></FF></div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"10px"}}><FF label="Priority"><select style={IS} value={form.priority||"Medium"} onChange={e=>setForm({...form,priority:e.target.value})}>{["High","Medium","Low"].map(p=><option key={p}>{p}</option>)}</select></FF><FF label="Type"><select style={IS} value={form.type||"Task"} onChange={e=>setForm({...form,type:e.target.value})}>{["Call","Meeting","Email","Task"].map(t=><option key={t}>{t}</option>)}</select></FF><FF label="Assign"><select style={IS} value={form.assignedTo||user.name} onChange={e=>setForm({...form,assignedTo:e.target.value})} disabled={user.role==="agent"}>{ag.map(m=><option key={m.id} value={m.name}>{m.name}</option>)}</select></FF></div>
      <div style={{display:"flex",gap:"8px",marginTop:"8px"}}><button onClick={save} style={{...BP,flex:1}}>{edit?"Update":"Add"}</button>{edit&&<button onClick={()=>{setTasks(tasks.filter(t=>t.id!==edit.id));setModal(false);}} style={{...BD,padding:"10px 16px"}}>Del</button>}</div>
    </Modal>
  </div>;
}

// ═══════════════════════ CSV IMPORT ═══════════════════════
function CSVView({leads,setLeads,user,users,addAct}){
  const [csv,setCsv]=useState("");const[preview,setPrev]=useState([]);const[imported,setImp]=useState(false);const[errors,setErr]=useState([]);const[mode,setMode]=useState("round-robin");const[agent,setAgent]=useState("");
  const fileRef=useRef();
  const ags=users.filter(u=>u.active&&u.role!=="superadmin");
  const sample=`name,email,phone,source,status,budget,notes\nPriya Verma,priya.v@gmail.com,+91 99887 76655,Website,New,8500000,2BHK Hinjewadi\nAditya Rao,aditya.r@gmail.com,+91 88776 65544,Referral,Warm,15000000,Villa Baner\nSunita Nair,sunita.n@gmail.com,+91 77665 54433,99acres,Hot,6000000,1BHK Wakad`;
  const parse=t=>{const ls=t.trim().split("\n").map(l=>l.split(",").map(c=>c.trim()));if(ls.length<2)return{rows:[],errs:["Need header + data"]};const h=ls[0].map(x=>x.toLowerCase().replace(/\s+/g,""));const fm={};h.forEach((x,i)=>{if(["name","fullname"].includes(x))fm.name=i;if(["email"].includes(x))fm.email=i;if(["phone","mobile"].includes(x))fm.phone=i;if(["source"].includes(x))fm.source=i;if(["status"].includes(x))fm.status=i;if(["budget","amount"].includes(x))fm.budget=i;if(["notes","note"].includes(x))fm.notes=i;});const errs=[];if(fm.name===undefined)errs.push("Missing 'name' column");const rows=[];for(let i=1;i<ls.length;i++){const l=ls[i];if(l.length===1&&!l[0])continue;const r={name:l[fm.name]||"",email:fm.email!==undefined?l[fm.email]||"":"",phone:fm.phone!==undefined?l[fm.phone]||"":"",source:fm.source!==undefined?l[fm.source]||"CSV":"CSV Import",status:fm.status!==undefined?l[fm.status]||"New":"New",budget:fm.budget!==undefined?+l[fm.budget]||0:0,notes:fm.notes!==undefined?l[fm.notes]||"":""};if(!r.name){errs.push(`Row ${i+1}: no name`);continue;}if(!["New","Hot","Warm","Cold"].includes(r.status))r.status="New";rows.push(r);}return{rows,errs};};
  const doImport=()=>{let idx=0;const nl=preview.map((r,i)=>{let a=mode==="round-robin"?ags[idx++%ags.length]?.name||user.name:agent||user.name;return{id:Date.now()+i,...r,assignedTo:a,createdAt:"2026-03-21",metaData:null};});setLeads([...leads,...nl]);setImp(true);addAct(user.name,`Imported ${nl.length} leads via CSV`,"Bulk Import");};
  return <div>
    <div style={{display:"flex",gap:"16px",marginBottom:"20px",flexWrap:"wrap"}}>
      <div style={{flex:"1 1 320px",background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 6px",fontSize:"14px",fontWeight:700}}>📤 Upload CSV</h3>
        <p style={{margin:"0 0 12px",fontSize:"12px",color:"#94A3B8"}}>Required: name. Optional: email, phone, source, status, budget, notes.</p>
        <input type="file" accept=".csv" ref={fileRef} onChange={e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{const t=ev.target.result;setCsv(t);const{rows,errs}=parse(t);setPrev(rows);setErr(errs);setImp(false);};r.readAsText(f);}} style={{display:"none"}}/>
        <div style={{display:"flex",gap:"8px"}}><button onClick={()=>fileRef.current?.click()} style={BP}>Choose File</button><button onClick={()=>{setCsv(sample);const{rows,errs}=parse(sample);setPrev(rows);setErr(errs);setImp(false);}} style={BS}>Sample Data</button></div>
      </div>
      <div style={{flex:"1 1 320px",background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 6px",fontSize:"14px",fontWeight:700}}>📋 Paste CSV</h3>
        <textarea style={{...IS,minHeight:"70px",fontSize:"11px",fontFamily:"monospace"}} value={csv} onChange={e=>setCsv(e.target.value)} placeholder="name,email,phone..."/>
        <button onClick={()=>{const{rows,errs}=parse(csv);setPrev(rows);setErr(errs);setImp(false);}} style={{...BS,marginTop:"8px"}}>Parse</button>
      </div>
    </div>
    {preview.length>0&&!imported&&<div style={{background:"#fff",borderRadius:"14px",padding:"16px 20px",marginBottom:"14px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
      <div style={{display:"flex",gap:"12px",alignItems:"center",flexWrap:"wrap"}}>
        <label style={{display:"flex",alignItems:"center",gap:"6px",fontSize:"13px",cursor:"pointer"}}><input type="radio" name="a" checked={mode==="round-robin"} onChange={()=>setMode("round-robin")}/> Round-robin</label>
        <label style={{display:"flex",alignItems:"center",gap:"6px",fontSize:"13px",cursor:"pointer"}}><input type="radio" name="a" checked={mode==="single"} onChange={()=>setMode("single")}/> Assign to:</label>
        {mode==="single"&&<select style={{...IS,width:"180px"}} value={agent} onChange={e=>setAgent(e.target.value)}><option value="">Select...</option>{ags.map(a=><option key={a.id} value={a.name}>{a.name}</option>)}</select>}
      </div>
    </div>}
    {errors.length>0&&<div style={{background:"#FEF2F2",border:"1px solid #FECACA",borderRadius:"12px",padding:"12px 16px",marginBottom:"14px"}}>{errors.map((e,i)=><div key={i} style={{fontSize:"12px",color:"#DC2626"}}>⚠ {e}</div>)}</div>}
    {preview.length>0&&<div style={{background:"#fff",borderRadius:"14px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,.06)",marginBottom:"14px"}}>
      <div style={{padding:"14px 18px",borderBottom:"1px solid #F1F5F9",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{fontWeight:700,fontSize:"14px"}}>{preview.length} leads ready {imported&&<Badge variant="success">✓ Done</Badge>}</span>{!imported&&<button onClick={doImport} style={{...BP,background:"linear-gradient(135deg,#059669,#10B981)"}}>Import {preview.length}</button>}</div>
      <table style={{width:"100%",borderCollapse:"collapse",fontSize:"11px"}}><thead><tr>{["#","Name","Email","Phone","Source","Status","Budget"].map(h=><th key={h} style={{textAlign:"left",padding:"8px 12px",color:"#94A3B8",fontSize:"10px",textTransform:"uppercase"}}>{h}</th>)}</tr></thead><tbody>{preview.slice(0,15).map((r,i)=><tr key={i} style={{borderBottom:"1px solid #F8FAFC"}}><td style={{padding:"8px 12px",color:"#94A3B8"}}>{i+1}</td><td style={{padding:"8px 12px",fontWeight:600}}>{r.name}</td><td style={{padding:"8px 12px",color:"#475569"}}>{r.email}</td><td style={{padding:"8px 12px",color:"#475569"}}>{r.phone}</td><td style={{padding:"8px 12px"}}>{r.source}</td><td style={{padding:"8px 12px"}}><Badge>{r.status}</Badge></td><td style={{padding:"8px 12px"}}>{r.budget?fmt(r.budget):"—"}</td></tr>)}</tbody></table>
    </div>}
    {imported&&<div style={{background:"#ECFDF5",border:"1px solid #A7F3D0",borderRadius:"12px",padding:"14px 18px",display:"flex",gap:"10px",alignItems:"center"}}><span style={{fontSize:"24px"}}>✅</span><div><div style={{fontWeight:700,color:"#065F46"}}>Imported {preview.length} leads!</div><div style={{fontSize:"12px",color:"#059669"}}>View them in the Leads tab.</div></div></div>}
  </div>;
}

// ═══════════════════════ META INTEGRATION ═══════════════════════
function MetaView({leads,capiLog,setCapi,user,addAct}){
  const [tab,setTab]=useState("overview");
  const [cfg,setCfg]=useState({pixelId:"293847561234",accessToken:"EAA••••••••xyz",verifyToken:"propdesk_verify_2026",webhookActive:true,autoAssign:"round-robin"});
  const [testModal,setTestModal]=useState(false);
  const [testForm,setTestForm]=useState({name:"",email:"",phone:""});
  const metaLeads=leads.filter(l=>l.source==="Meta Ad");

  const sendTestEvent=(leadName,eventName)=>{const entry={id:Date.now(),leadName,event:eventName,sentAt:new Date().toLocaleString("en-IN"),status:"Success",pixel:cfg.pixelId.slice(0,8)+"..."};setCapi(p=>[entry,...p]);addAct(user.name,`Sent ${eventName} CAPI event`,leadName);};

  return <div>
    <div style={{display:"flex",gap:"6px",marginBottom:"20px"}}>
      {[{id:"overview",l:"Overview",i:"📊"},{id:"leads",l:"Meta Leads",i:"📱"},{id:"capi",l:"Conversion API",i:"📡"},{id:"settings",l:"Settings",i:"⚙️"}].map(t=>
        <button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"8px 16px",borderRadius:"8px",border:tab===t.id?"none":"1.5px solid #E2E8F0",background:tab===t.id?"#1a1a2e":"#fff",color:tab===t.id?"#fff":"#64748B",fontSize:"12px",fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>{t.i} {t.l}</button>
      )}
    </div>

    {tab==="overview"&&<div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:"14px",marginBottom:"20px"}}>
        <div style={{background:"linear-gradient(135deg,#1877F2,#0D65D9)",borderRadius:"14px",padding:"20px",color:"#fff"}}>
          <div style={{fontSize:"12px",opacity:.8,fontWeight:600,marginBottom:"4px"}}>META ADS CONNECTED</div>
          <div style={{fontSize:"28px",fontWeight:800}}>{metaLeads.length}</div>
          <div style={{fontSize:"11px",opacity:.7}}>Leads from Meta Ads</div>
        </div>
        <div style={{background:"linear-gradient(135deg,#7C3AED,#5B21B6)",borderRadius:"14px",padding:"20px",color:"#fff"}}>
          <div style={{fontSize:"12px",opacity:.8,fontWeight:600,marginBottom:"4px"}}>CAPI EVENTS SENT</div>
          <div style={{fontSize:"28px",fontWeight:800}}>{capiLog.length}</div>
          <div style={{fontSize:"11px",opacity:.7}}>Conversion signals</div>
        </div>
        <div style={{background:"linear-gradient(135deg,#059669,#047857)",borderRadius:"14px",padding:"20px",color:"#fff"}}>
          <div style={{fontSize:"12px",opacity:.8,fontWeight:600,marginBottom:"4px"}}>WEBHOOK STATUS</div>
          <div style={{fontSize:"28px",fontWeight:800}}>{cfg.webhookActive?"Active":"Inactive"}</div>
          <div style={{fontSize:"11px",opacity:.7}}>{cfg.webhookActive?"Receiving leads":"Not connected"}</div>
        </div>
      </div>
      <div style={{background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 14px",fontSize:"14px",fontWeight:700}}>How It Works</h3>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:"16px"}}>
          {[{n:"1",t:"Lead Form Submitted",d:"User fills your Meta Lead Ad form on Facebook/Instagram",i:"📝"},{n:"2",t:"Webhook Receives Data",d:"Meta sends lead data to your PropDesk webhook endpoint in real-time",i:"🔔"},{n:"3",t:"CAPI Signal Sent Back",d:"PropDesk sends conversion events back to Meta for optimization",i:"📡"}].map(s=>
            <div key={s.n} style={{textAlign:"center",padding:"16px"}}>
              <div style={{width:"40px",height:"40px",borderRadius:"50%",background:"#F1F5F9",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px",fontSize:"20px"}}>{s.i}</div>
              <div style={{fontWeight:700,fontSize:"13px",color:"#1a1a2e",marginBottom:"4px"}}>{s.t}</div>
              <div style={{fontSize:"11px",color:"#94A3B8"}}>{s.d}</div>
            </div>
          )}
        </div>
      </div>
    </div>}

    {tab==="leads"&&<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
        <span style={{fontSize:"13px",color:"#94A3B8"}}>{metaLeads.length} leads from Meta Ads</span>
        <button onClick={()=>setTestModal(true)} style={{...BP,background:"linear-gradient(135deg,#1877F2,#0D65D9)"}}>🧪 Simulate Meta Lead</button>
      </div>
      <div style={{background:"#fff",borderRadius:"14px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:"12px"}}>
          <thead><tr style={{borderBottom:"2px solid #F1F5F9"}}>{["Name","Contact","Campaign","Ad","Status","Budget","Assigned"].map(h=><th key={h} style={{textAlign:"left",padding:"11px 12px",color:"#94A3B8",fontWeight:600,fontSize:"10px",textTransform:"uppercase"}}>{h}</th>)}</tr></thead>
          <tbody>{metaLeads.map(l=><tr key={l.id} style={{borderBottom:"1px solid #F8FAFC"}}>
            <td style={{padding:"11px 12px",fontWeight:700,color:"#1E293B"}}>{l.name}</td>
            <td style={{padding:"11px 12px",color:"#475569"}}><div>{l.email}</div><div style={{fontSize:"10px",color:"#94A3B8"}}>{l.phone}</div></td>
            <td style={{padding:"11px 12px"}}><span style={{background:"#EBF5FF",color:"#1D4ED8",padding:"2px 8px",borderRadius:"6px",fontSize:"11px",fontWeight:600}}>{l.metaData?.campaignName||"—"}</span></td>
            <td style={{padding:"11px 12px",fontSize:"11px",color:"#475569"}}>{l.metaData?.adName||"—"}</td>
            <td style={{padding:"11px 12px"}}><Badge>{l.status}</Badge></td>
            <td style={{padding:"11px 12px",fontWeight:600}}>{l.budget?fmt(l.budget):"—"}</td>
            <td style={{padding:"11px 12px"}}><div style={{display:"flex",alignItems:"center",gap:"4px"}}><Av name={l.assignedTo} size={18}/><span style={{fontSize:"11px"}}>{l.assignedTo?.split(" ")[0]}</span></div></td>
          </tr>)}</tbody>
        </table>
      </div>
      <Modal open={testModal} onClose={()=>setTestModal(false)} title="🧪 Simulate Meta Lead Webhook">
        <div style={{background:"#EBF5FF",borderRadius:"10px",padding:"14px",marginBottom:"16px",fontSize:"12px",color:"#1D4ED8"}}>This simulates a lead arriving from a Meta Lead Ad form. In production, leads come automatically via the webhook.</div>
        <FF label="Name"><input style={IS} value={testForm.name} onChange={e=>setTestForm({...testForm,name:e.target.value})} placeholder="Test Lead Name"/></FF>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}><FF label="Email"><input style={IS} value={testForm.email} onChange={e=>setTestForm({...testForm,email:e.target.value})} placeholder="test@email.com"/></FF><FF label="Phone"><input style={IS} value={testForm.phone} onChange={e=>setTestForm({...testForm,phone:e.target.value})} placeholder="+91 99999 88888"/></FF></div>
        <button onClick={()=>{if(!testForm.name)return;const nl={id:Date.now(),name:testForm.name,email:testForm.email||`${testForm.name.toLowerCase().replace(/\s/g,".")}@meta-test.com`,phone:testForm.phone||"+91 99999 88888",source:"Meta Ad",status:"New",assignedTo:leads.length%2===0?"Amit Kulkarni":"Neha Tiwari",notes:`Campaign: Test Campaign | Ad: Test Ad | Simulated`,budget:0,createdAt:"2026-03-21",metaData:{campaignName:"Test Campaign",adName:"Test Ad",leadgenId:`lg_test_${Date.now()}`,platform:"facebook"}};leads.push(nl);sendTestEvent(testForm.name,"Lead");addAct("System","Meta Ad lead received (test)",testForm.name);setTestForm({name:"",email:"",phone:""});setTestModal(false);}} style={{...BP,width:"100%",background:"linear-gradient(135deg,#1877F2,#0D65D9)"}}>Simulate Lead</button>
      </Modal>
    </div>}

    {tab==="capi"&&<div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"14px"}}>
        <span style={{fontSize:"13px",color:"#94A3B8"}}>{capiLog.length} events sent to Meta</span>
        <div style={{display:"flex",gap:"6px"}}>
          {["Lead","Schedule","InitiateCheckout","Purchase"].map(ev=>
            <button key={ev} onClick={()=>{if(metaLeads.length>0)sendTestEvent(metaLeads[0].name,ev);}} style={{...BS,fontSize:"11px",padding:"6px 12px"}}>Send {ev}</button>
          )}
        </div>
      </div>
      <div style={{background:"#fff",borderRadius:"14px",overflow:"hidden",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <table style={{width:"100%",borderCollapse:"collapse",fontSize:"12px"}}>
          <thead><tr style={{borderBottom:"2px solid #F1F5F9"}}>{["Event","Lead","Sent At","Status","Pixel"].map(h=><th key={h} style={{textAlign:"left",padding:"11px 12px",color:"#94A3B8",fontWeight:600,fontSize:"10px",textTransform:"uppercase"}}>{h}</th>)}</tr></thead>
          <tbody>{capiLog.map(c=><tr key={c.id} style={{borderBottom:"1px solid #F8FAFC"}}>
            <td style={{padding:"11px 12px"}}><span style={{background:c.event==="Purchase"?"#D1FAE5":c.event==="Lead"?"#DBEAFE":"#EDE9FE",color:c.event==="Purchase"?"#059669":c.event==="Lead"?"#2563EB":"#7C3AED",padding:"3px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:700}}>{c.event}</span></td>
            <td style={{padding:"11px 12px",fontWeight:600,color:"#1E293B"}}>{c.leadName}</td>
            <td style={{padding:"11px 12px",color:"#94A3B8",fontSize:"11px"}}>{c.sentAt}</td>
            <td style={{padding:"11px 12px"}}><Badge>{c.status}</Badge></td>
            <td style={{padding:"11px 12px",color:"#94A3B8",fontSize:"11px",fontFamily:"monospace"}}>{c.pixel}</td>
          </tr>)}</tbody>
        </table>
      </div>
    </div>}

    {tab==="settings"&&<div style={{display:"flex",flexDirection:"column",gap:"16px"}}>
      <div style={{background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 14px",fontSize:"14px",fontWeight:700}}>🔗 Webhook Configuration</h3>
        <FF label="Webhook URL (set this in Meta Business Suite)"><input style={{...IS,fontFamily:"monospace",background:"#F8FAFC"}} value="https://your-server.com/webhook/meta-leads" readOnly/></FF>
        <FF label="Verify Token"><input style={{...IS,fontFamily:"monospace"}} value={cfg.verifyToken} onChange={e=>setCfg({...cfg,verifyToken:e.target.value})}/></FF>
        <div style={{display:"flex",alignItems:"center",gap:"10px",marginTop:"8px"}}><div style={{width:"10px",height:"10px",borderRadius:"50%",background:cfg.webhookActive?"#059669":"#DC2626"}}/><span style={{fontSize:"13px",fontWeight:600,color:cfg.webhookActive?"#059669":"#DC2626"}}>{cfg.webhookActive?"Webhook Active":"Webhook Inactive"}</span></div>
      </div>
      <div style={{background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 14px",fontSize:"14px",fontWeight:700}}>📡 Conversion API (CAPI)</h3>
        <FF label="Meta Pixel ID"><input style={IS} value={cfg.pixelId} onChange={e=>setCfg({...cfg,pixelId:e.target.value})}/></FF>
        <FF label="Access Token"><input type="password" style={IS} value={cfg.accessToken} onChange={e=>setCfg({...cfg,accessToken:e.target.value})}/></FF>
        <div style={{background:"#F8FAFC",borderRadius:"10px",padding:"14px",marginTop:"10px"}}>
          <div style={{fontWeight:700,fontSize:"12px",color:"#1a1a2e",marginBottom:"8px"}}>Auto-tracked Events:</div>
          <div style={{display:"flex",gap:"8px",flexWrap:"wrap"}}>{["Lead","Schedule","InitiateCheckout","Purchase","ViewContent"].map(e=><span key={e} style={{background:"#EDE9FE",color:"#7C3AED",padding:"4px 10px",borderRadius:"6px",fontSize:"11px",fontWeight:600}}>{e}</span>)}</div>
        </div>
      </div>
      <div style={{background:"#fff",borderRadius:"14px",padding:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
        <h3 style={{margin:"0 0 14px",fontSize:"14px",fontWeight:700}}>🎯 Lead Auto-Assignment</h3>
        <FF label="Assignment Mode">
          <select style={IS} value={cfg.autoAssign} onChange={e=>setCfg({...cfg,autoAssign:e.target.value})}><option value="round-robin">Round Robin</option><option value="unassigned">Leave Unassigned</option></select>
        </FF>
      </div>
    </div>}
  </div>;
}

// ═══════════════════════ TEAM (SUPER ADMIN) ═══════════════════════
function TeamView({users,setUsers,user,leads,setLeads,addAct}){
  const [modal,setModal]=useState(false);const[edit,setEdit]=useState(null);const[form,setForm]=useState({});const[assignModal,setAssignModal]=useState(null);const[assignTarget,setAssignTarget]=useState("");
  const isSA=user.role==="superadmin";const canE=isSA||user.role==="admin";
  const save=()=>{if(!form.name||!form.email)return;if(edit)setUsers(users.map(u=>u.id===edit.id?{...u,...form}:u));else setUsers([...users,{...form,id:Date.now(),active:true}]);addAct(user.name,edit?"Updated":"Added",form.name);setModal(false);};

  return <div>
    <div style={{display:"flex",justifyContent:"space-between",marginBottom:"18px"}}>
      <div style={{fontSize:"13px",color:"#94A3B8"}}>{users.filter(u=>u.active).length} active · {users.filter(u=>!u.active).length} inactive</div>
      {canE&&<button onClick={()=>{setEdit(null);setForm({name:"",email:"",role:"agent"});setModal(true);}} style={BP}>+ Add Member</button>}
    </div>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(320px,1fr))",gap:"12px"}}>
      {users.map(u=>{const lc=leads.filter(l=>l.assignedTo===u.name).length;return(
        <div key={u.id} style={{background:"#fff",borderRadius:"14px",padding:"18px",display:"flex",gap:"14px",alignItems:"center",boxShadow:"0 1px 3px rgba(0,0,0,.06)",opacity:u.active?1:.5,borderLeft:`4px solid ${ROLES[u.role].color}`}}>
          <Av name={u.name} size={44} color={ROLES[u.role].color}/>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:"14px",color:"#1E293B"}}>{u.name} {u.id===user.id&&<span style={{fontSize:"10px",color:"#94A3B8",background:"#F1F5F9",padding:"2px 6px",borderRadius:"4px",marginLeft:"4px"}}>YOU</span>}</div>
            <div style={{fontSize:"12px",color:"#94A3B8"}}>{u.email}</div>
            <div style={{display:"flex",gap:"6px",marginTop:"6px",alignItems:"center"}}>
              <Badge variant={u.role}>{ROLES[u.role].label}</Badge>
              <span style={{fontSize:"10px",color:"#94A3B8"}}>{lc} leads</span>
              {!u.active&&<Badge variant="error">Inactive</Badge>}
            </div>
          </div>
          {canE&&u.id!==user.id&&<div style={{display:"flex",flexDirection:"column",gap:"4px"}}>
            <button onClick={()=>{setEdit(u);setForm({...u});setModal(true);}} style={{background:"#F1F5F9",border:"none",borderRadius:"6px",padding:"5px 10px",fontSize:"10px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,color:"#475569"}}>Edit</button>
            <button onClick={()=>{setAssignModal(u);setAssignTarget("");}} style={{background:"#EBF5FF",border:"none",borderRadius:"6px",padding:"5px 10px",fontSize:"10px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,color:"#1D4ED8"}}>Reassign</button>
            {isSA&&<button onClick={()=>{if(confirm(`Remove ${u.name}?`)){setUsers(users.filter(x=>x.id!==u.id));addAct(user.name,"Removed",u.name);}}} style={{background:"#FEF2F2",border:"none",borderRadius:"6px",padding:"5px 10px",fontSize:"10px",cursor:"pointer",fontFamily:"inherit",fontWeight:600,color:"#DC2626"}}>Remove</button>}
          </div>}
        </div>
      );})}
    </div>

    {isSA&&<div style={{background:"#fff",borderRadius:"14px",padding:"20px",marginTop:"20px",boxShadow:"0 1px 3px rgba(0,0,0,.06)"}}>
      <h3 style={{margin:"0 0 12px",fontSize:"14px",fontWeight:700}}>🔒 Role Permissions</h3>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:"10px",fontSize:"11px"}}>
        {Object.entries(ROLES).map(([k,r])=><div key={k} style={{background:"#F8FAFC",borderRadius:"10px",padding:"12px"}}>
          <div style={{fontWeight:700,color:r.color,marginBottom:"6px"}}>{r.label}</div>
          <ul style={{margin:0,paddingLeft:"14px",color:"#64748B",lineHeight:"1.8"}}>
            {k==="superadmin"&&<><li>Full system access</li><li>Remove team members</li><li>Meta Ads integration</li><li>Manage all roles</li></>}
            {k==="admin"&&<><li>Full data access</li><li>Add/edit members</li><li>Meta integration</li><li>Cannot remove users</li></>}
            {k==="supervisor"&&<><li>View all team data</li><li>Assign leads</li><li>Import via CSV</li><li>Cannot manage team</li></>}
            {k==="agent"&&<><li>Own leads only</li><li>Add new leads</li><li>Own tasks/deals</li><li>No admin access</li></>}
          </ul>
        </div>)}
      </div>
    </div>}

    {canE&&<Modal open={modal} onClose={()=>setModal(false)} title={edit?"Edit Member":"Add Member"}>
      <FF label="Name"><input style={IS} value={form.name||""} onChange={e=>setForm({...form,name:e.target.value})}/></FF>
      <FF label="Email"><input style={IS} value={form.email||""} onChange={e=>setForm({...form,email:e.target.value})}/></FF>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px"}}>
        <FF label="Role"><select style={IS} value={form.role||"agent"} onChange={e=>setForm({...form,role:e.target.value})}>{Object.entries(ROLES).filter(([k])=>isSA||k!=="superadmin").map(([k,v])=><option key={k} value={k}>{v.label}</option>)}</select></FF>
        <FF label="Status"><select style={IS} value={form.active===false?"inactive":"active"} onChange={e=>setForm({...form,active:e.target.value==="active"})}><option value="active">Active</option><option value="inactive">Deactivated</option></select></FF>
      </div>
      <button onClick={save} style={{...BP,width:"100%",marginTop:"8px"}}>{edit?"Update":"Add Member"}</button>
    </Modal>}

    <Modal open={!!assignModal} onClose={()=>setAssignModal(null)} title={`Reassign ${assignModal?.name}'s Leads`}>
      <p style={{fontSize:"13px",color:"#64748B",marginBottom:"16px"}}>Transfer all {leads.filter(l=>l.assignedTo===assignModal?.name).length} leads from <strong>{assignModal?.name}</strong> to another team member.</p>
      <FF label="Transfer to"><select style={IS} value={assignTarget} onChange={e=>setAssignTarget(e.target.value)}><option value="">Select agent...</option>{users.filter(u=>u.active&&u.id!==assignModal?.id).map(u=><option key={u.id} value={u.name}>{u.name} ({ROLES[u.role].label})</option>)}</select></FF>
      <button onClick={()=>{if(!assignTarget)return;setLeads(leads.map(l=>l.assignedTo===assignModal.name?{...l,assignedTo:assignTarget}:l));addAct(user.name,`Reassigned all leads from ${assignModal.name} to`,assignTarget);setAssignModal(null);}} style={{...BP,width:"100%",background:"linear-gradient(135deg,#2563EB,#1D4ED8)"}}>Transfer Leads</button>
    </Modal>
  </div>;
}

// ═══════════════════════ MAIN APP ═══════════════════════
export default function App(){
  const [user,setUser]=useState(null);
  const [tab,setTab]=useState("dashboard");
  const [leads,setLeads]=useState(LEADS_INIT);
  const [props,setProps]=useState(PROPS_INIT);
  const [deals,setDeals]=useState(DEALS_INIT);
  const [tasks,setTasks]=useState(TASKS_INIT);
  const [users,setUsers]=useState(USERS_INIT);
  const [activity,setActivity]=useState(ACTIVITY_INIT);
  const [capiLog,setCapi]=useState(CAPI_LOG_INIT);

  const addAct=useCallback((u,a,t)=>setActivity(p=>[{id:Date.now(),user:u,action:a,target:t,time:"Just now",icon:"📌"},...p]),[]);

  if(!user) return <LoginScreen users={users} onLogin={setUser}/>;

  const allTabs=[
    {id:"dashboard",l:"Dashboard",i:"◉",ac:"all_access"},
    {id:"leads",l:"Leads",i:"◎",ac:"all_access"},
    {id:"properties",l:"Properties",i:"⌂",ac:"all_access"},
    {id:"pipeline",l:"Pipeline",i:"◈",ac:"all_access"},
    {id:"tasks",l:"Tasks",i:"☐",ac:"all_access"},
    {id:"import",l:"Import",i:"📤",ac:"import"},
    {id:"meta",l:"Meta Ads",i:"📱",ac:"meta"},
    {id:"team",l:"Team",i:"👥",ac:"view_all"},
  ];
  const tabs=allTabs.filter(t=>t.ac==="all_access"||hasPerm(user,t.ac));
  const pc=(user.role==="agent"?tasks.filter(t=>t.assignedTo===user.name):tasks).filter(t=>t.status==="Pending").length;
  const mc=leads.filter(l=>l.source==="Meta Ad").length;

  return <div style={{fontFamily:"'DM Sans','Segoe UI',system-ui,sans-serif",background:"#F1F5F9",minHeight:"100vh",color:"#1E293B"}}>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet"/>
    <div style={{background:"linear-gradient(135deg,#1a1a2e,#16213e)",padding:"12px 24px",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
      <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
        <div style={{color:"#fff",fontSize:"20px",fontWeight:800,letterSpacing:"-0.5px"}}>⬡ PropDesk <span style={{fontSize:"10px",fontWeight:500,background:"rgba(255,255,255,.15)",padding:"2px 8px",borderRadius:"6px",marginLeft:"6px",verticalAlign:"middle"}}>CRM</span></div>
        {hasPerm(user,"meta")&&<div style={{display:"flex",alignItems:"center",gap:"5px",background:"rgba(24,119,242,.2)",padding:"3px 10px",borderRadius:"6px"}}><div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#22C55E",animation:"pulse 2s infinite"}}></div><span style={{color:"#93C5FD",fontSize:"10px",fontWeight:600}}>Meta Connected</span></div>}
      </div>
      <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
        <div style={{textAlign:"right"}}><div style={{color:"#fff",fontSize:"13px",fontWeight:600}}>{user.name}</div><Badge variant={user.role}>{ROLES[user.role].label}</Badge></div>
        <Av name={user.name} size={34} color={ROLES[user.role].color}/>
        <button onClick={()=>{setUser(null);setTab("dashboard");}} style={{background:"rgba(255,255,255,.1)",border:"none",borderRadius:"8px",padding:"6px 12px",color:"rgba(255,255,255,.7)",fontSize:"11px",cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>Sign Out</button>
      </div>
    </div>
    <div style={{background:"#fff",padding:"0 24px",display:"flex",gap:"2px",borderBottom:"1px solid #E2E8F0",overflowX:"auto"}}>
      {tabs.map(t=><button key={t.id} onClick={()=>setTab(t.id)} style={{padding:"11px 14px",border:"none",background:"transparent",cursor:"pointer",fontFamily:"inherit",fontSize:"12px",fontWeight:600,color:tab===t.id?"#1a1a2e":"#94A3B8",borderBottom:tab===t.id?"2px solid #1a1a2e":"2px solid transparent",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:"5px"}}>
        <span>{t.i}</span>{t.l}
        {t.id==="tasks"&&pc>0&&<span style={{background:"#FEE2E2",color:"#DC2626",padding:"1px 6px",borderRadius:"10px",fontSize:"10px"}}>{pc}</span>}
        {t.id==="meta"&&<span style={{background:"#DBEAFE",color:"#1D4ED8",padding:"1px 6px",borderRadius:"10px",fontSize:"10px"}}>{mc}</span>}
      </button>)}
    </div>
    <div style={{padding:"20px 24px",maxWidth:"1400px"}}>
      {tab==="dashboard"&&<Dashboard leads={leads} deals={deals} properties={props} tasks={tasks} user={user} activity={activity} capiLog={capiLog}/>}
      {tab==="leads"&&<LeadsView leads={leads} setLeads={setLeads} user={user} users={users} addAct={addAct}/>}
      {tab==="properties"&&<PropsView properties={props} setProperties={setProps} user={user}/>}
      {tab==="pipeline"&&<PipelineView deals={deals} setDeals={setDeals} user={user} addAct={addAct}/>}
      {tab==="tasks"&&<TasksView tasks={tasks} setTasks={setTasks} user={user} users={users} addAct={addAct}/>}
      {tab==="import"&&<CSVView leads={leads} setLeads={setLeads} user={user} users={users} addAct={addAct}/>}
      {tab==="meta"&&<MetaView leads={leads} capiLog={capiLog} setCapi={setCapi} user={user} addAct={addAct}/>}
      {tab==="team"&&<TeamView users={users} setUsers={setUsers} user={user} leads={leads} setLeads={setLeads} addAct={addAct}/>}
    </div>
    <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}`}</style>
  </div>;
}
