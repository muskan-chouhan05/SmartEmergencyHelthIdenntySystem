import React, { useState } from "react";
import { PATIENT_LIST } from "../data/dummyData";

const BLOOD_GROUPS = ["All","A+","A-","B+","B-","AB+","AB-","O+","O-"];
const STATUSES     = ["All","Active","Critical","Inactive"];
const STATUS_COLOR = { Active:"green", Critical:"red", Inactive:"gray" };
const BG_COLOR     = { red:"var(--red-pale)", green:"var(--green-pale)", gray:"var(--slate-100)" };
const FG_COLOR     = { red:"var(--red)",      green:"var(--green)",      gray:"var(--slate-500)" };

export default function PatientSearch({ title = "Patient Search" }) {
  const [query,  setQuery ] = useState("");
  const [blood,  setBlood ] = useState("All");
  const [status, setStatus] = useState("All");
  const [expanded, setExp ] = useState(null);

  const filtered = PATIENT_LIST.filter(p => {
    const q = query.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q);
    const matchB = blood  === "All" || p.bloodGroup === blood;
    const matchS = status === "All" || p.status === status;
    return matchQ && matchB && matchS;
  });

  return (
    <div style={S.wrap}>
      {/* Header */}
      <div style={S.header}>
        <div style={S.titleRow}>
          <SearchIcon />
          <span style={S.title}>{title}</span>
          <span style={S.count}>{filtered.length} patient{filtered.length !== 1 ? "s" : ""}</span>
        </div>

        {/* Filters */}
        <div style={S.filters}>
          <div style={S.inputWrap}>
            <SearchIcon size={14} />
            <input
              value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Search by name or ID…" style={S.input}
            />
            {query && <button onClick={() => setQuery("")} style={S.clearX}>×</button>}
          </div>
          <select value={blood}  onChange={e => setBlood(e.target.value)}  style={S.sel}>{BLOOD_GROUPS.map(g => <option key={g}>{g}</option>)}</select>
          <select value={status} onChange={e => setStatus(e.target.value)} style={S.sel}>{STATUSES.map(s => <option key={s}>{s}</option>)}</select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div style={S.empty}>No patients match your search.</div>
      ) : (
        <div style={S.table}>
          {/* Table head */}
          <div style={S.thead}>
            {["Patient","Age","Blood","Status","Last Seen",""].map(h => (
              <div key={h} style={S.th}>{h}</div>
            ))}
          </div>

          {/* Rows */}
          {filtered.map(p => {
            const sc = STATUS_COLOR[p.status] || "gray";
            const isExp = expanded === p.id;
            return (
              <React.Fragment key={p.id}>
                <div style={{ ...S.row, background: isExp ? "var(--blue-pale)" : "var(--white)" }}
                  onClick={() => setExp(isExp ? null : p.id)}>
                  {/* Name + ID */}
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ ...S.avatar, background: p.status==="Critical" ? "#fef2f2" : "var(--blue-pale)", color: p.status==="Critical" ? "var(--red)" : "var(--blue)" }}>
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <div style={S.patName}>{p.name}</div>
                      <div style={S.patId}>{p.id}</div>
                    </div>
                  </div>
                  <div style={S.cell}>{p.age} yrs</div>
                  <div style={S.cell}>
                    <span style={{ ...S.chip, background:"var(--red-pale)", color:"var(--red)", fontWeight:800, fontFamily:"var(--font-mono)" }}>{p.bloodGroup}</span>
                  </div>
                  <div style={S.cell}>
                    <span style={{ ...S.chip, background:BG_COLOR[sc], color:FG_COLOR[sc] }}>{p.status}</span>
                  </div>
                  <div style={{ ...S.cell, color:"var(--slate-400)", fontSize:12 }}>{p.lastSeen}</div>
                  <div style={{ ...S.cell, color:"var(--blue-light)" }}>{isExp ? "▲" : "▼"}</div>
                </div>

                {/* Expanded detail */}
                {isExp && (
                  <div style={S.detail}>
                    <div style={S.detailGrid}>
                      <DetailItem label="Phone"    value={p.phone}   />
                      <DetailItem label="Address"  value={p.address} />
                      <DetailItem label="Gender"   value={p.gender}  />
                      <DetailItem label="Conditions" value={p.conditions.join(", ") || "None"} />
                      <DetailItem label="Allergies"  value={p.allergies.join(", ")  || "None"} warn={p.allergies.length > 0} />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </div>
  );
}

function DetailItem({ label, value, warn }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:2 }}>
      <span style={{ fontSize:11, fontWeight:700, color:"var(--slate-400)", textTransform:"uppercase", letterSpacing:".05em" }}>{label}</span>
      <span style={{ fontSize:13, fontWeight:600, color: warn ? "var(--red)" : "var(--navy)" }}>{value}</span>
    </div>
  );
}

