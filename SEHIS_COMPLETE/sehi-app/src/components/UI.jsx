import React from "react";

/* All colours use CSS variables so dark mode works automatically.
   --navy        flips to #f0f6ff in dark mode (light text)
   --white       flips to #1a2234 in dark mode (dark card bg)
   --slate-*     all remapped in dark mode for readable contrast  */

// ── Card ──────────────────────────────────────────────────────────
export function Card({ children, style = {}, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: "var(--white)",
      borderRadius: "var(--r-lg)",
      boxShadow: "var(--shadow-md)",
      border: "1px solid var(--slate-200)",
      padding: 24,
      transition: "background .2s, border-color .2s",
      ...style,
    }}>
      {children}
    </div>
  );
}

// ── Badge ─────────────────────────────────────────────────────────
const BADGE = {
  blue:  { bg: "var(--blue-pale)",  color: "var(--blue)",  border: "rgba(59,130,246,.25)"  },
  red:   { bg: "var(--red-pale)",   color: "var(--red)",   border: "rgba(239,68,68,.25)"   },
  green: { bg: "var(--green-pale)", color: "var(--green)", border: "rgba(16,185,129,.25)"  },
  amber: { bg: "var(--amber-pale)", color: "var(--amber)", border: "rgba(245,158,11,.25)"  },
  cyan:  { bg: "var(--cyan-pale)",  color: "var(--cyan)",  border: "rgba(6,182,212,.25)"   },
  gray:  { bg: "var(--slate-100)",  color: "var(--slate-600)", border: "var(--slate-200)"  },
};

export function Badge({ label, color = "blue", style = {} }) {
  const c = BADGE[color] || BADGE.blue;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center",
      padding: "3px 10px", borderRadius: 99,
      fontSize: 12, fontWeight: 600,
      background: c.bg, color: c.color,
      border: `1px solid ${c.border}`,
      ...style,
    }}>{label}</span>
  );
}

// ── Button ────────────────────────────────────────────────────────
export function Button({ children, onClick, variant = "primary", type = "button", disabled = false, style = {} }) {
  const variants = {
    primary: { background: "var(--blue)",      color: "#ffffff", boxShadow: "var(--shadow-blue)" },
    danger:  { background: "var(--red)",       color: "#ffffff" },
    outline: { background: "transparent",      color: "var(--blue)", border: "1.5px solid var(--blue)" },
    ghost:   { background: "var(--slate-100)", color: "var(--slate-700)" },
    success: { background: "var(--green)",     color: "#ffffff" },
  };
  return (
    <button type={type} disabled={disabled} onClick={onClick} style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      gap: 8, padding: "10px 22px", borderRadius: "var(--r-sm)",
      fontSize: 14, fontWeight: 600, fontFamily: "var(--font-body)",
      cursor: disabled ? "not-allowed" : "pointer",
      border: "none", transition: "all .18s ease", opacity: disabled ? .6 : 1,
      ...variants[variant], ...style,
    }}>{children}</button>
  );
}

