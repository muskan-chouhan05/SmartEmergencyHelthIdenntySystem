import React, { useState } from "react";
import NotificationPanel from "./NotificationPanel";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_LINKS = [
  { to: "/dashboard",        label: "Dashboard",        Icon: GridIcon },
  { to: "/profile",          label: "Profile",          Icon: UserIcon },
  { to: "/medical-data",     label: "Medical Data",     Icon: ClipIcon },
  { to: "/emergency-access", label: "Emergency",        Icon: ZapIcon  },
];

export default function Navbar() {
  const { user, logout, darkMode, toggleDark } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => { logout(); navigate("/login"); };

  const initials = user?.name
    ? user.name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  const active = (to) => location.pathname === to;

  return (
    <nav style={S.nav}>
      <div style={S.inner}>
        {/* Logo */}
        <Link to="/dashboard" style={S.logo}>
          <span style={S.logoIcon}><HeartPulseIcon /></span>
          <span style={S.logoTxt}>
            <span style={{ color: "var(--blue-light)" }}>SEHI</span>
            <span style={{ color: "rgba(255,255,255,.55)", fontWeight: 400 }}>S</span>
          </span>
        </Link>

        {/* Desktop nav links */}
        <div style={S.links} className="nav-links">
          {NAV_LINKS.map(({ to, label, Icon }) => (
            <Link key={to} to={to}
              style={{ ...S.link, ...(active(to) ? S.linkOn : {}) }}>
              <Icon size={14} />
              {label}
            </Link>
          ))}
        </div>

        {/* Right controls */}
        <div style={S.right}>
          {/* Notifications */}
          <NotificationPanel />

          {/* Dark mode toggle */}
          <button style={S.iconBtn} onClick={toggleDark} title={darkMode ? "Light mode" : "Dark mode"}>
            {darkMode ? <SunIcon /> : <MoonIcon />}
          </button>

          {/* Emergency alert button */}
          <Link to="/emergency-access" style={S.emergBtn}>
            <ZapIcon size={13} />
            <span>Emergency</span>
          </Link>

          {/* Avatar */}
          <div style={S.avatar} title={user?.name}>{initials}</div>

          {/* Logout */}
          <button style={S.logoutBtn} onClick={handleLogout}>
            <LogOutIcon size={14} />
            <span style={{ fontSize: 13 }}>Logout</span>
          </button>

          {/* Mobile burger - visible on small screens via inline style override */}
          <button
            style={S.burger}
            className="nav-burger"
            onClick={() => setOpen(!open)}
            aria-label="Toggle menu"
          >
            {open ? <XIcon size={20} /> : <MenuIcon size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div style={S.mobile}>
          {NAV_LINKS.map(({ to, label, Icon }) => (
            <Link key={to} to={to}
              style={{ ...S.mobileLink, ...(active(to) ? S.mobileLinkOn : {}) }}
              onClick={() => setOpen(false)}>
              <Icon size={16} />{label}
            </Link>
          ))}
          <div style={{ display: "flex", gap: 10, padding: "4px 0" }}>
            <button style={S.mobileDark} onClick={toggleDark}>
              {darkMode ? <SunIcon /> : <MoonIcon />}
              {darkMode ? "Light mode" : "Dark mode"}
            </button>
            <button style={S.mobileLogout} onClick={handleLogout}>
              <LogOutIcon size={15} /> Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ── Icons ─────────────────────────────────────────────────── */
function HeartPulseIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l1.5-1.5 2 4.5 2-7 1.5 4 1.5-3h5.27"/></svg>;
}
function GridIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/></svg>; }
function UserIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M20 21a8 8 0 1 0-16 0"/></svg>; }
function ClipIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/></svg>; }
function ZapIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>; }
function LogOutIcon({ size = 16 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>; }
function MenuIcon({ size = 20 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>; }
function XIcon({ size = 20 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>; }
function MoonIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>; }
function SunIcon() { return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>; }

/* ── Styles ─────────────────────────────────────────────────── */
const S = {
  nav: {
    background: "var(--navy)",
    borderBottom: "1px solid rgba(255,255,255,.07)",
    position: "sticky", top: 0, zIndex: 200,
    boxShadow: "0 2px 24px rgba(0,0,0,.35)",
  },
  inner: {
    maxWidth: 1280, margin: "0 auto", padding: "0 24px",
    height: 64, display: "flex", alignItems: "center", gap: 24,
  },
  logo: { display: "flex", alignItems: "center", gap: 9, textDecoration: "none", flexShrink: 0 },
  logoIcon: { color: "var(--blue-light)", display: "flex", alignItems: "center" },
  logoTxt: { fontWeight: 800, fontSize: 19, letterSpacing: ".05em" },
  links: { display: "flex", gap: 2, flex: 1 },
  link: {
    display: "flex", alignItems: "center", gap: 6,
    padding: "6px 12px", borderRadius: 8,
    color: "var(--slate-400)", textDecoration: "none",
    fontSize: 13.5, fontWeight: 500,
    transition: "all .16s ease",
  },
  linkOn: { background: "rgba(59,130,246,.15)", color: "var(--blue-light)" },
  right: { marginLeft: "auto", display: "flex", alignItems: "center", gap: 10 },
  iconBtn: {
    width: 34, height: 34, borderRadius: 8,
    background: "rgba(255,255,255,.07)", border: "1px solid rgba(255,255,255,.1)",
    color: "var(--slate-300)", cursor: "pointer",
    display: "flex", alignItems: "center", justifyContent: "center",
    transition: "all .16s ease",
  },
  emergBtn: {
    display: "flex", alignItems: "center", gap: 5,
    padding: "6px 13px", borderRadius: 8,
    background: "rgba(230,57,70,.18)", border: "1px solid rgba(230,57,70,.3)",
    color: "#fca5a5", textDecoration: "none",
    fontSize: 12.5, fontWeight: 700,
    transition: "all .16s ease",
  },
  avatar: {
    width: 34, height: 34, borderRadius: "50%",
    background: "linear-gradient(135deg,#1a56db,#06b6d4)",
    color: "#fff", fontSize: 12, fontWeight: 800,
    display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
  },
  logoutBtn: {
    display: "flex", alignItems: "center", gap: 5,
    padding: "6px 12px", borderRadius: 8,
    background: "rgba(239,68,68,.1)", color: "#fca5a5",
    border: "1px solid rgba(239,68,68,.18)",
    cursor: "pointer", transition: "all .16s ease",
  },
  burger: {
    display: "flex", background: "none", border: "none",
    color: "var(--slate-300)", cursor: "pointer", padding: 4,
  },
  burgerDesktop: {
    display: "none",
  },
  mobile: {
    background: "var(--navy-light)", borderTop: "1px solid rgba(255,255,255,.06)",
    padding: "10px 18px 14px", display: "flex", flexDirection: "column", gap: 4,
  },
  mobileLink: {
    display: "flex", alignItems: "center", gap: 10,
    padding: "10px 12px", borderRadius: 8,
    color: "var(--slate-300)", textDecoration: "none",
    fontSize: 14, fontWeight: 500,
  },
  mobileLinkOn: { background: "rgba(59,130,246,.12)", color: "var(--blue-light)" },
  mobileDark: {
    flex: 1, display: "flex", alignItems: "center", gap: 8,
    padding: "9px 12px", borderRadius: 8,
    background: "rgba(255,255,255,.06)", border: "none",
    color: "var(--slate-300)", cursor: "pointer", fontSize: 13, fontWeight: 500,
  },
  mobileLogout: {
    flex: 1, display: "flex", alignItems: "center", gap: 8,
    padding: "9px 12px", borderRadius: 8,
    color: "#fca5a5", background: "none", border: "none",
    cursor: "pointer", fontSize: 13, fontWeight: 500,
  },
};
