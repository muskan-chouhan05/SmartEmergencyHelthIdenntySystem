import React, { useState, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import { PageWrapper } from "../components/UI";
import QRCode from "../components/QRCode";

/* ── PDF / Print helper ─────────────────────────────────────── */
function printCard(user, med) {
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
<title>Emergency Health Card — ${user?.name}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:'Segoe UI',Arial,sans-serif;background:#fff;color:#0a1628;padding:20px}
  .card{max-width:700px;margin:0 auto;border:2px solid #e63946;border-radius:16px;overflow:hidden}
  .hdr{background:linear-gradient(135deg,#0a1628,#1e3a5f);color:#fff;padding:20px 24px;display:flex;align-items:center;justify-content:space-between}
  .hdr-title{font-size:13px;font-weight:800;letter-spacing:.08em}
  .hdr-id{font-size:11px;color:#94a3b8;margin-top:2px;font-family:monospace}
  .active{font-size:11px;color:#4ade80;font-weight:700}
  .patient{display:flex;align-items:center;gap:16px;padding:18px 24px;border-bottom:1px solid #f1f5f9}
  .avatar{width:54px;height:54px;border-radius:50%;background:linear-gradient(135deg,#1a56db,#06b6d4);color:#fff;font-size:20px;font-weight:800;display:flex;align-items:center;justify-content:center;flex-shrink:0}
  .pname{font-size:20px;font-weight:800}
  .pmeta{font-size:12px;color:#64748b;margin-top:3px}
  .grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;padding:18px 24px;border-bottom:1px solid #f1f5f9}
  .crit{border-radius:10px;padding:13px 14px}
  .crit-lbl{font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
  .crit-val{font-size:22px;font-weight:900;font-family:monospace}
  .grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:16px 24px;border-bottom:1px solid #f1f5f9}
  .section{border-radius:10px;padding:13px 14px}
  .sec-title{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.08em;margin-bottom:8px}
  .item{font-size:12.5px;font-weight:500;line-height:1.8}
  .contacts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;padding:16px 24px;border-bottom:1px solid #f1f5f9}
  .ct{border-radius:10px;padding:12px 14px}
  .ct-label{font-size:10px;font-weight:800;text-transform:uppercase;margin-bottom:6px}
  .ct-name{font-size:13px;font-weight:700}
  .ct-phone{font-size:12px;font-weight:600;font-family:monospace;margin-top:2px}
  .footer{display:flex;justify-content:space-between;padding:12px 24px;background:#f8fafc;font-size:11px;color:#94a3b8}
  @media print{body{padding:0}}
</style></head><body>
<div class="card">
  <div class="hdr">
    <div>
      <div class="hdr-title">♥ SMART EMERGENCY HEALTH ID</div>
      <div class="hdr-id">${user?.health_id || user?.id}</div>
    </div>
    <div class="active">● ACTIVE</div>
  </div>
  <div class="patient">
    <div class="avatar">${(user?.name||"?").split(" ").map(n=>n[0]).join("").toUpperCase().slice(0,2)}</div>
    <div>
      <div class="pname">${user?.name}</div>
      <div class="pmeta">Age: ${calcAge(user?.dob)} yrs &nbsp;|&nbsp; ${user?.gender} &nbsp;|&nbsp; DOB: ${user?.dob}</div>
    </div>
  </div>
  <div class="grid4">
    <div class="crit" style="background:#fef2f2">
      <div class="crit-lbl" style="color:#dc2626">Blood Group</div>
      <div class="crit-val" style="color:#dc2626">${med?.bloodGroup}</div>
    </div>
    <div class="crit" style="background:#f0fdf4">
      <div class="crit-lbl" style="color:#16a34a">Organ Donor</div>
      <div class="crit-val" style="color:#16a34a;font-size:16px">${med?.organDonor?"YES ♥":"NO"}</div>
    </div>
    <div class="crit" style="background:#eff6ff">
      <div class="crit-lbl" style="color:#1d4ed8">Height</div>
      <div class="crit-val" style="color:#1d4ed8">${med?.height} cm</div>
    </div>
    <div class="crit" style="background:#eff6ff">
      <div class="crit-lbl" style="color:#1d4ed8">Weight</div>
      <div class="crit-val" style="color:#1d4ed8">${med?.weight} kg</div>
    </div>
  </div>
  <div class="grid2">
    <div class="section" style="background:#fef3c7;border:1.5px solid #f59e0b">
      <div class="sec-title" style="color:#92400e">⚠ Allergies</div>
      ${(med?.allergies||[]).map(a=>`<div class="item" style="color:#92400e">• ${a}</div>`).join("")||'<div class="item">None</div>'}
    </div>
    <div class="section" style="background:#fee2e2;border:1.5px solid #ef4444">
      <div class="sec-title" style="color:#991b1b">🩺 Chronic Conditions</div>
      ${(med?.chronicDiseases||[]).map(d=>`<div class="item" style="color:#991b1b">• ${d}</div>`).join("")||'<div class="item">None</div>'}
    </div>
    <div class="section" style="background:#dcfce7;border:1.5px solid #10b981">
      <div class="sec-title" style="color:#064e3b">💊 Current Medications</div>
      ${(med?.currentMedications||[]).map(m=>`<div class="item" style="color:#064e3b">• ${m}</div>`).join("")||'<div class="item">None</div>'}
    </div>
    <div class="section" style="background:#eff6ff;border:1.5px solid #3b82f6">
      <div class="sec-title" style="color:#1e3a8a">🏥 Past Surgeries</div>
      ${(med?.pastSurgeries||[]).map(s=>`<div class="item" style="color:#1e3a8a">• ${s}</div>`).join("")||'<div class="item">None</div>'}
    </div>
  </div>
  <div class="contacts">
    <div class="ct" style="background:#fffbeb;border:1.5px solid #fde68a">
      <div class="ct-label" style="color:#92400e">📞 Emergency Contact</div>
      <div class="ct-name">${user?.emergencyContact||"—"}</div>
      <div class="ct-phone">${user?.emergencyPhone||"—"}</div>
    </div>
    <div class="ct" style="background:#eff6ff;border:1.5px solid #bfdbfe">
      <div class="ct-label" style="color:#1e3a8a">🩺 Primary Doctor</div>
      <div class="ct-name">${med?.doctorName||"—"}</div>
      <div class="ct-phone">${med?.doctorPhone||"—"}</div>
    </div>
    <div class="ct" style="background:#f0fdf4;border:1.5px solid #bbf7d0">
      <div class="ct-label" style="color:#064e3b">🏥 Hospital / Insurance</div>
      <div class="ct-name">${med?.hospitalName||"—"}</div>
      <div class="ct-phone">${med?.insuranceProvider||"—"}</div>
    </div>
  </div>
  <div class="footer">
    <span>Issued by Smart Emergency Health Identity System</span>
    <span>Last updated: ${med?.lastUpdated||"—"}</span>
  </div>
</div>
</body></html>`;

  const w = window.open("", "_blank");
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(() => { w.print(); }, 400);
}

function calcAge(dob) {
  if (!dob) return "—";
  return Math.floor((Date.now() - new Date(dob)) / (1000 * 60 * 60 * 24 * 365.25));
}

/* ── Main component ─────────────────────────────────────────── */
export default function EmergencyAccessPage() {
  const { user, medicalData } = useAuth();
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin]           = useState("");
  const [error, setError]       = useState("");
  const [copied, setCopied]     = useState(false);
  const [showQR, setShowQR]     = useState(false);

  const qrValue = `EMERGENCY HEALTH CARD
Name: ${user?.name}
ID: ${user?.health_id || user?.id}
Blood: ${medicalData?.bloodGroup}
Allergies: ${medicalData?.allergies?.join(", ")}
Conditions: ${medicalData?.chronicDiseases?.join(", ")}
Medications: ${medicalData?.currentMedications?.join(", ")}
Emergency: ${user?.emergencyContact} — ${user?.emergencyPhone}
Doctor: ${medicalData?.doctorName} — ${medicalData?.doctorPhone}`;

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pin === "1234") { setUnlocked(true); setError(""); }
    else setError("Incorrect PIN. Use 1234 for this demo.");
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(qrValue).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2500);
    });
  };

  return (
    <PageWrapper>
      {/* ── Banner ── */}
      <div style={S.banner}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <div style={S.bannerIcon}><ZapIcon/></div>
          <div>
            <div style={{ fontSize:19, fontWeight:800 }}>Emergency Access</div>
            <div style={{ fontSize:13, opacity:.75, marginTop:2 }}>Authorised medical personnel only — PIN protected</div>
          </div>
        </div>
        <div style={S.emergBadge}>🔴 EMERGENCY MODE</div>
      </div>

      {!unlocked ? (
        /* ── Lock screen ── */
        <div style={S.lockWrap}>
          <div style={S.lockBox}>
            <div style={S.lockIconWrap}><LockIcon size={30}/></div>
            <h2 style={S.lockTitle}>Emergency Health Card</h2>
            <p style={S.lockSub}>
              This card is PIN-protected. Authorised doctors or emergency
              responders may enter the patient's emergency PIN to access
              critical health data instantly.
            </p>

            <div style={S.idChip}>
              <span style={S.chipLbl}>Patient ID</span>
              <span style={S.chipVal}>{user?.health_id || user?.id}</span>
            </div>

            {/* QR hint for scan access */}
            <div style={S.qrHint}>
              <QrIcon/> Scan QR code after unlock for quick sharing
            </div>

            {error && <div style={S.errBox}>{error}</div>}

            <form onSubmit={handleUnlock} style={{ width:"100%", display:"flex", flexDirection:"column", gap:10 }}>
              <label style={{ fontSize:13, fontWeight:600, color:"var(--slate-600)", textAlign:"left" }}>Enter Emergency PIN</label>
              <input
                type="password" value={pin} maxLength={6} required
                onChange={e => setPin(e.target.value)}
                placeholder="● ● ● ●"
                style={S.pinInput}
              />
              <button type="submit" style={S.unlockBtn}>
                <UnlockIcon/> Access Health Card
              </button>
            </form>
            <p style={{ fontSize:12, color:"var(--slate-400)" }}>Demo PIN: <strong>1234</strong></p>
          </div>
        </div>
      ) : (
        /* ── Unlocked card ── */
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Controls */}
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            <button style={S.ctrlBtn} onClick={() => { setUnlocked(false); setPin(""); }}>
              <LockIcon size={14}/> Lock
            </button>
            <button style={{ ...S.ctrlBtn, background:"var(--blue-pale)", color:"var(--blue)", border:"1px solid rgba(29,78,216,.2)" }}
              onClick={() => setShowQR(!showQR)}>
              <QrIcon/> {showQR ? "Hide QR" : "Show QR"}
            </button>
            <button style={{ ...S.ctrlBtn, background:"var(--green-pale)", color:"var(--green)", border:"1px solid rgba(16,185,129,.2)" }}
              onClick={handleCopy}>
              <CopyIcon/> {copied ? "✅ Copied!" : "Copy Text"}
            </button>
            <button style={{ ...S.ctrlBtn, background:"#fff1f2", color:"var(--red)", border:"1px solid rgba(230,57,70,.2)" }}
              onClick={() => printCard(user, medicalData)}>
              <PrintIcon/> Download PDF
            </button>
          </div>

          {/* QR code panel */}
          {showQR && (
            <div style={S.qrPanel}>
              <div style={S.qrBox}>
                <QRCode value={qrValue} size={180} fgColor="#0a1628" bgColor="#ffffff"/>
                <div style={{ marginTop:10, fontSize:12, color:"var(--slate-500)", textAlign:"center" }}>
                  Scan to view emergency info
                </div>
              </div>
              <div style={S.qrInfo}>
                <div style={{ fontWeight:700, fontSize:15, color:"var(--navy)", marginBottom:8 }}>QR Code — Emergency Card</div>
                <p style={{ fontSize:13, color:"var(--slate-500)", lineHeight:1.65, marginBottom:12 }}>
                  Emergency responders can scan this QR code with any smartphone
                  camera to instantly view critical patient information without
                  needing app access or internet login.
                </p>
                <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                  {[
                    "Contains blood group, allergies & conditions",
                    "Includes emergency contact numbers",
                    "Shows current medications & doctor info",
                    "Works with any standard QR scanner",
                  ].map(t => (
                    <div key={t} style={{ display:"flex", alignItems:"flex-start", gap:8, fontSize:13, color:"var(--slate-600)" }}>
                      <span style={{ color:"var(--green)", fontWeight:700, flexShrink:0 }}>✓</span>{t}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Emergency card */}
          <div style={S.card} id="emergency-card">
            {/* Header */}
            <div style={S.cardHdr}>
              <div style={{ display:"flex", alignItems:"center", gap:14 }}>
                <div style={S.cardLogo}><HeartPulseIcon/></div>
                <div>
                  <div style={{ fontSize:13, fontWeight:800, color:"#fff", letterSpacing:".08em" }}>SMART EMERGENCY HEALTH ID</div>
                  <div style={{ fontSize:11, color:"#94a3b8", fontFamily:"var(--font-mono)", marginTop:2 }}>{user?.health_id || user?.id}</div>
                </div>
              </div>
              <div style={{ fontSize:12, fontWeight:700, color:"#4ade80", letterSpacing:".06em" }}>● ACTIVE</div>
            </div>

            {/* Patient row */}
            <div style={S.patRow}>
              <div style={S.patAvatar}>
                {user?.name?.split(" ").map(n=>n[0]).join("").toUpperCase().slice(0,2)}
              </div>
              <div>
                <div style={{ fontSize:22, fontWeight:800, color:"var(--navy)", marginBottom:4 }}>{user?.name}</div>
                <div style={{ fontSize:13, color:"var(--slate-500)" }}>
                  Age: {calcAge(user?.dob)} yrs &nbsp;·&nbsp; {user?.gender} &nbsp;·&nbsp; DOB: {user?.dob}
                </div>
              </div>
              {/* Mini QR always visible on card */}
              <div style={{ marginLeft:"auto" }}>
                <QRCode value={qrValue} size={72} fgColor="#0a1628" bgColor="#f8fafc"/>
                <div style={{ fontSize:9, color:"var(--slate-400)", textAlign:"center", marginTop:2 }}>SCAN ID</div>
              </div>
            </div>

            {/* Critical vitals */}
            <div style={S.critGrid} className="crit-grid">
              {[
                { label:"Blood Group",  value:medicalData?.bloodGroup,          bg:"#fef2f2", fg:"#dc2626", bdr:"#fecaca", large:true },
                { label:"Organ Donor",  value:medicalData?.organDonor?"YES ♥":"NO", bg:medicalData?.organDonor?"#f0fdf4":"#f8fafc", fg:medicalData?.organDonor?"#16a34a":"#64748b", bdr:medicalData?.organDonor?"#bbf7d0":"#e2e8f0" },
                { label:"Height",       value:`${medicalData?.height} cm`,      bg:"#eff6ff", fg:"#1d4ed8", bdr:"#bfdbfe" },
                { label:"Weight",       value:`${medicalData?.weight} kg`,      bg:"#eff6ff", fg:"#1d4ed8", bdr:"#bfdbfe" },
              ].map(c=>(
                <div key={c.label} style={{ background:c.bg, border:`1.5px solid ${c.bdr}`, borderRadius:12, padding:"15px 18px" }}>
                  <div style={{ fontSize:10, fontWeight:800, color:c.fg, textTransform:"uppercase", letterSpacing:".08em", marginBottom:6, opacity:.75 }}>{c.label}</div>
                  <div style={{ fontSize:c.large?34:20, fontWeight:900, color:c.fg, fontFamily:"var(--font-mono)" }}>{c.value}</div>
                </div>
              ))}
            </div>

            {/* Tag sections */}
            <div style={S.tagGrid} className="tag-grid">
              {[
                { label:"⚠️ Allergies",           items:medicalData?.allergies,          bg:"#fef3c7", bdr:"#f59e0b", fg:"#92400e" },
                { label:"🩺 Chronic Conditions",   items:medicalData?.chronicDiseases,    bg:"#fee2e2", bdr:"#ef4444", fg:"#991b1b" },
                { label:"💊 Current Medications",  items:medicalData?.currentMedications, bg:"#dcfce7", bdr:"#10b981", fg:"#064e3b" },
                { label:"🏥 Past Surgeries",       items:medicalData?.pastSurgeries,      bg:"#eff6ff", bdr:"#3b82f6", fg:"#1e3a8a" },
              ].map(({ label, items, bg, bdr, fg })=>(
                <div key={label} style={{ background:bg, border:`1.5px solid ${bdr}`, borderRadius:12, padding:"14px 16px" }}>
                  <div style={{ fontSize:11, fontWeight:800, textTransform:"uppercase", letterSpacing:".07em", color:fg, marginBottom:8 }}>{label}</div>
                  {items?.length
                    ? items.map((item,i)=><div key={i} style={{ fontSize:13, fontWeight:500, color:fg, lineHeight:1.85 }}>• {item}</div>)
                    : <div style={{ fontSize:12, color:fg, opacity:.6, fontStyle:"italic" }}>None recorded</div>}
                </div>
              ))}
            </div>

            {/* Contacts */}
            <div style={S.contactGrid} className="contact-grid">
              {[
                { label:"📞 Emergency Contact", name:user?.emergencyContact,   phone:user?.emergencyPhone,   bg:"#fffbeb", bdr:"#fde68a", fg:"#92400e" },
                { label:"🩺 Primary Doctor",    name:medicalData?.doctorName,  phone:medicalData?.doctorPhone,bg:"#eff6ff", bdr:"#bfdbfe", fg:"#1e3a8a" },
                { label:"🏥 Hospital",          name:medicalData?.hospitalName,phone:medicalData?.insuranceProvider, bg:"#f0fdf4", bdr:"#bbf7d0", fg:"#064e3b" },
              ].map(ct=>(
                <div key={ct.label} style={{ background:ct.bg, border:`1.5px solid ${ct.bdr}`, borderRadius:12, padding:"14px 16px" }}>
                  <div style={{ fontSize:10, fontWeight:800, textTransform:"uppercase", letterSpacing:".07em", color:ct.fg, marginBottom:8 }}>{ct.label}</div>
                  <div style={{ fontSize:15, fontWeight:700, color:"var(--navy)", marginBottom:4 }}>{ct.name||"—"}</div>
                  <a href={`tel:${ct.phone}`} style={{ fontSize:13, fontWeight:600, color:ct.fg, fontFamily:"var(--font-mono)", textDecoration:"none" }}>{ct.phone||"—"}</a>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div style={{ display:"flex", justifyContent:"space-between", padding:"13px 24px", background:"var(--slate-50)", fontSize:11.5, color:"var(--slate-400)" }}>
              <span>🔒 AES-256 Encrypted · Smart Emergency Health Identity System</span>
              <span>Updated: {medicalData?.lastUpdated}</span>
            </div>
          </div>
        </div>
      )}
    </PageWrapper>
  );
}

/* ── Icons ──────────────────────────────────────────────────── */
function ZapIcon()     { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>; }
function LockIcon({ size=22 }) { return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>; }
function UnlockIcon()  { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>; }
function HeartPulseIcon() { return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l1.5-1.5 2 4.5 2-7 1.5 4 1.5-3h5.27"/></svg>; }
function QrIcon()      { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="6" height="6" x="2" y="2" rx="1"/><rect width="6" height="6" x="16" y="2" rx="1"/><rect width="6" height="6" x="2" y="16" rx="1"/><path d="M22 16h-4v4"/><path d="M16 16h.01"/><path d="M22 22v.01"/><path d="M22 19v.01"/><path d="M19 22v.01"/></svg>; }
function CopyIcon()    { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>; }
function PrintIcon()   { return <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"/><rect width="12" height="8" x="6" y="14" rx="1"/></svg>; }

/* ── Styles ─────────────────────────────────────────────────── */
const S = {
  banner: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(135deg,#7f1d1d,#991b1b)", borderRadius:"var(--r-lg)", padding:"18px 26px", marginBottom:24, color:"#fff", gap:14, flexWrap:"wrap" },
  bannerIcon: { width:44, height:44, borderRadius:12, background:"rgba(255,255,255,.15)", display:"flex", alignItems:"center", justifyContent:"center" },
  emergBadge: { background:"rgba(255,255,255,.15)", border:"1px solid rgba(255,255,255,.3)", padding:"6px 14px", borderRadius:99, fontSize:12, fontWeight:700, letterSpacing:".04em" },
  lockWrap: { display:"flex", justifyContent:"center", paddingTop:16 },
  lockBox: { background:"var(--white)", borderRadius:"var(--r-xl)", boxShadow:"var(--shadow-lg)", border:"1px solid var(--slate-200)", padding:"44px 40px", maxWidth:430, width:"100%", display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center", gap:18 },
  lockIconWrap: { width:70, height:70, borderRadius:"50%", background:"#fee2e2", border:"2px solid #fecaca", display:"flex", alignItems:"center", justifyContent:"center", color:"var(--red)" },
  lockTitle: { fontSize:22, fontWeight:800, color:"var(--navy)" },
  lockSub: { fontSize:13.5, color:"var(--slate-500)", lineHeight:1.7 },
  idChip: { display:"flex", flexDirection:"column", alignItems:"center", background:"var(--blue-pale)", border:"1px solid rgba(29,78,216,.15)", borderRadius:12, padding:"11px 26px", gap:3 },
  chipLbl: { fontSize:10, fontWeight:700, color:"var(--slate-500)", textTransform:"uppercase", letterSpacing:".08em" },
  chipVal: { fontSize:16, fontWeight:700, color:"var(--blue)", fontFamily:"var(--font-mono)" },
  qrHint: { display:"flex", alignItems:"center", gap:7, fontSize:12.5, color:"var(--slate-500)", background:"var(--slate-100)", padding:"8px 14px", borderRadius:8 },
  errBox: { width:"100%", background:"#fee2e2", color:"#991b1b", border:"1px solid #fecaca", borderRadius:8, padding:"10px 14px", fontSize:13, fontWeight:600 },
  pinInput: { padding:"14px", border:"1.5px solid var(--slate-200)", borderRadius:10, fontSize:24, textAlign:"center", fontFamily:"var(--font-mono)", letterSpacing:".3em", width:"100%", color:"var(--navy)", background:"var(--white)" },
  unlockBtn: { display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"13px", background:"var(--red)", color:"#fff", border:"none", borderRadius:10, cursor:"pointer", fontSize:15, fontWeight:700, fontFamily:"var(--font-body)" },
  ctrlBtn: { display:"flex", alignItems:"center", gap:6, padding:"9px 16px", borderRadius:9, background:"var(--slate-100)", color:"var(--slate-600)", border:"1px solid var(--slate-200)", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"var(--font-body)" },
  qrPanel: { display:"grid", gridTemplateColumns:"auto 1fr", gap:24, background:"var(--white)", borderRadius:16, padding:24, boxShadow:"var(--shadow-md)", border:"1px solid var(--slate-200)", alignItems:"start" },
  qrBox: { display:"flex", flexDirection:"column", alignItems:"center", background:"var(--slate-50)", borderRadius:12, padding:"18px 20px", border:"1px solid var(--slate-200)" },
  qrInfo: { display:"flex", flexDirection:"column" },
  card: { background:"var(--white)", borderRadius:"var(--r-xl)", boxShadow:"var(--shadow-lg)", border:"2px solid #e63946", overflow:"hidden" },
  cardHdr: { display:"flex", alignItems:"center", justifyContent:"space-between", background:"linear-gradient(135deg,var(--navy),#1e3a5f)", padding:"18px 24px", flexWrap:"wrap", gap:10 },
  cardLogo: { width:42, height:42, borderRadius:10, background:"rgba(59,130,246,.2)", display:"flex", alignItems:"center", justifyContent:"center", color:"#60a5fa" },
  patRow: { display:"flex", alignItems:"center", gap:16, padding:"20px 24px", borderBottom:"1px solid var(--slate-100)", flexWrap:"wrap" },
  patAvatar: { width:58, height:58, borderRadius:"50%", background:"linear-gradient(135deg,var(--blue),var(--cyan))", color:"#fff", fontSize:21, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
  critGrid: { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, padding:"20px 24px", borderBottom:"1px solid var(--slate-100)" },
  tagGrid: { display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, padding:"20px 24px", borderBottom:"1px solid var(--slate-100)" },
  contactGrid: { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, padding:"20px 24px", borderBottom:"1px solid var(--slate-100)" },
};
