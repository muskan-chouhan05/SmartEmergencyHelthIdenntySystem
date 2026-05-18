/**
 * CheckEmailPage.jsx
 * Shown immediately after successful registration.
 * Tells the user to check their inbox and verify their email.
 * Includes a resend button with cooldown timer.
 */
import React, { useState, useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { authAPI } from "../services/api";

export default function CheckEmailPage() {
  const location = useLocation();
  // email passed via navigate state: navigate("/check-email", { state: { email } })
  const email = location.state?.email || "";

  const [resendStatus, setResendStatus] = useState("idle"); // idle | sending | sent | error
  const [resendMsg,    setResendMsg]    = useState("");
  const [cooldown,     setCooldown]     = useState(0); // seconds remaining

  // Countdown timer for resend cooldown
  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setResendStatus("sending");
    setResendMsg("");
    try {
      const res = await authAPI.resendVerification(email);
      setResendStatus("sent");
      setResendMsg(res.message || "Verification email sent!");
      setCooldown(60); // 60-second cooldown
    } catch (err) {
      setResendStatus("error");
      setResendMsg(err.message || "Failed to resend. Please try again.");
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>
        {/* Icon */}
        <div style={S.iconWrap}>
          <EnvelopeIcon />
        </div>

        <h1 style={S.title}>Check Your Email</h1>

        <p style={S.body}>
          We've sent a verification link to:
        </p>
        <div style={S.emailChip}>{email || "your email address"}</div>

        <p style={S.body}>
          Click the link in the email to verify your account and activate
          your SEHIS health identity.
        </p>

        {/* Steps */}
        <div style={S.steps}>
          {[
            { n: "1", text: "Open your email inbox" },
            { n: "2", text: "Find the email from SEHIS" },
            { n: "3", text: "Click \"Verify My Email\"" },
            { n: "4", text: "You'll be logged in automatically" },
          ].map(s => (
            <div key={s.n} style={S.stepRow}>
              <div style={S.stepNum}>{s.n}</div>
              <div style={S.stepText}>{s.text}</div>
            </div>
          ))}
        </div>

        {/* Spam warning */}
        <div style={S.infoBox}>
          <InfoIcon />
          <span>
            Can't find the email? Check your <strong>Spam</strong> or{" "}
            <strong>Junk</strong> folder.
          </span>
        </div>

        {/* Resend section */}
        <div style={S.resendWrap}>
          <span style={S.resendLabel}>Didn't receive it?</span>
          <button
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
              : "Resend Email"}
          </button>
        </div>

        {/* Status message */}
        {resendMsg && (
          <div style={{
            ...S.statusMsg,
            background: resendStatus === "sent"  ? "var(--green-pale)" : "var(--red-pale)",
            color:      resendStatus === "sent"  ? "var(--green)"      : "var(--red)",
            border:     `1px solid ${resendStatus === "sent" ? "rgba(16,185,129,.25)" : "rgba(239,68,68,.25)"}`,
          }}>
            {resendStatus === "sent" ? "✅" : "❌"} {resendMsg}
          </div>
        )}

        <Link to="/login" style={S.backLink}>← Back to Login</Link>
      </div>
    </div>
  );
}

/* ── Icons ─────────────────────────────────────────────────────── */
function EnvelopeIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <rect width="20" height="16" x="2" y="4" rx="2"/>
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
    </svg>
  );
}
function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="10"/>
      <path d="M12 16v-4m0-4h.01"/>
    </svg>
  );
}

/* ── Styles ────────────────────────────────────────────────────── */
const S = {
  page: {
    minHeight: "100vh",
    background: "var(--off-white)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "24px 16px",
  },
  card: {
    background: "var(--white)",
    borderRadius: "var(--r-xl)",
    boxShadow: "var(--shadow-lg)",
    border: "1px solid var(--slate-200)",
    padding: "44px 40px",
    maxWidth: 480,
    width: "100%",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    textAlign: "center",
    gap: 16,
  },
  iconWrap: {
    width: 80,
    height: 80,
    borderRadius: "50%",
    background: "var(--blue-pale)",
    border: "2px solid rgba(29,78,216,.2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--blue)",
    marginBottom: 4,
  },
  title: { fontSize: 24, fontWeight: 800, color: "var(--navy)", margin: 0 },
  body:  { fontSize: 14, color: "var(--slate-500)", lineHeight: 1.7, margin: 0 },
  emailChip: {
    background: "var(--blue-pale)",
    border: "1px solid rgba(29,78,216,.2)",
    borderRadius: 99,
    padding: "6px 18px",
    fontSize: 14,
    fontWeight: 700,
    color: "var(--blue)",
    fontFamily: "var(--font-mono)",
  },
  steps: {
    width: "100%",
    display: "flex",
    flexDirection: "column",
    gap: 10,
    textAlign: "left",
    background: "var(--slate-50)",
    borderRadius: "var(--r-md)",
    padding: "16px 20px",
    border: "1px solid var(--slate-200)",
  },
  stepRow: { display: "flex", alignItems: "center", gap: 12 },
  stepNum: {
    width: 26, height: 26, borderRadius: "50%",
    background: "var(--blue)", color: "#fff",
    fontSize: 12, fontWeight: 700,
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0,
  },
  stepText: { fontSize: 13.5, color: "var(--slate-600)" },
  infoBox: {
    width: "100%",
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "var(--amber-pale)",
    border: "1px solid rgba(245,158,11,.25)",
    borderRadius: "var(--r-sm)",
    padding: "10px 14px",
    fontSize: 13,
    color: "var(--amber)",
    textAlign: "left",
  },
  resendWrap: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    marginTop: 4,
  },
  resendLabel: { fontSize: 13.5, color: "var(--slate-500)" },
  resendBtn: {
    padding: "8px 18px",
    borderRadius: "var(--r-sm)",
    background: "var(--navy)",
    color: "#fff",
    border: "none",
    fontSize: 13,
    fontWeight: 600,
    fontFamily: "var(--font-body)",
    transition: "opacity .15s",
  },
  statusMsg: {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "var(--r-sm)",
    fontSize: 13,
    fontWeight: 500,
    textAlign: "left",
  },
  backLink: {
    fontSize: 13.5,
    color: "var(--blue)",
    textDecoration: "none",
    fontWeight: 600,
    marginTop: 4,
  },
};
