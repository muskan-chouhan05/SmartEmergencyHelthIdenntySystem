import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Alert } from "../components/UI";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", confirm: "",
    phone: "", dob: "", gender: "", address: "",
    emergencyContact: "", emergencyPhone: "",
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const nextStep = (e) => {
    e.preventDefault();
    if (step === 1) {
      if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
      if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await register(form);
      if (result.success) {
        if (result.verified) {
          // Rare case — logged in directly (e.g. dev mode)
          navigate("/dashboard");
        } else {
          // Normal case — must verify email first
          navigate("/check-email", { state: { email: form.email } });
        }
      } else {
        setError(result.error || "Registration failed. Please try again.");
      }
    } catch (err) {
      setError(err?.message || "Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Left Panel */}
      <div style={styles.leftPanel}>
        <div style={styles.leftInner}>
          <div style={styles.brandMark}><ShieldIcon /></div>
          <h1 style={styles.heroTitle}>Create Your<br />Health Identity</h1>
          <p style={styles.heroSub}>
            Register once. Your secure health ID is available to authorised doctors
            24/7 in any emergency — across any hospital.
          </p>
          <div style={styles.steps}>
            {["Personal Info", "Contact & Emergency"].map((s, i) => (
              <div key={i} style={styles.stepItem}>
                <div style={{ ...styles.stepCircle, background: step > i ? "var(--cyan)" : step === i + 1 ? "var(--blue-light)" : "rgba(255,255,255,.15)" }}>
                  {step > i ? <CheckIcon /> : i + 1}
                </div>
                <span style={{ color: step === i + 1 ? "var(--white)" : "#94a3b8", fontSize: 14 }}>{s}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div style={styles.rightPanel}>
        <div style={styles.formBox}>
          <div style={styles.formHeader}>
            <div style={styles.formIcon}><ShieldIcon /></div>
            <div>
              <h2 style={styles.formTitle}>{step === 1 ? "Personal Details" : "Contact Information"}</h2>
              <p style={styles.formSub}>Step {step} of 2</p>
            </div>
          </div>

          {/* Progress bar */}
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressBar, width: step === 1 ? "50%" : "100%" }} />
          </div>

          {error && <Alert message={error} type="error" />}

          {step === 1 ? (
            <form onSubmit={nextStep} style={styles.form}>
              <Field label="Full Name" name="name" value={form.name} onChange={handleChange} placeholder="Arjun Sharma" required icon={<UserIcon />} />
              <Field label="Email Address" name="email" type="email" value={form.email} onChange={handleChange} placeholder="you@email.com" required icon={<MailIcon />} />
              <div style={styles.row}>
                <Field label="Password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="Min 6 chars" required icon={<LockIcon />} />
                <Field label="Confirm Password" name="confirm" type="password" value={form.confirm} onChange={handleChange} placeholder="Re-enter" required icon={<LockIcon />} />
              </div>
              <div style={styles.row}>
                <Field label="Date of Birth" name="dob" type="date" value={form.dob} onChange={handleChange} required icon={<CalIcon />} />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                  <label style={styles.label}>Gender <span style={{ color: "var(--red)" }}>*</span></label>
                  <select name="gender" value={form.gender} onChange={handleChange} style={styles.select} required>
                    <option value="">Select…</option>
                    {["Male","Female","Other","Prefer not to say"].map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
              <button type="submit" style={styles.btn}>Continue <ArrowIcon /></button>
            </form>
          ) : (
            <form onSubmit={handleSubmit} style={styles.form}>
              <Field label="Phone Number" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" required icon={<PhoneIcon />} />
              <Field label="Home Address" name="address" value={form.address} onChange={handleChange} placeholder="Street, City, State PIN" required icon={<MapIcon />} />
              <hr style={{ border: "none", borderTop: "1px solid var(--slate-200)" }} />
              <p style={{ fontSize: 13, color: "var(--slate-500)", fontWeight: 600 }}>🚨 Emergency Contact</p>
              <div style={styles.row}>
                <Field label="Contact Name" name="emergencyContact" value={form.emergencyContact} onChange={handleChange} placeholder="Family member name" required icon={<UserIcon />} />
                <Field label="Contact Phone" name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} placeholder="+91 XXXXX XXXXX" required icon={<PhoneIcon />} />
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <button type="button" style={styles.backBtn} onClick={() => setStep(1)}>← Back</button>
                <button type="submit" style={{ ...styles.btn, flex: 1 }} disabled={loading}>
                  {loading ? "Creating account…" : "Create Health ID 🎉"}
                </button>
              </div>
            </form>
          )}

          <p style={styles.switchText}>
            Already have an account? <Link to="/login" style={styles.switchLink}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, name, type = "text", value, onChange, placeholder, required, icon }) {
  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={styles.label}>{label} {required && <span style={{ color: "var(--red)" }}>*</span>}</label>
      <div style={styles.inputWrap}>
        <span style={{ color: "var(--slate-400)", display: "flex" }}>{icon}</span>
        <input type={type} name={name} value={value} onChange={onChange} placeholder={placeholder} required={required} style={styles.input} />
      </div>
    </div>
  );
}

function ShieldIcon() { return <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>; }
function UserIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>; }
function MailIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>; }
function LockIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function CalIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>; }
function PhoneIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.61 5 2 2 0 0 1 3.6 2.85h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 5.55 5.55l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>; }
function MapIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>; }
function ArrowIcon() { return <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m9 18 6-6-6-6"/></svg>; }
function CheckIcon() { return <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="m20 6-11 11-5-5"/></svg>; }

const styles = {
  page: { display: "flex", minHeight: "100vh" },
  leftPanel: { flex: 1, background: "linear-gradient(150deg, #0f172a 0%, #1e3a5f 60%, #0f2a4a 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 48px" },
  leftInner: { maxWidth: 420 },
  brandMark: { width: 60, height: 60, borderRadius: "var(--r-lg)", background: "rgba(6,182,212,.15)", border: "1px solid rgba(6,182,212,.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--cyan)", marginBottom: 28 },
  heroTitle: { fontSize: 36, fontWeight: 800, color: "var(--white)", lineHeight: 1.25, marginBottom: 16 },
  heroSub: { fontSize: 15, color: "#94a3b8", lineHeight: 1.7, marginBottom: 36 },
  steps: { display: "flex", flexDirection: "column", gap: 16 },
  stepItem: { display: "flex", alignItems: "center", gap: 14 },
  stepCircle: { width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "var(--white)", flexShrink: 0, transition: "background .3s" },
  rightPanel: { width: "min(100%, 560px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 32px", background: "var(--off-white)" },
  formBox: { width: "100%", maxWidth: 460, display: "flex", flexDirection: "column", gap: 20 },
  formHeader: { display: "flex", alignItems: "center", gap: 14 },
  formIcon: { width: 46, height: 46, borderRadius: "var(--r-md)", background: "var(--blue)", color: "var(--white)", display: "flex", alignItems: "center", justifyContent: "center" },
  formTitle: { fontSize: 21, fontWeight: 700, color: "var(--navy)" },
  formSub: { fontSize: 13, color: "var(--slate-500)", marginTop: 2 },
  progressTrack: { height: 5, background: "var(--slate-200)", borderRadius: 99 },
  progressBar: { height: "100%", background: "linear-gradient(90deg, var(--blue), var(--cyan))", borderRadius: 99, transition: "width .4s var(--ease)" },
  form: { display: "flex", flexDirection: "column", gap: 16 },
  row: { display: "flex", gap: 14 },
  label: { fontSize: 13, fontWeight: 600, color: "var(--slate-600)" },
  inputWrap: { display: "flex", alignItems: "center", gap: 10, padding: "0 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", background: "var(--white)" },
  input: { flex: 1, padding: "10px 0", border: "none", outline: "none", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", background: "transparent" },
  select: { padding: "10px 12px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", background: "var(--white)", outline: "none" },
  btn: { display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "12px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "var(--white)", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 700, fontFamily: "var(--font-body)", boxShadow: "var(--shadow-blue)" },
  backBtn: { padding: "12px 20px", borderRadius: "var(--r-sm)", background: "var(--slate-100)", color: "var(--slate-600)", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "var(--font-body)" },
  switchText: { textAlign: "center", fontSize: 14, color: "var(--slate-500)" },
  switchLink: { color: "var(--blue)", fontWeight: 700, textDecoration: "none" },
};
