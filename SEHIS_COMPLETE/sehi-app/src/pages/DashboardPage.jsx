import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Card, Badge, PageWrapper } from "../components/UI";
import { RECENT_ACTIVITY } from "../data/dummyData";
import React, { useEffect, useState } from "react";
import { emergencyAPI } from "../services/api";

function calcScore(med) {
  let s = 100;
  if (!med) return 62;
  if ((med.allergies?.length || 0) > 2) s -= 10;
  if ((med.chronicDiseases?.length || 0) > 0) s -= 15;
  if (med.smokingStatus === "Regular") s -= 20;
  else if (med.smokingStatus === "Occasional") s -= 8;
  if (med.alcoholUse === "Regular") s -= 15;
  else if (med.alcoholUse === "Moderate") s -= 5;
  return Math.max(40, Math.min(100, s));
}
function scoreInfo(s) {
  if (s >= 85) return { label: "Excellent", color: "#10b981" };
  if (s >= 70) return { label: "Good",      color: "#3b82f6" };
  if (s >= 55) return { label: "Fair",      color: "#f59e0b" };
  return               { label: "Poor",     color: "#e63946" };
}

function ScoreRing({ score }) {
  const r = 44, c = 56, stroke = 10, circ = 2 * Math.PI * r;
  const { label, color } = scoreInfo(score);
  return (
    <svg width={112} height={112} viewBox="0 0 112 112">
      <circle cx={c} cy={c} r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth={stroke}/>
      <circle cx={c} cy={c} r={r} fill="none" stroke={color} strokeWidth={stroke}
        strokeDasharray={`${(score/100)*circ} ${circ}`} strokeLinecap="round"
        transform={`rotate(-90 ${c} ${c})`}
        style={{ transition: "stroke-dasharray 1.2s ease" }}/>
      <text x={c} y={c-6} textAnchor="middle" fill="#fff" fontSize="22"
        fontWeight="800" fontFamily="var(--font-mono)">{score}</text>
      <text x={c} y={c+11} textAnchor="middle" fill={color} fontSize="9.5"
        fontWeight="700">{label}</text>
    </svg>
  );
}

const C = {
  bg:  { blue:"var(--blue-pale)", red:"var(--red-pale)", green:"var(--green-pale)", amber:"var(--amber-pale)", cyan:"#ecfeff" },
  fg:  { blue:"var(--blue)", red:"var(--red)", green:"var(--green)", amber:"var(--amber)", cyan:"var(--cyan)" },
  bdr: { blue:"rgba(29,78,216,.18)", red:"rgba(230,57,70,.18)", green:"rgba(16,185,129,.18)", amber:"rgba(245,158,11,.18)" },
};

