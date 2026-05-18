import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Card, PageWrapper, SectionTitle, Alert, Badge } from "../components/UI";

const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const SMOKING_OPTS = ["Non-smoker","Occasional","Regular","Ex-smoker"];
const ALCOHOL_OPTS = ["None","Occasional","Moderate","Regular"];

export default function MedicalDataPage() {
  const { medicalData, updateMedical } = useAuth();
  const [form, setForm]         = useState({ ...medicalData });
  const [saved, setSaved]       = useState(false);
  const [editing, setEditing]   = useState(false);
  const [saveError, setSaveError] = useState("");
  const [tagInputs, setTagInputs] = useState({ allergies: "", chronicDiseases: "", currentMedications: "", pastSurgeries: "", vaccinations: "" });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleCheck = (e) => setForm({ ...form, [e.target.name]: e.target.checked });

  const addTag = (field) => {
    const val = tagInputs[field].trim();
    if (!val) return;
    const arr = form[field] || [];
    if (!arr.includes(val)) setForm({ ...form, [field]: [...arr, val] });
    setTagInputs({ ...tagInputs, [field]: "" });
  };

  const removeTag = (field, idx) => {
    const arr = [...(form[field] || [])];
    arr.splice(idx, 1);
    setForm({ ...form, [field]: arr });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    const result = await updateMedical({ ...form });
    if (result && result.success === false) {
      setSaveError(result.error || "Failed to save. Please try again.");
      return;
    }
    setSaved(true);
    setEditing(false);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <PageWrapper>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <SectionTitle title="Medical Data" subtitle="Keep your health records current for accurate emergency access" accent="health records" />
        {!editing && (
          <button style={styles.editBtn} onClick={() => setEditing(true)}>
            <PenIcon /> Edit Records
          </button>
        )}
      </div>

      {saved     && <div style={{ marginBottom: 20 }}><Alert message="✅ Medical data saved successfully!" type="success" /></div>}
      {saveError && <div style={{ marginBottom: 20 }}><Alert message={`❌ ${saveError}`} type="error" /></div>}

      <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* ── Vitals ── */}
        <Card>
          <SectionHeader icon={<HeartIcon />} title="Vital Information" color="red" />
          <div style={styles.grid3}>
            <SelectField label="Blood Group" name="bloodGroup" value={form.bloodGroup} onChange={handle} options={BLOOD_GROUPS} disabled={!editing} required />
            <TextField label="Height (cm)" name="height" value={form.height} onChange={handle} placeholder="e.g. 175" disabled={!editing} />
            <TextField label="Weight (kg)" name="weight" value={form.weight} onChange={handle} placeholder="e.g. 72" disabled={!editing} />
          </div>
          <div style={{ display: "flex", gap: 28, marginTop: 16 }}>
            {[
              { label: "Smoking Status", name: "smokingStatus", opts: SMOKING_OPTS },
              { label: "Alcohol Use",    name: "alcoholUse",    opts: ALCOHOL_OPTS },
            ].map(({ label, name, opts }) => (
              <div key={name} style={{ flex: 1 }}>
                <label style={styles.label}>{label}</label>
                {editing
                  ? <select name={name} value={form[name]} onChange={handle} style={styles.input}>{opts.map(o => <option key={o}>{o}</option>)}</select>
                  : <div style={styles.readOnly}>{form[name]}</div>}
              </div>
            ))}
            <div style={{ display: "flex", alignItems: "center", gap: 10, paddingTop: 20 }}>
              <input type="checkbox" name="organDonor" id="organDonor" checked={!!form.organDonor} onChange={handleCheck} disabled={!editing} style={{ width: 16, height: 16, cursor: editing ? "pointer" : "default" }} />
              <label htmlFor="organDonor" style={{ fontSize: 14, fontWeight: 600, color: "var(--navy)", cursor: editing ? "pointer" : "default" }}>Organ Donor</label>
            </div>
          </div>
        </Card>

        {/* ── Tag Fields ── */}
        {TAG_SECTIONS.map(({ key, label, icon, color, hint }) => (
          <Card key={key}>
            <SectionHeader icon={icon} title={label} color={color} />
            <div style={styles.tagCloud}>
              {(form[key] || []).map((item, i) => (
                <span key={i} style={{ ...styles.tag, borderColor: tagBorder[color], color: tagColor[color], background: tagBg[color] }}>
                  {item}
                  {editing && <button type="button" onClick={() => removeTag(key, i)} style={styles.tagX}>×</button>}
                </span>
              ))}
              {(form[key] || []).length === 0 && <span style={styles.emptyTag}>None recorded</span>}
            </div>
            {editing && (
              <div style={styles.tagInputRow}>
                <input
                  value={tagInputs[key]}
                  onChange={e => setTagInputs({ ...tagInputs, [key]: e.target.value })}
                  onKeyDown={e => e.key === "Enter" && (e.preventDefault(), addTag(key))}
                  placeholder={hint}
                  style={styles.tagInput}
                />
                <button type="button" onClick={() => addTag(key)} style={styles.addBtn}>+ Add</button>
              </div>
            )}
          </Card>
        ))}

        {/* ── Doctor & Insurance ── */}
        <Card>
          <SectionHeader icon={<DocIcon />} title="Doctor & Insurance" color="blue" />
          <div style={styles.grid2}>
            <TextField label="Doctor Name" name="doctorName" value={form.doctorName} onChange={handle} disabled={!editing} />
            <TextField label="Doctor Phone" name="doctorPhone" value={form.doctorPhone} onChange={handle} disabled={!editing} />
            <TextField label="Hospital Name" name="hospitalName" value={form.hospitalName} onChange={handle} disabled={!editing} />
            <TextField label="Insurance Provider" name="insuranceProvider" value={form.insuranceProvider} onChange={handle} disabled={!editing} />
            <TextField label="Policy Number" name="policyNumber" value={form.policyNumber} onChange={handle} disabled={!editing} />
          </div>
        </Card>

        {editing && (
          <div style={styles.actions}>
            <button type="button" style={styles.cancelBtn} onClick={() => { setEditing(false); setForm({ ...medicalData }); }}>Cancel</button>
            <button type="submit" style={styles.saveBtn}><SaveIcon /> Save Medical Data</button>
          </div>
        )}
      </form>

      {!editing && (
        <p style={styles.lastUpdated}>Last updated: {medicalData?.lastUpdated || "—"}</p>
      )}
    </PageWrapper>
  );
}

