import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Card, PageWrapper, SectionTitle, Alert } from "../components/UI";

export default function ProfilePage() {
  // ── Single useAuth call — was duplicated before (crash bug) ──
  const { user, updateUser } = useAuth();

  const [editing,   setEditing]   = useState(false);
  const [saved,     setSaved]     = useState(false);
  const [saveError, setSaveError] = useState("");
  const [form,      setForm]      = useState({ ...user });

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSave = async (e) => {
    e.preventDefault();
    setSaveError("");
    try {
      const result = await updateUser({
        name:    form.name,
        phone:   form.phone,
        dob:     form.dob,
        gender:  form.gender,
        address: form.address,
      });
      if (result && result.success === false) {
        setSaveError(result.error || "Failed to save. Please try again.");
        return;
      }
      setSaved(true);
      setEditing(false);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setSaveError("Could not connect to server.");
    }
  };

  const initials = user?.name
    ?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <PageWrapper>
      <SectionTitle
        title="My Profile"
        subtitle="Manage your personal and contact information"
        accent="account"
      />

      {saved     && <div style={{ marginBottom: 16 }}><Alert message="✅ Profile updated successfully!" type="success" /></div>}
      {saveError && <div style={{ marginBottom: 16 }}><Alert message={`❌ ${saveError}`} type="error" /></div>}

      <div style={S.layout} className="profile-layout">
        {/* Left — Avatar card */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Card style={S.avatarCard}>
            <div style={S.avatar}>{initials}</div>
            <div style={S.userName}>{form.name}</div>
            <div style={S.userEmail}>{form.email}</div>
            <div style={S.idBadge}>{user?.health_id || user?.id}</div>
            <div style={S.joined}>
              Member since{" "}
              {user?.joined_date
                ? new Date(user.joined_date).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
                : "—"}
            </div>
          </Card>

          <Card style={{ padding: 20 }}>
            <div style={S.miniTitle}>Quick Info</div>
            {[
              { label: "Role",      value: user?.role    || "—" },
              { label: "Gender",    value: form.gender   || "—" },
              { label: "Phone",     value: form.phone    || "—" },
              { label: "Status",    value: user?.is_active ? "Active" : "Inactive" },
            ].map(r => (
              <div key={r.label} style={S.miniRow}>
                <span style={S.miniLabel}>{r.label}</span>
                <span style={S.miniVal}>{r.value}</span>
              </div>
            ))}
          </Card>
        </div>

        {/* Right — Edit form */}
        <div style={{ flex: 1 }}>
          <Card>
            <div style={S.cardHead}>
              <span style={{ fontSize: 16, fontWeight: 700, color: "var(--navy)" }}>
                Personal Information
              </span>
              {!editing && (
                <button style={S.editBtn} onClick={() => setEditing(true)}>
                  ✏️ Edit
                </button>
              )}
            </div>

            <form onSubmit={handleSave} style={S.form}>
              <div style={S.grid2}>
                <ReadOrEdit label="Full Name"       name="name"  value={form.name}  onChange={handle} editing={editing} />
                <ReadOrEdit label="Email"           name="email" value={form.email} onChange={handle} editing={false}   disabled />
                <ReadOrEdit label="Phone"           name="phone" value={form.phone} onChange={handle} editing={editing} />
                <ReadOrEdit label="Date of Birth"   name="dob"   value={form.dob}   onChange={handle} editing={editing} type="date" />
              </div>

              {editing ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={S.fieldLabel}>Gender</label>
                  <select name="gender" value={form.gender || ""} onChange={handle} style={S.select}>
                    <option value="">Select…</option>
                    {["Male","Female","Other","Prefer not to say"].map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              ) : (
                <ReadOrEdit label="Gender" name="gender" value={form.gender} onChange={handle} editing={false} />
              )}

              <ReadOrEdit label="Home Address" name="address" value={form.address} onChange={handle} editing={editing} />

              {editing && (
                <div style={S.actions}>
                  <button
                    type="button" style={S.cancelBtn}
                    onClick={() => { setEditing(false); setForm({ ...user }); setSaveError(""); }}
                  >
                    Cancel
                  </button>
                  <button type="submit" style={S.saveBtn}>💾 Save Changes</button>
                </div>
              )}
            </form>
          </Card>
        </div>
      </div>
    </PageWrapper>
  );
}

/* ── Field component — shows read-only or input ─────────────────── */
function ReadOrEdit({ label, name, type = "text", value, onChange, editing, disabled }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={S.fieldLabel}>{label}</label>
      {editing && !disabled ? (
        <input
          type={type} name={name} value={value || ""} onChange={onChange}
          style={S.input}
        />
      ) : (
        <div style={S.readOnly}>{value || "—"}</div>
      )}
    </div>
  );
}

const S = {
  layout:    { display: "grid", gridTemplateColumns: "260px 1fr", gap: 24, alignItems: "start" },
  avatarCard:{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 10, padding: "28px 20px" },
  avatar:    { width: 72, height: 72, borderRadius: "50%", background: "linear-gradient(135deg,var(--blue),var(--cyan))", color: "#fff", fontSize: 26, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  userName:  { fontSize: 17, fontWeight: 700, color: "var(--navy)" },
  userEmail: { fontSize: 13, color: "var(--slate-500)" },
  idBadge:   { fontSize: 11, fontFamily: "var(--font-mono)", background: "var(--blue-pale)", color: "var(--blue)", padding: "4px 10px", borderRadius: 99, border: "1px solid rgba(29,78,216,.15)", fontWeight: 600 },
  joined:    { fontSize: 12, color: "var(--slate-400)" },
  miniTitle: { fontSize: 11, fontWeight: 700, color: "var(--slate-400)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 10 },
  miniRow:   { display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: "1px solid var(--slate-100)" },
  miniLabel: { fontSize: 13, color: "var(--slate-500)" },
  miniVal:   { fontSize: 13, fontWeight: 700, color: "var(--navy)", textTransform: "capitalize" },
  cardHead:  { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 },
  editBtn:   { padding: "7px 14px", borderRadius: "var(--r-sm)", background: "var(--blue-pale)", color: "var(--blue)", border: "1px solid rgba(29,78,216,.15)", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)" },
  form:      { display: "flex", flexDirection: "column", gap: 16 },
  grid2:     { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  fieldLabel:{ fontSize: 12, fontWeight: 600, color: "var(--slate-500)", textTransform: "uppercase", letterSpacing: ".05em" },
  readOnly:  { fontSize: 14, color: "var(--navy)", fontWeight: 500, padding: "9px 0", borderBottom: "1.5px solid var(--slate-100)", minHeight: 38 },
  input:     { padding: "10px 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", outline: "none", width: "100%", background: "var(--white)" },
  select:    { padding: "10px 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", background: "var(--white)", outline: "none" },
  actions:   { display: "flex", gap: 12, justifyContent: "flex-end", paddingTop: 8 },
  cancelBtn: { padding: "10px 20px", borderRadius: "var(--r-sm)", background: "var(--slate-100)", color: "var(--slate-600)", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "var(--font-body)" },
  saveBtn:   { padding: "10px 22px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "#fff", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700, fontFamily: "var(--font-body)", boxShadow: "var(--shadow-blue)" },
};