export default function DashboardPage() {
  const { user, medicalData } = useAuth();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const score = calcScore(medicalData);
  const [loadingEmergency, setLoadingEmergency] = useState(false);
 
const triggerEmergency = () => {

  if (!navigator.geolocation) {
    alert("GPS not supported");
    return;
  }

  const ok = window.confirm(
    "Send emergency alert to responders?"
  );

  if (!ok) return;

  setLoadingEmergency(true);

  navigator.geolocation.getCurrentPosition(

    async (position) => {

      try {

        const payload = {
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
          emergency_type: "Medical Emergency",
          notes: "Emergency triggered from dashboard",
        };

        await emergencyAPI.createCase(payload);

        alert("🚨 Emergency sent successfully");

      } catch (err) {

        console.error(err);

        alert(
          err.message || "Emergency failed"
        );

      } finally {

        setLoadingEmergency(false);

      }

    },

    (err) => {

      console.error(err);

      alert("Unable to get location");

      setLoadingEmergency(false);

    },

    {
      enableHighAccuracy: true,
      timeout: 10000,
    }
  );
};

  return (
    <PageWrapper>
      {/* ── Hero ── */}
      <div style={S.hero}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <p style={S.sub}>{greeting} 👋</p>
          <h1 style={S.name}>{user?.name}</h1>
          <p style={S.desc}>Your health identity is active and encrypted.</p>
          <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginTop:10 }}>
            <span style={S.badge1}>● ACTIVE</span>
            <span style={S.badge2}>🔒 AES-256 Encrypted</span>
          </div>
        </div>

        <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <ScoreRing score={score} />
          <span style={{ fontSize:10, fontWeight:700, color:"#94a3b8", textTransform:"uppercase", letterSpacing:".07em" }}>Health Score</span>
        </div>

        <div style={S.idCard}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", color:"var(--blue-light)", marginBottom:10 }}>
            <HeartIcon />
            <span style={S.verBadge}>VERIFIED</span>
          </div>
          <div style={{ fontSize:14, fontWeight:700, color:"#fff", fontFamily:"var(--font-mono)", letterSpacing:".04em", marginBottom:2 }}>{user?.health_id || user?.id}</div>
          <div style={{ fontSize:10, color:"#64748b", fontWeight:600, textTransform:"uppercase", letterSpacing:".08em", marginBottom:12 }}>Smart Health ID</div>
          {[["Blood",medicalData?.bloodGroup],["DOB",user?.dob]].map(([k,v])=>(
            <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
              <span style={{ fontSize:11, color:"#64748b" }}>{k}</span>
              <span style={{ fontSize:11, color:"#e2e8f0", fontWeight:700, fontFamily:"var(--font-mono)" }}>{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Stats ── */}
      <div style={S.statsGrid} className="stats-grid">
        {[
          { label:"Blood Group",  value:medicalData?.bloodGroup,                         icon:<BloodIcon/>,  color:"red"   },
          { label:"Allergies",    value:`${medicalData?.allergies?.length||0} Recorded`, icon:<AlertIcon/>,  color:"amber" },
          { label:"Medications",  value:`${medicalData?.currentMedications?.length||0} Active`, icon:<PillIcon/>, color:"green" },
          { label:"Conditions",   value:`${medicalData?.chronicDiseases?.length||0} Listed`,    icon:<HeartIcon/>,color:"blue"  },
        ].map(s=>(
          <Card key={s.label} style={S.statCard}>
            <div style={{ ...S.statIcon, background:C.bg[s.color], color:C.fg[s.color] }}>{s.icon}</div>
            <div style={S.statLbl}>{s.label}</div>
            <div style={{ fontSize:19, fontWeight:800, fontFamily:"var(--font-mono)", color:C.fg[s.color] }}>{s.value}</div>
          </Card>
        ))}
      </div>

      {/* ── Two-col: actions + activity ── */}
      <div style={S.twoCol} className="two-col">
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <SectionHead title="Quick Actions" />
          {[
            { to:"/profile",          label:"My Profile",      desc:"View & edit personal info",          Icon:UserIcon,  color:"blue"  },
            { to:"/medical-data",     label:"Medical Data",     desc:"Manage health records & history",    Icon:ClipIcon,  color:"green" },
            { to:"/emergency-access", label:"Emergency Access", desc:"QR card, PDF download & PIN lock",  Icon:ZapIcon,   color:"red"   },
          ].map(({ to, label, desc, Icon, color })=>(
            <Link key={to} to={to}
              style={{ ...S.quickCard, borderColor:C.bdr[color] }}>
              <div style={{ ...S.quickIcon, background:C.bg[color], color:C.fg[color] }}><Icon/></div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:14, fontWeight:700, color:"var(--navy)", marginBottom:2 }}>{label}</div>
                <div style={{ fontSize:12, color:"var(--slate-500)" }}>{desc}</div>
              </div>
              <ChevronIcon/>
            </Link>
          ))}
        </div>

        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
        <Card
  onClick={triggerEmergency}
  style={{
    marginTop: 14,
    background: "linear-gradient(135deg,#dc2626,#ef4444)",
    color: "#fff",
    border: "none",
    cursor: "pointer",
    padding: "22px",
    boxShadow: "0 12px 30px rgba(239,68,68,.35)",
  }}
>

  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 20,
    }}
  >

    <div>

      <div
        style={{
          fontSize: 24,
          fontWeight: 800,
          marginBottom: 8,
        }}
      >
        🚨 Emergency SOS
      </div>

      <div
        style={{
          fontSize: 13,
          opacity: 0.92,
        }}
      >
        Send live emergency alert with GPS location
      </div>

    </div>

    <div
      style={{
        width: 68,
        height: 68,
        borderRadius: "50%",
        background: "rgba(255,255,255,.18)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 30,
        fontWeight: 800,
      }}
    >
      {loadingEmergency ? "..." : "⚡"}
    </div>

  </div>

