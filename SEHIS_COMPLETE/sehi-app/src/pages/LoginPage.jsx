/**
 * LoginPage.jsx
 * Handles login with full email-verification awareness.
 * If the backend returns 403 "Please verify your email", shows
 * a targeted banner with a one-click resend option.
 */
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { authAPI } from "../services/api";
import { Alert } from "../components/UI";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate  = useNavigate();

  const [form,    setForm]    = useState({ email: "", password: "" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  // Email-verification-specific state
  const [needsVerify,   setNeedsVerify]   = useState(false);
  const [resendStatus,  setResendStatus]  = useState("idle"); // idle|sending|sent|error
  const [resendMsg,     setResendMsg]     = useState("");
  const [cooldown,      setCooldown]      = useState(0);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    // Clear verification banner when user edits email
    if (e.target.name === "email") setNeedsVerify(false);
  };

  // ── Cooldown timer ─────────────────────────────────────────────
  React.useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  // ── Submit ─────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setNeedsVerify(false);
    setResendMsg("");
    setLoading(true);

    try {
      const result = await login(form.email, form.password);

      if (result.success) {
        navigate("/dashboard");
        return;
      }

      // Check if error is about email verification
      const msg = result.error || "";
      if (
        msg.toLowerCase().includes("verify your email") ||
        msg.toLowerCase().includes("verification")
      ) {
        setNeedsVerify(true); // Show the verification banner instead of generic error
      } else {
        setError(msg || "Login failed. Please try again.");
      }
    } catch (err) {
      setError(err?.message || "Unexpected error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Resend verification ────────────────────────────────────────
  const handleResend = async () => {
    if (!form.email || cooldown > 0) return;
    setResendStatus("sending");
    setResendMsg("");
    try {
      const res = await authAPI.resendVerification(form.email);
      setResendStatus("sent");
      setResendMsg(res.message || "Verification email sent!");
      setCooldown(60);
    } catch (err) {
      setResendStatus("error");
      setResendMsg(err.message || "Failed to resend. Try again.");
    }
  };

  const fillRole = (email, password) => {
    setForm({ email, password });
    setError("");
    setNeedsVerify(false);
    setResendMsg("");
  };

  return (
    <div style={S.page}>

      {/* ── Left branding ── */}
      <div style={S.left}>
        <div style={S.leftInner}>
          <div style={S.brandIcon}><HeartIcon /></div>
          <h1 style={S.heroTitle}>Emergency Ready,<br />Always.</h1>
          <p style={S.heroSub}>
            Your Smart Health Identity ensures doctors have your critical
            medical information the moment they need it — even when you
            can't speak.
          </p>
          <div style={S.features}>
            {[
              "Instant doctor access in emergencies",
              "Encrypted & secure health data",
              "Blood group, allergies, medications",
              "Works via fingerprint or ID scan",
            ].map((f, i) => (
              <div key={i} style={S.feat}>
                <span style={S.dot} />
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Right form ── */}
      <div style={S.right}>
        <div style={S.formBox}>

          {/* Header */}
          <div style={S.formHead}>
            <div style={S.formIcon}><HeartIcon size={22} /></div>
            <div>
              <h2 style={S.formTitle}>Welcome back</h2>
              <p style={S.formSub}>Sign in to your health identity</p>
            </div>
          </div>

          {/* Demo role buttons */}
          <div style={S.demoBox}>
            <div style={S.demoLabel}>🎭 Demo — click any role to auto-fill</div>
            <div style={S.roleGrid}>
              {[
                { label: "Patient",   email: "arjun.sharma@email.com", pass: "password123" },
                { label: "Doctor",    email: "doctor@sehis.com",       pass: "doctor123"   },
                { label: "Admin",     email: "admin@sehis.com",        pass: "admin123"    },
                { label: "Responder", email: "responder@sehis.com",    pass: "resp123"     },
                { label: "Hospital",  email: "hospital@sehis.com",     pass: "hosp123"     },
              ].map(r => (
                <button
                  key={r.label}
                  type="button"
                  onClick={() => fillRole(r.email, r.pass)}
                  style={S.roleBtn}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {/* Email not verified banner */}
          {needsVerify && (
            <div style={S.verifyBanner}>
              <div style={S.verifyBannerTop}>
                <EnvelopeIcon />
                <div>
                  <div style={S.verifyBannerTitle}>Email Not Verified</div>
                  <div style={S.verifyBannerBody}>
                    Please verify your email before logging in.
                    Check your inbox or click below to get a new link.
                  </div>
                </div>
              </div>
              <div style={S.verifyBannerActions}>
                <button
                  type="button"
                  onClick={handleResend}
                  disabled={resendStatus === "sending" || cooldown > 0}
                  style={{
                    ...S.resendBtn,
                    opacity: (resendStatus === "sending" || cooldown > 0) ? 0.6 : 1,
                    cursor:  (resendStatus === "sending" || cooldown > 0) ? "not-allowed" : "pointer",
                  }}
                >
                  {resendStatus === "sending"
                    ? "Sending…"
                    : cooldown > 0
                    ? `Resend in ${cooldown}s`
                    : "📧 Resend Verification Email"}
                </button>
                <Link to="/check-email" state={{ email: form.email }} style={S.checkEmailLink}>
                  Check email guide →
                </Link>
              </div>
              {resendMsg && (
                <div style={{
                  marginTop: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: resendStatus === "sent" ? "var(--green)" : "var(--red)",
                }}>
                  {resendStatus === "sent" ? "✅" : "❌"} {resendMsg}
                </div>
              )}
            </div>
          )}

          {/* Generic error */}
          {error && <Alert message={error} type="error" />}

          {/* Form */}
          <form onSubmit={handleSubmit} style={S.form}>
            <Field
              label="Email Address"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@email.com"
              icon={<MailIcon />}
              required
            />
            <Field
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              icon={<LockIcon />}
              required
            />
            <button type="submit" style={S.submitBtn} disabled={loading}>
              {loading ? "Signing in…" : "Sign In →"}
            </button>
          </form>

          <p style={S.switchText}>
            Don't have an account?{" "}
            <Link to="/register" style={S.switchLink}>Create one</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Reusable input field ─────────────────────────────────────── */
function Field({ label, name, type, value, onChange, placeholder, icon, required }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <label style={S.label}>{label}</label>
      <div style={S.inputWrap}>
        <span style={{ color: "var(--slate-400)", display: "flex" }}>{icon}</span>
        <input
          type={type} name={name} value={value}
          onChange={onChange} placeholder={placeholder}
          required={required} style={S.input}
        />
      </div>
    </div>
  );
}

/* ── Icons ────────────────────────────────────────────────────── */
function HeartIcon({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>
      <path d="M3.22 12H9.5l1.5-1.5 2 4.5 2-7 1.5 4 1.5-3h5.27"/>
    </svg>
  );
}
function MailIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
}
function LockIcon() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>;
}
function EnvelopeIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>;
}

/* ── Styles ───────────────────────────────────────────────────── */
const S = {
  page:      { display: "flex", minHeight: "100vh" },
  left:      { flex: 1, background: "linear-gradient(150deg,var(--navy) 0%,#0c2461 60%,#1a1a6e 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: "60px 48px" },
  leftInner: { maxWidth: 440 },
  brandIcon: { width: 64, height: 64, borderRadius: "var(--r-lg)", background: "rgba(59,130,246,.18)", border: "1px solid rgba(59,130,246,.3)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--blue-light)", marginBottom: 32 },
  heroTitle: { fontSize: 38, fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: 16 },
  heroSub:   { fontSize: 15, color: "#94a3b8", lineHeight: 1.7, marginBottom: 32 },
  features:  { display: "flex", flexDirection: "column", gap: 12 },
  feat:      { display: "flex", alignItems: "center", gap: 12, color: "#cbd5e1", fontSize: 14 },
  dot:       { width: 8, height: 8, borderRadius: "50%", background: "var(--cyan)", flexShrink: 0 },
  right:     { width: "min(100%, 520px)", display: "flex", alignItems: "center", justifyContent: "center", padding: "40px 32px", background: "var(--off-white)" },
  formBox:   { width: "100%", maxWidth: 440, display: "flex", flexDirection: "column", gap: 18 },
  formHead:  { display: "flex", alignItems: "center", gap: 14 },
  formIcon:  { width: 48, height: 48, borderRadius: "var(--r-md)", background: "var(--blue)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" },
  formTitle: { fontSize: 22, fontWeight: 700, color: "var(--navy)" },
  formSub:   { fontSize: 13, color: "var(--slate-500)", marginTop: 2 },
  demoBox:   { padding: "12px 14px", background: "var(--blue-pale)", borderRadius: "var(--r-sm)", border: "1px solid rgba(29,78,216,.15)" },
  demoLabel: { fontSize: 11, fontWeight: 700, color: "var(--blue)", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 8 },
  roleGrid:  { display: "flex", flexWrap: "wrap", gap: 6 },
  roleBtn:   { padding: "5px 12px", borderRadius: 8, background: "var(--blue)", color: "#fff", border: "none", cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "var(--font-body)" },
  // Verification banner
  verifyBanner: { background: "#fffbeb", border: "1.5px solid #f59e0b", borderRadius: "var(--r-md)", padding: "14px 16px", display: "flex", flexDirection: "column", gap: 12 },
  verifyBannerTop: { display: "flex", gap: 12, alignItems: "flex-start", color: "#b45309" },
  verifyBannerTitle: { fontSize: 14, fontWeight: 700, color: "#92400e", marginBottom: 3 },
  verifyBannerBody:  { fontSize: 13, color: "#78350f", lineHeight: 1.6 },
  verifyBannerActions: { display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" },
  resendBtn: { padding: "8px 14px", borderRadius: "var(--r-sm)", background: "#92400e", color: "#fff", border: "none", fontSize: 12.5, fontWeight: 700, fontFamily: "var(--font-body)", transition: "opacity .15s" },
  checkEmailLink: { fontSize: 12.5, color: "var(--blue)", textDecoration: "none", fontWeight: 600 },
  // Form
  form:      { display: "flex", flexDirection: "column", gap: 16 },
  label:     { fontSize: 13, fontWeight: 600, color: "var(--slate-600)" },
  inputWrap: { display: "flex", alignItems: "center", gap: 10, padding: "0 14px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", background: "var(--white)", color: "var(--slate-400)" },
  input:     { flex: 1, padding: "11px 0", border: "none", outline: "none", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", background: "transparent" },
  submitBtn: { padding: "13px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "#fff", border: "none", cursor: "pointer", fontSize: 15, fontWeight: 700, fontFamily: "var(--font-body)", boxShadow: "var(--shadow-blue)", transition: "opacity .15s" },
  switchText:{ textAlign: "center", fontSize: 14, color: "var(--slate-500)" },
  switchLink:{ color: "var(--blue)", fontWeight: 700, textDecoration: "none" },
};