function SearchIcon({ size=16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>; }

const S = {
  wrap: { background:"var(--white)", borderRadius:"var(--r-lg)", border:"1px solid var(--slate-200)", boxShadow:"var(--shadow-md)", overflow:"hidden" },
  header: { padding:"18px 20px", borderBottom:"1px solid var(--slate-200)" },
  titleRow: { display:"flex", alignItems:"center", gap:10, marginBottom:14 },
  title: { fontSize:15, fontWeight:700, color:"var(--navy)", flex:1 },
  count: { fontSize:12, fontWeight:600, color:"var(--slate-400)", background:"var(--slate-100)", padding:"2px 8px", borderRadius:99 },
  filters: { display:"flex", gap:10, flexWrap:"wrap" },
  inputWrap: { flex:1, minWidth:180, display:"flex", alignItems:"center", gap:8, padding:"0 12px", border:"1.5px solid var(--slate-200)", borderRadius:"var(--r-sm)", background:"var(--white)", color:"var(--slate-400)" },
  input: { flex:1, padding:"9px 0", border:"none", outline:"none", fontSize:13.5, fontFamily:"var(--font-body)", background:"transparent", color:"var(--navy)" },
  clearX: { background:"none", border:"none", cursor:"pointer", fontSize:17, color:"var(--slate-400)", lineHeight:1, padding:0 },
  sel: { padding:"9px 12px", border:"1.5px solid var(--slate-200)", borderRadius:"var(--r-sm)", fontSize:13, fontFamily:"var(--font-body)", color:"var(--navy)", background:"var(--white)", outline:"none" },
  table: { width:"100%" },
  thead: { display:"grid", gridTemplateColumns:"2fr .6fr .6fr .7fr .8fr .3fr", padding:"10px 20px", background:"var(--slate-50)", borderBottom:"1px solid var(--slate-200)" },
  th: { fontSize:11, fontWeight:700, color:"var(--slate-400)", textTransform:"uppercase", letterSpacing:".05em" },
  row: { display:"grid", gridTemplateColumns:"2fr .6fr .6fr .7fr .8fr .3fr", padding:"13px 20px", borderBottom:"1px solid var(--slate-100)", alignItems:"center", cursor:"pointer", transition:"background .15s" },
  avatar: { width:34, height:34, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:800, flexShrink:0 },
  patName: { fontSize:13.5, fontWeight:700, color:"var(--navy)" },
  patId: { fontSize:11, color:"var(--slate-400)", fontFamily:"var(--font-mono)" },
  cell: { fontSize:13, color:"var(--navy)" },
  chip: { display:"inline-block", padding:"2px 9px", borderRadius:99, fontSize:11.5, fontWeight:600 },
  detail: { background:"var(--blue-pale)", borderBottom:"1px solid var(--slate-200)", padding:"14px 24px" },
  detailGrid: { display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(160px,1fr))", gap:14 },
  empty: { padding:"32px 20px", textAlign:"center", color:"var(--slate-400)", fontSize:14 },
};