// ── Sub-components ──────────────────────────────────────────────
function SectionHeader({ icon, title, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
      <span style={{ ...styles.secIcon, background: tagBg[color], color: tagColor[color] }}>{icon}</span>
      <span style={{ fontSize: 15, fontWeight: 700, color: "var(--navy)" }}>{title}</span>
    </div>
  );
}
function TextField({ label, name, value, onChange, placeholder, disabled }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={styles.label}>{label}</label>
      {disabled
        ? <div style={styles.readOnly}>{value || "—"}</div>
        : <input name={name} value={value || ""} onChange={onChange} placeholder={placeholder} style={styles.input} />}
    </div>
  );
}
function SelectField({ label, name, value, onChange, options, disabled, required }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={styles.label}>{label} {required && <span style={{ color: "var(--red)" }}>*</span>}</label>
      {disabled
        ? <div style={{ ...styles.readOnly, fontWeight: 700, fontSize: 16 }}>{value}</div>
        : <select name={name} value={value || ""} onChange={onChange} style={styles.input}>{options.map(o => <option key={o}>{o}</option>)}</select>}
    </div>
  );
}

// ── Icons ───────────────────────────────────────────────────────
function HeartIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>; }
function AlertTriIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4m0 4h.01"/></svg>; }
function PillIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>; }
function ScissorsIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><line x1="20" y1="4" x2="8.12" y2="15.88"/><line x1="14.47" y1="14.48" x2="20" y2="20"/><line x1="8.12" y1="8.12" x2="12" y2="12"/></svg>; }
function ShieldIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function DocIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 7h-3a2 2 0 0 1-2-2V2"/><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"/><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"/></svg>; }
function PenIcon() { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>; }
function SaveIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/></svg>; }