// ── FormField ─────────────────────────────────────────────────────
export function FormField({ label, name, type = "text", value, onChange, placeholder, required, options, style = {} }) {
  const inp = {
    width: "100%", padding: "10px 14px",
    borderRadius: "var(--r-sm)", border: "1.5px solid var(--slate-200)",
    fontSize: 14, fontFamily: "var(--font-body)",
    color: "var(--navy)",           /* flips to light in dark mode */
    background: "var(--white)",     /* flips to dark card bg */
    outline: "none", transition: "border-color .15s ease",
  };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6, ...style }}>
      <label style={{ fontSize: 13, fontWeight: 600, color: "var(--slate-600)" }}>
        {label}{required && <span style={{ color: "var(--red)" }}> *</span>}
      </label>
      {type === "select" ? (
        <select name={name} value={value} onChange={onChange} style={inp} required={required}>
          <option value="">Select…</option>
          {options?.map(o => <option key={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea name={name} value={value} onChange={onChange}
          placeholder={placeholder} required={required} rows={3}
          style={{ ...inp, resize: "vertical" }}/>
      ) : (
        <input type={type} name={name} value={value} onChange={onChange}
          placeholder={placeholder} required={required} style={inp}/>
      )}
    </div>
  );
}

// ── Section Title ─────────────────────────────────────────────────
export function SectionTitle({ title, subtitle, accent }) {
  return (
    <div style={{ marginBottom: 24 }}>
      {accent && (
        <span style={{ fontSize: 11, fontWeight: 700, color: "var(--blue-light)",
          letterSpacing: ".1em", textTransform: "uppercase", display: "block", marginBottom: 6 }}>
          {accent}
        </span>
      )}
      <h2 style={{ fontSize: 22, fontWeight: 700, color: "var(--navy)", marginBottom: 4 }}>{title}</h2>
      {subtitle && <p style={{ fontSize: 14, color: "var(--slate-500)" }}>{subtitle}</p>}
    </div>
  );
}

// ── Alert ─────────────────────────────────────────────────────────
export function Alert({ message, type = "info" }) {
  const C = {
    info:    { bg: "var(--blue-pale)",  color: "var(--blue)",  border: "rgba(59,130,246,.25)"  },
    success: { bg: "var(--green-pale)", color: "var(--green)", border: "rgba(16,185,129,.25)"  },
    error:   { bg: "var(--red-pale)",   color: "var(--red)",   border: "rgba(239,68,68,.25)"   },
    warning: { bg: "var(--amber-pale)", color: "var(--amber)", border: "rgba(245,158,11,.25)"  },
  };
  const c = C[type] || C.info;
  return (
    <div style={{ padding: "12px 16px", borderRadius: "var(--r-sm)",
      background: c.bg, color: c.color,
      border: `1px solid ${c.border}`, fontSize: 14, fontWeight: 500 }}>
      {message}
    </div>
  );
}

// ── PageWrapper ───────────────────────────────────────────────────
export function PageWrapper({ children }) {
  return (
    <div style={{ minHeight: "calc(100vh - 64px)", background: "var(--off-white)", padding: "32px 24px" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>{children}</div>
    </div>
  );
}

// ── StatCard ──────────────────────────────────────────────────────
const STAT_C = {
  blue:  { bg: "var(--blue-pale)",  icon: "var(--blue)",  border: "rgba(59,130,246,.15)" },
  red:   { bg: "var(--red-pale)",   icon: "var(--red)",   border: "rgba(239,68,68,.15)"  },
  green: { bg: "var(--green-pale)", icon: "var(--green)", border: "rgba(16,185,129,.15)" },
  amber: { bg: "var(--amber-pale)", icon: "var(--amber)", border: "rgba(245,158,11,.15)" },
};

export function StatCard({ label, value, color = "blue", iconEl }) {
  const c = STAT_C[color] || STAT_C.blue;
  return (
    <Card style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 24px" }}>
      <div style={{ width: 48, height: 48, borderRadius: "var(--r-md)",
        background: c.bg, border: `1px solid ${c.border}`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color: c.icon, flexShrink: 0 }}>
        {iconEl}
      </div>
      <div>
        <div style={{ fontSize: 12, fontWeight: 600, color: "var(--slate-400)",
          textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</div>
        <div style={{ fontSize: 18, fontWeight: 700, color: "var(--navy)",
          fontFamily: "var(--font-mono)", marginTop: 2 }}>{value}</div>
      </div>
    </Card>
  );
}

// ── EmergencyContactCard ──────────────────────────────────────────
// Standalone card used on Dashboard — fully dark-mode safe
export function EmergencyContactCard({ user, medicalData }) {
  const contacts = [
    {
      initials: user?.emergencyContact?.charAt(0)?.toUpperCase() || "?",
      name:     user?.emergencyContact || "Not set",
      phone:    user?.emergencyPhone   || "—",
      role:     "Emergency Contact",
      avatarBg: "var(--blue)",
    },
    {
      initials: "Dr",
      name:     medicalData?.doctorName || "Not set",
      phone:    medicalData?.doctorPhone || "—",
      role:     "Primary Doctor",
      avatarBg: "var(--green)",
    },
  ];

  return (
    <Card>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--blue-pale)",
          color: "var(--blue)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <PhoneIcon />
        </div>
        <span style={{ fontWeight: 700, fontSize: 14, color: "var(--navy)" }}>
          Emergency Contacts
        </span>
      </div>

      {/* Contact rows */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {contacts.map((ct, i) => (
          <div key={i} style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 14px", borderRadius: "var(--r-md)",
            background: "var(--slate-50)",
            border: "1px solid var(--slate-200)",
          }}>
            {/* Avatar */}
            <div style={{
              width: 38, height: 38, borderRadius: "50%",
              background: ct.avatarBg, color: "#ffffff",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 13, fontWeight: 800, flexShrink: 0,
            }}>
              {ct.initials}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: "var(--slate-400)",
                textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 2 }}>
                {ct.role}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--navy)",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {ct.name}
              </div>
              <div style={{ fontSize: 12, color: "var(--slate-500)",
                fontFamily: "var(--font-mono)", marginTop: 1 }}>
                {ct.phone}
              </div>
            </div>

            {/* Call button */}
            {ct.phone !== "—" && (
              <a href={`tel:${ct.phone}`} style={{
                display: "flex", alignItems: "center", gap: 5,
                padding: "6px 12px", borderRadius: 8,
                background: ct.avatarBg, color: "#ffffff",
                textDecoration: "none", fontSize: 12, fontWeight: 700, flexShrink: 0,
              }}>
                <PhoneIcon size={12} /> Call
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Security note */}
      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6,
        fontSize: 11, color: "var(--slate-400)", paddingTop: 10,
        borderTop: "1px solid var(--slate-200)" }}>
        <LockIcon /> Contact info is encrypted and only visible after authentication
      </div>
    </Card>
  );
}

// ── QR Display Card ───────────────────────────────────────────────
// Wraps the QRCode canvas in a styled, dark-mode-safe container
export function QRCard({ qrValue, size = 160, label = "Scan in Emergency" }) {
  // Lazy import to avoid circular deps — import QRCode where you use QRCard
  return null; // used as layout shell; actual QR rendered by caller
}

// ── Tiny icons (inline, no external dep) ─────────────────────────
function PhoneIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.6 19.79 19.79 0 0 1 1.61 5a2 2 0 0 1 2-1.95h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10.4a16 16 0 0 0 5.55 5.55l.98-.98a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  );
}
function LockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  );
}
