/**
 * VerifyEmailPage.jsx
 * Handles /verify-email/:token route.
 * On mount, calls the backend to verify the token.
 * On success: stores JWT, redirects to dashboard.
 * On failure: shows error + resend option.
 */
import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { authAPI } from "../services/api";
import { TokenStore } from "../services/api";
import { useAuth } from "../context/AuthContext";

const STATUS = { verifying: "verifying", success: "success", error: "error" };

export default function VerifyEmailPage() {
  const { token }    = useParams();
  const navigate     = useNavigate();
  const { login: ctxLogin } = useAuth(); // not used directly — we set token manually
  const [status,   setStatus]   = useState(STATUS.verifying);
  const [message,  setMessage]  = useState("");
  const [userName, setUserName] = useState("");

  // Resend state
  const [email,       setEmail]       = useState("");
  const [resendStatus, setResendStatus] = useState("idle");
  const [resendMsg,    setResendMsg]    = useState("");
  const [cooldown,     setCooldown]     = useState(0);
  const calledRef = useRef(false); // prevent double-call in React StrictMode

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;
    verifyToken();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const verifyToken = async () => {
    if (!token) {
      setStatus(STATUS.error);
      setMessage("No verification token found in the URL.");
      return;
    }
    try {
      const res = await authAPI.verifyEmail(token);
      // Backend returns user + JWT on success
      if (res.data?.token) {
        TokenStore.set(res.data.token);
        setUserName(res.data.user?.name || "");
      }
      setStatus(STATUS.success);
      setMessage(res.message || "Email verified successfully!");
      // Redirect to dashboard after 3 seconds
      setTimeout(() => navigate("/dashboard"), 3000);
    } catch (err) {
      setStatus(STATUS.error);
      setMessage(err.message || "Verification failed. The link may have expired.");
    }
  };

  const handleResend = async () => {
    if (!email || cooldown > 0) return;
    setResendStatus("sending");
    setResendMsg("");
    try {
      const res = await authAPI.resendVerification(email);
      setResendStatus("sent");
      setResendMsg(res.message || "New verification email sent!");
      setCooldown(60);
    } catch (err) {
      setResendStatus("error");
      setResendMsg(err.message || "Failed to resend. Try again.");
    }
  };

  return (
    <div style={S.page}>
      <div style={S.card}>

        {/* Verifying state */}
        {status === STATUS.verifying && (
          <>
            <div style={S.spinner}><SpinnerIcon /></div>
            <h2 style={S.title}>Verifying your email…</h2>
            <p style={S.body}>Please wait while we confirm your email address.</p>
          </>
        )}

        {/* Success state */}
        {status === STATUS.success && (
          <>
            <div style={{ ...S.iconWrap, background: "var(--green-pale)", border: "2px solid rgba(16,185,129,.25)", color: "var(--green)" }}>
              <CheckIcon />
            </div>
            <h2 style={{ ...S.title, color: "var(--green)" }}>
              Email Verified! ✅
            </h2>
            {userName && (
              <p style={S.body}>Welcome, <strong>{userName}</strong>!</p>
            )}
            <p style={S.body}>{message}</p>
            <div style={S.successBox}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--green)" }}>
                Redirecting to your dashboard in <strong>3 seconds</strong>…
              </p>
            </div>
            <Link to="/dashboard" style={S.primaryBtn}>
              Go to Dashboard →
            </Link>
          </>
        )}

        {/* Error state */}
        {status === STATUS.error && (
          <>
            <div style={{ ...S.iconWrap, background: "var(--red-pale)", border: "2px solid rgba(239,68,68,.25)", color: "var(--red)" }}>
              <XIcon />
            </div>
            <h2 style={{ ...S.title, color: "var(--red)" }}>
              Verification Failed
            </h2>
            <div style={S.errorBox}>
              <p style={{ margin: 0, fontSize: 13, color: "var(--red)" }}>
                {message}
              </p>
            </div>
            <p style={{ ...S.body, fontWeight: 600, marginTop: 8 }}>
              Enter your email to get a new verification link:
            </p>
            <div style={S.resendForm}>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
                style={S.input}
              />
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
                  : "Send New Link"}
              </button>
            </div>
            {resendMsg && (
              <div style={{
                ...S.statusMsg,
                background: resendStatus === "sent" ? "var(--green-pale)" : "var(--red-pale)",
                color:      resendStatus === "sent" ? "var(--green)"      : "var(--red)",
                border: `1px solid ${resendStatus === "sent" ? "rgba(16,185,129,.25)" : "rgba(239,68,68,.25)"}`,
              }}>
                {resendStatus === "sent" ? "✅" : "❌"} {resendMsg}
              </div>
            )}
            <Link to="/login" style={S.backLink}>← Back to Login</Link>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Icons ─────────────────────────────────────────────────────── */
function SpinnerIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2"
      style={{ animation: "spin 1s linear infinite" }}>
      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
    </svg>
  );
}
function CheckIcon() {
  return <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m20 6-11 11-5-5"/></svg>;
}
function XIcon() {
  return <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;
}

/* ── Styles ────────────────────────────────────────────────────── */
const S = {
  page: { minHeight: "100vh", background: "var(--off-white)", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px 16px" },
  card: { background: "var(--white)", borderRadius: "var(--r-xl)", boxShadow: "var(--shadow-lg)", border: "1px solid var(--slate-200)", padding: "44px 40px", maxWidth: 460, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 16 },
  iconWrap: { width: 80, height: 80, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4 },
  spinner:  { width: 80, height: 80, display: "flex", alignItems: "center", justifyContent: "center", color: "var(--blue)" },
  title: { fontSize: 23, fontWeight: 800, color: "var(--navy)", margin: 0 },
  body:  { fontSize: 14, color: "var(--slate-500)", lineHeight: 1.7, margin: 0 },
  successBox: { width: "100%", background: "var(--green-pale)", border: "1px solid rgba(16,185,129,.25)", borderRadius: "var(--r-sm)", padding: "12px 16px" },
  errorBox:   { width: "100%", background: "var(--red-pale)",   border: "1px solid rgba(239,68,68,.25)",  borderRadius: "var(--r-sm)", padding: "12px 16px" },
  primaryBtn: { display: "inline-block", padding: "12px 28px", borderRadius: "var(--r-sm)", background: "var(--blue)", color: "#fff", textDecoration: "none", fontSize: 14, fontWeight: 700 },
  resendForm: { width: "100%", display: "flex", gap: 8 },
  input:     { flex: 1, padding: "10px 13px", border: "1.5px solid var(--slate-200)", borderRadius: "var(--r-sm)", fontSize: 14, fontFamily: "var(--font-body)", color: "var(--navy)", outline: "none", background: "var(--white)" },
  resendBtn: { padding: "10px 16px", borderRadius: "var(--r-sm)", background: "var(--navy)", color: "#fff", border: "none", fontSize: 13, fontWeight: 600, fontFamily: "var(--font-body)", whiteSpace: "nowrap" },
  statusMsg: { width: "100%", padding: "10px 14px", borderRadius: "var(--r-sm)", fontSize: 13, fontWeight: 500, textAlign: "left" },
  backLink:  { fontSize: 13.5, color: "var(--blue)", textDecoration: "none", fontWeight: 600, marginTop: 4 },
};