const TAG_SECTIONS = [
  { key: "allergies",          label: "Allergies",            icon: <AlertTriIcon />, color: "amber", hint: "e.g. Penicillin — press Enter or click Add" },
  { key: "chronicDiseases",    label: "Chronic Diseases",     icon: <HeartIcon />,   color: "red",   hint: "e.g. Diabetes Type 2" },
  { key: "currentMedications", label: "Current Medications",  icon: <PillIcon />,    color: "green", hint: "e.g. Metformin 500mg" },
  { key: "pastSurgeries",      label: "Past Surgeries",       icon: <ScissorsIcon />,color: "blue",  hint: "e.g. Appendectomy (2018)" },
  { key: "vaccinations",       label: "Vaccinations",         icon: <ShieldIcon />,  color: "cyan",  hint: "e.g. COVID-19 Booster" },
];
const tagBg     = { red: "var(--red-pale)", amber: "var(--amber-pale)", green: "var(--green-pale)", blue: "var(--blue-pale)", cyan: "#ecfeff" };
const tagColor  = { red: "var(--red)", amber: "var(--amber)", green: "var(--green)", blue: "var(--blue)", cyan: "var(--cyan)" };
const tagBorder = { red: "rgba(239,68,68,.25)", amber: "rgba(245,158,11,.25)", green: "rgba(16,185,129,.25)", blue: "rgba(29,78,216,.2)", cyan: "rgba(6,182,212,.25)" };

const styles = {
  editBtn: { display: "flex", alignItems: "center", gap: 7, padding: "9px 18px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "var(--white)", border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, fontFamily: "var(--font-body)", boxShadow: "var(--shadow-blue)" },
  grid3: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 18 },
  grid2: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 18 },
  label: { fontSize: 12.5, fontWeight: 600, color: "var(--slate-500)", textTransform: "uppercase", letterSpacing: ".05em" },
  readOnly: { fontSize: 14, color: "var(--navy)", fontWeight: 500, padding: "10px 0", borderBottom: "1.5px solid var(--slate-100)", minHeight: 40 },
  input: { padding: "10px 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", outline: "none", width: "100%", background: "var(--white)" },
  tagCloud: { display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 12, minHeight: 32 },
  tag: { display: "inline-flex", alignItems: "center", gap: 6, padding: "5px 12px", borderRadius: 99, fontSize: 13, fontWeight: 600, border: "1px solid" },
  tagX: { background: "none", border: "none", cursor: "pointer", fontSize: 16, lineHeight: 1, color: "inherit", opacity: .7, padding: "0 0 0 2px" },
  emptyTag: { fontSize: 13, color: "var(--slate-400)", fontStyle: "italic", padding: "4px 0" },
  tagInputRow: { display: "flex", gap: 8 },
  tagInput: { flex: 1, padding: "9px 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 13.5, fontFamily: "var(--font-body)", outline: "none" },
  addBtn: { padding: "9px 18px", borderRadius: "var(--r-sm)", background: "var(--navy)", color: "var(--white)", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)", whiteSpace: "nowrap" },
  secIcon: { width: 32, height: 32, borderRadius: "var(--r-sm)", display: "flex", alignItems: "center", justifyContent: "center" },
  actions: { display: "flex", gap: 12, justifyContent: "flex-end" },
  cancelBtn: { padding: "11px 24px", borderRadius: "var(--r-sm)", background: "var(--slate-100)", color: "var(--slate-600)", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "var(--font-body)" },
  saveBtn: { display: "flex", alignItems: "center", gap: 8, padding: "11px 28px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "var(--white)", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700, fontFamily: "var(--font-body)", boxShadow: "var(--shadow-blue)" },
  lastUpdated: { textAlign: "right", fontSize: 12, color: "var(--slate-400)", marginTop: 8 },
};
