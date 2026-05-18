import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const TYPE_COLOR = {
  alert:  { bg:"#fef2f2", border:"#fecaca", dot:"#e63946", icon:"⚠️" },
  update: { bg:"#f0fdf4", border:"#bbf7d0", dot:"#10b981", icon:"✅" },
  access: { bg:"#eff6ff", border:"#bfdbfe", dot:"#3b82f6", icon:"🔓" },
  system: { bg:"#f5f3ff", border:"#ddd6fe", dot:"#7c3aed", icon:"⚙️" },
};

export default function NotificationPanel() {
  const { notifications, markRead, markAllRead } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const unread = notifications.filter(n => !n.read).length;

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div ref={ref} style={{ position:"relative" }}>
      {/* Bell button */}
      <button onClick={() => setOpen(o => !o)} style={S.bell}>
        <BellIcon />
        {unread > 0 && <span style={S.badge}>{unread}</span>}
      </button>

      {/* Dropdown */}
      {open && (
        <div style={S.panel}>
          <div style={S.panelHead}>
            <span style={S.panelTitle}>Notifications</span>
            {unread > 0 && (
              <button onClick={markAllRead} style={S.clearBtn}>Mark all read</button>
            )}
          </div>

          <div style={S.list}>
            {notifications.length === 0 ? (
              <div style={S.empty}>No notifications</div>
            ) : notifications.map(n => {
              const c = TYPE_COLOR[n.type] || TYPE_COLOR.system;
              return (
                <div key={n.id}
                  onClick={() => markRead(n.id)}
                  style={{ ...S.item, background: n.read ? "transparent" : c.bg, borderLeft:`3px solid ${c.dot}`, cursor:"pointer" }}>
                  <span style={{ fontSize:16 }}>{c.icon}</span>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:13, fontWeight: n.read ? 500 : 700, color:"var(--navy)", marginBottom:2 }}>{n.title}</div>
                    <div style={{ fontSize:11.5, color:"var(--slate-500)", lineHeight:1.5 }}>{n.body}</div>
                    <div style={{ fontSize:11, color:"var(--slate-400)", marginTop:4 }}>{n.time}</div>
                  </div>
                  {!n.read && <div style={{ width:7, height:7, borderRadius:"50%", background:c.dot, flexShrink:0, marginTop:4 }} />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function BellIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>;
}

const S = {
  bell: { position:"relative", width:34, height:34, borderRadius:8, background:"rgba(255,255,255,.07)", border:"1px solid rgba(255,255,255,.1)", color:"var(--slate-300)", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" },
  badge: { position:"absolute", top:-4, right:-4, minWidth:16, height:16, borderRadius:99, background:"#e63946", color:"#fff", fontSize:9, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", padding:"0 3px", border:"2px solid var(--navy)" },
  panel: { position:"absolute", top:"calc(100% + 10px)", right:0, width:340, background:"var(--white)", borderRadius:16, boxShadow:"0 16px 50px rgba(0,0,0,.18)", border:"1px solid var(--slate-200)", zIndex:300, overflow:"hidden" },
  panelHead: { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"1px solid var(--slate-200)" },
  panelTitle: { fontSize:14, fontWeight:700, color:"var(--navy)" },
  clearBtn: { fontSize:12, fontWeight:600, color:"var(--blue)", background:"none", border:"none", cursor:"pointer" },
  list: { maxHeight:380, overflowY:"auto" },
  item: { display:"flex", gap:10, padding:"12px 14px", borderBottom:"1px solid var(--slate-100)", transition:"background .15s" },
  empty: { padding:"24px 16px", textAlign:"center", color:"var(--slate-400)", fontSize:13 },
};
