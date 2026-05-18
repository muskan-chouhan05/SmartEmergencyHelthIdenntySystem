import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Card, PageWrapper, Badge } from "../../components/UI";
import PatientSearch from "../../components/PatientSearch";
import { DOCTOR_STATS } from "../../data/dummyData";

const STATUS_STYLE = {
  Done:    { bg:"var(--green-pale)", color:"var(--green)" },
  Urgent:  { bg:"var(--red-pale)",   color:"var(--red)"   },
  Pending: { bg:"var(--amber-pale)", color:"var(--amber)" },
};

export default function DoctorDashboard() {
  const { user } = useAuth();
  const d = DOCTOR_STATS;

  return (
    <PageWrapper>
      {/* Hero */}
      <div style={S.hero}>
        <div style={S.heroLeft}>
          <div style={S.heroIcon}>🩺</div>
          <div>
            <p style={S.heroSub}>Doctor Dashboard</p>
            <h1 style={S.heroName}>{user?.name}</h1>
            <p style={S.heroDesc}>Apollo Hospital, Bhopal &nbsp;·&nbsp; Last login: Today 08:30 AM</p>
          </div>
        </div>
        <div style={S.heroBadges}>
          <div style={S.heroBadge}><span style={{ color:"var(--red)", fontWeight:800 }}>{d.criticalCases}</span><br/><span style={S.bLabel}>Critical Cases</span></div>
          <div style={S.heroBadge}><span style={{ color:"var(--blue)", fontWeight:800 }}>{d.patientsToday}</span><br/><span style={S.bLabel}>Patients Today</span></div>
          <div style={S.heroBadge}><span style={{ color:"var(--amber)", fontWeight:800 }}>{d.pendingReviews}</span><br/><span style={S.bLabel}>Pending Reviews</span></div>
        </div>
      </div>

      {/* Today's Schedule */}
      <div style={S.twoCol} className="two-col">
        <Card>
          <SectionHead icon="📅" title="Today's Schedule" />
          <div style={{ display:"flex", flexDirection:"column", gap:8, marginTop:14 }}>
            {d.schedule.map((s,i) => {
              const c = STATUS_STYLE[s.status] || STATUS_STYLE.Pending;
              return (
                <div key={i} style={S.schedRow}>
                  <div style={S.schedTime}>{s.time}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13.5, fontWeight:600, color:"var(--navy)" }}>{s.patient}</div>
                    <div style={{ fontSize:12, color:"var(--slate-500)" }}>{s.type}</div>
                  </div>
                  <span style={{ ...S.chip, background:c.bg, color:c.color }}>{s.status}</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <SectionHead icon="⚡" title="Quick Stats" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginTop:14 }}>
            {[
              { label:"Emergency Accesses", value:d.emergencyAccesses, color:"var(--red)"   },
              { label:"Patients Today",     value:d.patientsToday,     color:"var(--blue)"  },
              { label:"Critical Cases",     value:d.criticalCases,     color:"var(--red)"   },
              { label:"Pending Reviews",    value:d.pendingReviews,    color:"var(--amber)" },
            ].map(s => (
              <div key={s.label} style={{ ...S.statBox, borderTop:`3px solid ${s.color}` }}>
                <div style={{ fontSize:28, fontWeight:800, color:s.color, fontFamily:"var(--font-mono)" }}>{s.value}</div>
                <div style={{ fontSize:11.5, color:"var(--slate-500)", marginTop:2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Patient search */}
      <PatientSearch title="My Patients — Search & Filter" />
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
  hero: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(135deg,#0a1628,#0d3b6e)", borderRadius:"var(--r-xl)", padding:"28px 32px", marginBottom:22, flexWrap:"wrap", gap:16 },
  heroLeft: { display:"flex", alignItems:"center", gap:16 },
  heroIcon: { fontSize:40, width:64, height:64, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(255,255,255,.1)", borderRadius:16 },
  heroSub:  { fontSize:12, color:"#94a3b8", marginBottom:4, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" },
  heroName: { fontSize:24, fontWeight:800, color:"#fff", marginBottom:4 },
  heroDesc: { fontSize:13, color:"#64748b" },
  heroBadges: { display:"flex", gap:14, flexWrap:"wrap" },
  heroBadge: { background:"rgba(255,255,255,.07)", border:"1px solid rgba(255,255,255,.12)", borderRadius:12, padding:"12px 20px", textAlign:"center", fontSize:22 },
  bLabel: { fontSize:11, color:"#94a3b8", fontWeight:600 },
  twoCol: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, marginBottom:20 },
  schedRow: { display:"flex", alignItems:"center", gap:12, padding:"10px 12px", background:"var(--slate-50)", borderRadius:10, border:"1px solid var(--slate-200)" },
  schedTime: { fontSize:12, fontWeight:700, color:"var(--blue)", fontFamily:"var(--font-mono)", minWidth:72 },
  chip: { padding:"3px 10px", borderRadius:99, fontSize:11.5, fontWeight:700 },
  statBox: { background:"var(--slate-50)", borderRadius:12, padding:"14px 16px" },
};