</Card>
          <SectionHead title="Recent Activity" />
          <Card style={{ padding:0, overflow:"hidden" }}>
            {RECENT_ACTIVITY.map((a,i)=>(
              <div key={a.id} style={{ ...S.actRow, borderTop:i?"1px solid var(--slate-100)":"none" }}>
                <div style={{ width:9, height:9, borderRadius:"50%", background:C.fg[a.color], flexShrink:0, marginTop:5 }}/>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, color:"var(--navy)", fontWeight:500, marginBottom:2 }}>{a.text}</div>
                  <div style={{ fontSize:11.5, color:"var(--slate-400)" }}>{a.time}</div>
                </div>
              </div>
            ))}
          </Card>
        </div>
      </div>

      {/* ── Bottom: medical snapshot + emergency contact ── */}
      <div style={S.twoCol} className="two-col">
        <Card style={{ background:"linear-gradient(135deg,#fef2f2,#fff7ed)", border:"1px solid rgba(239,68,68,.15)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
            <AlertIcon/>
            <span style={{ fontWeight:700, fontSize:14, color:"var(--navy)" }}>Critical Medical Info</span>
            <Link to="/emergency-access" style={{ marginLeft:"auto", fontSize:12, fontWeight:700, color:"var(--red)", textDecoration:"none" }}>View Card →</Link>
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
            <Badge label={`Blood: ${medicalData?.bloodGroup}`} color="red"/>
            {medicalData?.allergies?.slice(0,3).map(a=><Badge key={a} label={a} color="amber"/>)}
            {medicalData?.chronicDiseases?.slice(0,2).map(d=><Badge key={d} label={d} color="blue"/>)}
          </div>
        </Card>

        <Card style={{ background:"linear-gradient(135deg,#eff6ff,#ecfeff)", border:"1px solid rgba(59,130,246,.15)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:14 }}>
            <PhoneIcon/>
            <span style={{ fontWeight:700, fontSize:14, color:"var(--navy)" }}>Emergency Contacts</span>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {[
              { initials:user?.emergencyContact?.charAt(0)||"?", name:user?.emergencyContact||"Not set", phone:user?.emergencyPhone||"—", bg:"var(--blue)" },
              { initials:"Dr", name:medicalData?.doctorName, phone:medicalData?.doctorPhone, bg:"var(--green)" },
            ].map(ct=>(
              <div key={ct.name} style={{ display:"flex", alignItems:"center", gap:10 }}>
                <div style={{ width:36, height:36, borderRadius:"50%", background:ct.bg, color:"#fff", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:800, flexShrink:0 }}>{ct.initials}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:"var(--navy)", fontSize:14 }}>{ct.name}</div>
                  <div style={{ fontSize:12, color:"var(--slate-500)", fontFamily:"var(--font-mono)" }}>{ct.phone}</div>
                </div>
                <a href={`tel:${ct.phone}`}
                  style={{ display:"flex", alignItems:"center", gap:5, padding:"5px 11px", borderRadius:8, background:ct.bg, color:"#fff", textDecoration:"none", fontSize:12, fontWeight:700, flexShrink:0 }}>
                  <PhoneIcon size={13}/> Call
                </a>
              </div>
            ))}
          </div>
        </Card>
      </div>
   
    </PageWrapper>
  );
}

function SectionHead({ title }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <div style={{ width:3, height:18, background:"var(--blue)", borderRadius:99 }}/>
      <span style={{ fontWeight:700, fontSize:15, color:"var(--navy)" }}>{title}</span>
    </div>
  );
}

function HeartIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>; }
function BloodIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2L6 12a6 6 0 1 0 12 0Z"/></svg>; }
function AlertIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{color:"var(--red)"}}><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/></svg>; }
function PillIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>; }
function UserIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>; }
function ClipIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/></svg>; }
function ZapIcon() { return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>; }
function PhoneIcon({ size=20 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.61 5a2 2 0 0 1 2-1.95h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 5.55 5.55l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>; }
function ChevronIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{opacity:.35,flexShrink:0}}><path d="m9 18 6-6-6-6"/></svg>; }

const S = {
  hero: { display:"flex", alignItems:"center", gap:20, background:"linear-gradient(135deg,var(--navy) 0%,#1e3a5f 100%)", borderRadius:"var(--r-xl)", padding:"30px 34px", marginBottom:22, flexWrap:"wrap" },
  sub: { fontSize:13, color:"#94a3b8", marginBottom:4 },
  name: { fontSize:28, fontWeight:800, color:"#fff", marginBottom:5 },
  desc: { fontSize:13, color:"#64748b" },
  badge1: { fontSize:11, fontWeight:700, background:"rgba(16,185,129,.2)", color:"#4ade80", padding:"3px 9px", borderRadius:99, border:"1px solid rgba(16,185,129,.3)" },
  badge2: { fontSize:11, fontWeight:700, background:"rgba(59,130,246,.15)", color:"#93c5fd", padding:"3px 9px", borderRadius:99, border:"1px solid rgba(59,130,246,.25)" },
  verBadge: { fontSize:10, fontWeight:700, background:"rgba(16,185,129,.2)", color:"#4ade80", padding:"2px 8px", borderRadius:99 },
  idCard: { background:"rgba(255,255,255,.07)", border:"1px solid rgba(255,255,255,.12)", borderRadius:16, padding:"18px 22px", minWidth:190 },
  statsGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:13, marginBottom:22 },
  statCard: { display:"flex", flexDirection:"column", gap:10, padding:"17px 19px" },
  statIcon: { width:40, height:40, borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center" },
  statLbl: { fontSize:11, fontWeight:700, color:"var(--slate-400)", textTransform:"uppercase", letterSpacing:".07em" },
  twoCol: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 },
  quickCard: { display:"flex", alignItems:"center", gap:13, padding:"13px 15px", background:"var(--white)", borderRadius:12, border:"1.5px solid", textDecoration:"none", boxShadow:"var(--shadow-sm)", transition:"all .18s ease", marginBottom:0 },
  quickIcon: { width:38, height:38, borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  actRow: { display:"flex", alignItems:"flex-start", gap:12, padding:"12px 16px" },

};
