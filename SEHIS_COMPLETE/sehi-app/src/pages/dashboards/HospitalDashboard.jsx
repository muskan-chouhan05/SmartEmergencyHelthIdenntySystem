import React from "react";
import { useAuth } from "../../context/AuthContext";
import { Card, PageWrapper } from "../../components/UI";
import PatientSearch from "../../components/PatientSearch";
import { HOSPITAL_STATS } from "../../data/dummyData";

export default function HospitalDashboard() {
  const { user } = useAuth();
  const h = HOSPITAL_STATS;
  const bedPct = Math.round((h.occupiedBeds / h.totalBeds) * 100);

  return (
    <PageWrapper>
      {/* Hero */}
      <div style={S.hero}>
        <div>
          <p style={S.heroSub}>Hospital Dashboard</p>
          <h1 style={S.heroName}>{h.name}</h1>
          <p style={S.heroDesc}>{h.doctorsOnDuty} Doctors on Duty &nbsp;·&nbsp; Last updated: Today 09:00 AM</p>
        </div>
        <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
          {[
            { label:"Beds Occupied",       value:`${h.occupiedBeds}/${h.totalBeds}`, color:"var(--blue)"  },
            { label:"Emergency Today",     value:h.emergencyToday,                  color:"var(--red)"   },
            { label:"Critical Patients",   value:h.criticalPatients,                color:"var(--amber)" },
          ].map(b => (
            <div key={b.label} style={S.statPill}>
              <div style={{ fontSize:22, fontWeight:800, color:b.color, fontFamily:"var(--font-mono)" }}>{b.value}</div>
              <div style={{ fontSize:11, color:"#94a3b8", marginTop:2 }}>{b.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bed occupancy */}
      <Card style={{ marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
          <SectionHead icon="🛏️" title="Bed Occupancy" />
          <span style={{ fontSize:20, fontWeight:800, color: bedPct>85?"var(--red)":"var(--green)", fontFamily:"var(--font-mono)" }}>{bedPct}%</span>
        </div>
        <div style={{ height:12, background:"var(--slate-200)", borderRadius:99, marginBottom:8 }}>
          <div style={{ height:"100%", width:`${bedPct}%`, background: bedPct>85?"var(--red)":"linear-gradient(90deg,var(--green),var(--cyan))", borderRadius:99, transition:"width 1s ease" }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between" }}>
          <span style={{ fontSize:12, color:"var(--slate-400)" }}>Occupied: {h.occupiedBeds}</span>
          <span style={{ fontSize:12, color:"var(--slate-400)" }}>Available: {h.totalBeds - h.occupiedBeds}</span>
          <span style={{ fontSize:12, color:"var(--slate-400)" }}>Total: {h.totalBeds}</span>
        </div>
      </Card>

      {/* Department breakdown */}
      <Card style={{ marginBottom:20 }}>
        <SectionHead icon="🏥" title="Department Status" />
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:14, marginTop:16 }}>
          {h.departments.map(dept => {
            const pct = Math.round((dept.patients/dept.capacity)*100);
            const color = pct>85?"var(--red)":pct>65?"var(--amber)":"var(--green)";
            return (
              <div key={dept.name} style={S.deptCard}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                  <span style={{ fontSize:13.5, fontWeight:700, color:"var(--navy)" }}>{dept.name}</span>
                  <span style={{ fontSize:13, fontWeight:700, color, fontFamily:"var(--font-mono)" }}>{pct}%</span>
                </div>
                <div style={{ height:7, background:"var(--slate-200)", borderRadius:99, marginBottom:6 }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:color, borderRadius:99 }} />
                </div>
                <div style={{ fontSize:12, color:"var(--slate-400)" }}>{dept.patients} / {dept.capacity} patients</div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Registered patients */}
      <PatientSearch title="Registered Patients" />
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
  hero: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(135deg,#0a1628,#064e3b)", borderRadius:"var(--r-xl)", padding:"28px 32px", marginBottom:22, flexWrap:"wrap", gap:16 },
  heroSub:  { fontSize:12, color:"#94a3b8", marginBottom:4, fontWeight:600, textTransform:"uppercase", letterSpacing:".06em" },
  heroName: { fontSize:22, fontWeight:800, color:"#fff", marginBottom:4 },
  heroDesc: { fontSize:13, color:"#64748b" },
  statPill: { background:"rgba(255,255,255,.07)", border:"1px solid rgba(255,255,255,.12)", borderRadius:12, padding:"12px 18px", textAlign:"center" },
  deptCard: { background:"var(--slate-50)", borderRadius:12, padding:"14px 16px", border:"1px solid var(--slate-200)" },
};
