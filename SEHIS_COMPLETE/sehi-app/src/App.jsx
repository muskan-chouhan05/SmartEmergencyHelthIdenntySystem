import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar          from "./components/Navbar";
import LoginPage       from "./pages/LoginPage";
import RegisterPage    from "./pages/RegisterPage";
import CheckEmailPage  from "./pages/CheckEmailPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import DashboardPage   from "./pages/DashboardPage";
import ProfilePage     from "./pages/ProfilePage";
import MedicalDataPage from "./pages/MedicalDataPage";
import EmergencyAccessPage  from "./pages/EmergencyAccessPage";
import DoctorDashboard      from "./pages/dashboards/DoctorDashboard";
import AdminDashboard       from "./pages/dashboards/AdminDashboard";
import ResponderDashboard   from "./pages/dashboards/ResponderDashboard";
import HospitalDashboard    from "./pages/dashboards/HospitalDashboard";
import "./styles/global.css";

/* ── Role-based dashboard routing ────────────────────────────── */
function RoleDashboard() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "doctor")    return <DoctorDashboard />;
  if (user.role === "admin")     return <AdminDashboard />;
  if (user.role === "responder") return <ResponderDashboard />;
  if (user.role === "hospital")  return <HospitalDashboard />;
  return <DashboardPage />;
}

/* ── Route guards ────────────────────────────────────────────── */
function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AuthRoute({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/dashboard" replace /> : children;
}

/* ── Layout — hides Navbar on auth/verify pages ──────────────── */
const NO_NAV_PATHS = ["/login", "/register", "/check-email"];

function AppLayout({ children }) {
  const { user } = useAuth();
  const location = useLocation();

  // Hide navbar on auth pages and verify-email (any /verify-email/* path)
  const hideNav =
    NO_NAV_PATHS.includes(location.pathname) ||
    location.pathname.startsWith("/verify-email");

  return (
    <>
      {user && !hideNav && <Navbar />}
      {children}
    </>
  );
}

/* ── App ─────────────────────────────────────────────────────── */
export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppLayout>
          <Routes>
            {/* Default */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Auth pages — redirect to dashboard if already logged in */}
            <Route path="/login"    element={<AuthRoute><LoginPage /></AuthRoute>} />
            <Route path="/register" element={<AuthRoute><RegisterPage /></AuthRoute>} />

            {/* Email verification — public (no auth needed) */}
            <Route path="/check-email"         element={<CheckEmailPage />} />
            <Route path="/verify-email/:token" element={<VerifyEmailPage />} />

            {/* Protected app pages */}
            <Route path="/dashboard"        element={<ProtectedRoute><RoleDashboard /></ProtectedRoute>} />
            <Route path="/profile"          element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/medical-data"     element={<ProtectedRoute><MedicalDataPage /></ProtectedRoute>} />
            <Route path="/emergency-access" element={<ProtectedRoute><EmergencyAccessPage /></ProtectedRoute>} />
            <Route
                  path="/responder-dashboard"
                  element={
                        <ProtectedRoute>
                        <ResponderDashboard />
                           </ProtectedRoute>
                   }
                    /> 
            {/* 404 */}
            <Route path="*" element={
              <div style={{
                display: "flex", flexDirection: "column", alignItems: "center",
                justifyContent: "center", minHeight: "80vh", gap: 16,
                fontFamily: "var(--font-body)",
              }}>
                <div style={{ fontSize: 64, fontWeight: 800, color: "#e2e8f0" }}>404</div>
                <div style={{ fontSize: 18, color: "#64748b" }}>Page not found</div>
                <a href="/dashboard" style={{ color: "#1d4ed8", fontWeight: 600, textDecoration: "none" }}>
                  ← Back to Dashboard
                </a>
              </div>
            } />
          </Routes>
        </AppLayout>
      </BrowserRouter>
    </AuthProvider>
  );
}
