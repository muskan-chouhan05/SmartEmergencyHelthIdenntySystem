import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Card, PageWrapper } from "../../components/UI";
import PatientSearch from "../../components/PatientSearch";
import { ADMIN_STATS } from "../../data/dummyData";

export default function AdminDashboard() {
  const { user } = useAuth();
  const a = ADMIN_STATS;
  const total = Object.values(a.roles).reduce((s,v)=>s+v,0);

  return (
    <PageWrapper>
      {/* Hero */}
      <div style={S.hero}>
        <div>
          <p style={S.heroSub}>Admin Dashboard</p>
          <h1 style={S.heroName}>{user?.name}</h1>
          <p style={S.heroDesc}>System Health: <strong style={{ color:"#4ade80" }}>{a.systemHealth}%</strong> &nbsp;·&nbsp; DB: {a.dbSize} &nbsp;·&nbsp; Last Backup: {a.lastBackup}</p>
        </div>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          <span style={S.activeBadge}>● SYSTEM ONLINE</span>
          <span style={S.encBadge}>🔒 Encrypted</span>
        </div>
      </div>

      {/* Top stats */}
      <div style={S.statsGrid} className="stats-grid">
        {[
          { label:"Total Users",         value:a.totalUsers,         color:"var(--blue)"  },
          { label:"Active Today",        value:a.activeToday,        color:"var(--green)" },
          { label:"New This Week",       value:a.newThisWeek,        color:"var(--cyan)"  },
          { label:"Emergency Accesses",  value:a.emergencyAccesses,  color:"var(--red)"   },
        ].map(s => (
          <Card key={s.label} style={{ padding:"18px 20px" }}>
            <div style={{ fontSize:30, fontWeight:800, color:s.color, fontFamily:"var(--font-mono)", marginBottom:4 }}>{s.value.toLocaleString()}</div>
            <div style={{ fontSize:12, color:"var(--slate-500)", fontWeight:600 }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Role breakdown + system logs */}
      <div style={S.twoCol} className="two-col">
        <Card>
          <SectionHead icon="👥" title="Users by Role" />
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:14 }}>
            {Object.entries(a.roles).map(([role, count]) => {
              const pct = Math.round((count/total)*100);
              const colors = { patient:"var(--blue)", doctor:"var(--green)", responder:"var(--amber)", hospital:"var(--purple)" };
              return (
                <div key={role}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:13, fontWeight:600, color:"var(--navy)", textTransform:"capitalize" }}>{role}</span>
                    <span style={{ fontSize:13, fontWeight:700, color:colors[role]||"var(--blue)", fontFamily:"var(--font-mono)" }}>{count}</span>
                  </div>
                  <div style={{ height:7, background:"var(--slate-200)", borderRadius:99 }}>
                    <div style={{ height:"100%", width:`${pct}%`, background:colors[role]||"var(--blue)", borderRadius:99, transition:"width 1s ease" }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <SectionHead icon="📋" title="Recent System Logs" />
          <div style={{ display:"flex", flexDirection:"column", gap:0, marginTop:14 }}>
            {a.recentLogs.map((log,i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom: i<a.recentLogs.length-1?"1px solid var(--slate-100)":"none" }}>
                <div style={{ width:8, height:8, borderRadius:"50%", background:"var(--blue)", flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:"var(--navy)" }}>{log.action}</span>
                  <span style={{ fontSize:12, color:"var(--slate-400)", marginLeft:6 }}>— {log.user}</span>
                </div>
                <div style={{ fontSize:11.5, color:"var(--slate-400)" }}>{log.time}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* System health bar */}
      <Card style={{ marginBottom:20, padding:"18px 22px" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
          <SectionHead icon="⚙️" title="System Health" />
          <span style={{ fontSize:18, fontWeight:800, color:"var(--green)", fontFamily:"var(--font-mono)" }}>{a.systemHealth}%</span>
        </div>
        <div style={{ height:10, background:"var(--slate-200)", borderRadius:99 }}>
          <div style={{ height:"100%", width:`${a.systemHealth}%`, background:"linear-gradient(90deg,var(--green),var(--cyan))", borderRadius:99 }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
          <span style={{ fontSize:12, color:"var(--slate-400)" }}>Database Size: {a.dbSize}</span>
          <span style={{ fontSize:12, color:"var(--slate-400)" }}>Last Backup: {a.lastBackup}</span>
        </div>
      </Card>

      {/* All patients */}
      <PatientSearch title="All Registered Patients" />
    </PageWrapper>
  );
}

function SectionHead({ icon, title }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
      <span style={{ fontSize:16 }}>{icon}</span>
      <span style={{ fontSize:15, fontWeight:700, color:"var(--navy)" }}>{title}</span>
    </div>
  );
}

const S = {
  hero: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(135deg,#0a1628,#1a1a6e)", borderRadius:"var(--r-xl)", padding:"28px 32px", marginBottom:22, flexWrap:"wrap", gap:16 },
  heroSub:  { fontSize:12, color:"#94a3b8", marginBottom:4, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" },
  heroName: { fontSize:24, fontWeight:800, color:"#fff", marginBottom:4 },
  heroDesc: { fontSize:13, color:"#64748b" },
  activeBadge: { fontSize:11, fontWeight:700, background:"rgba(16,185,129,.2)", color:"#4ade80", padding:"4px 10px", borderRadius:99, border:"1px solid rgba(16,185,129,.3)" },
  encBadge:    { fontSize:11, fontWeight:700, background:"rgba(59,130,246,.15)", color:"#93c5fd", padding:"4px 10px", borderRadius:99, border:"1px solid rgba(59,130,246,.25)" },
  statsGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:22 },
  twoCol: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 },
};
