/**
 * src/services/api.js
 * Single Axios instance for all SEHIS API calls.
 * BASE_URL is read from .env — restart `npm start` after changing it.
 */
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5000";

// ── Token storage ─────────────────────────────────────────────────
export const TokenStore = {
  get:    ()    => localStorage.getItem("sehis_token"),
  set:    (tok) => localStorage.setItem("sehis_token", tok),
  remove: ()    => localStorage.removeItem("sehis_token"),
};

// ── Axios instance ────────────────────────────────────────────────
const api = axios.create({
  baseURL:         BASE_URL,
  timeout:         12000,
  withCredentials: false,
  headers:         { "Content-Type": "application/json" },
});

// ── Request: attach JWT ───────────────────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = TokenStore.get();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (err) => Promise.reject(err)
);

// ── Response: unwrap or extract real error message ────────────────
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    if (!err.response) {
      return Promise.reject(
        new Error(
          `Network error — cannot reach ${BASE_URL}. ` +
          `Is Flask running on port 5000?`
        )
      );
    }
    if (err.response.status === 401) TokenStore.remove();
    const msg = err.response?.data?.message || `Server error (${err.response.status})`;
    return Promise.reject(new Error(msg));
  }
);

// ── Auth ──────────────────────────────────────────────────────────
export const authAPI = {
  register:           (body)  => api.post("/api/auth/register", body),
  login:              (body)  => api.post("/api/auth/login",    body),
  me:                 ()      => api.get("/api/auth/me"),
  verifyEmail:        (token) => api.get(`/api/auth/verify-email/${token}`),
  resendVerification: (email) => api.post("/api/auth/resend-verification", { email }),
};

// ── Profile ───────────────────────────────────────────────────────
export const profileAPI = {
  get:           ()         => api.get("/api/profile/"),
  update:        (body)     => api.put("/api/profile/", body),
  getContacts:   ()         => api.get("/api/profile/contacts"),
  addContact:    (body)     => api.post("/api/profile/contacts", body),
  updateContact: (id, body) => api.put(`/api/profile/contacts/${id}`, body),
  deleteContact: (id)       => api.delete(`/api/profile/contacts/${id}`),
};

// ── Medical ───────────────────────────────────────────────────────
export const medicalAPI = {
  get:    ()     => api.get("/api/medical/"),
  update: (body) => api.put("/api/medical/", body),
};

// ── Emergency ─────────────────────────────────────────────────────
export const emergencyAPI = {
  accessByPin: (health_id, pin) => api.post("/api/emergency/access", { health_id, pin }),
  getOwnCard:  ()               => api.get("/api/emergency/card"),
  getCard:     (health_id)      => api.get(`/api/emergency/card/${health_id}`),
  getNotifs:   ()               => api.get("/api/emergency/notifications"),
  markRead:    (id)             => api.put(`/api/emergency/notifications/${id}/read`),
  markAllRead: ()               => api.put("/api/emergency/notifications/read-all"),
  createCase: (body) => api.post("/api/emergency/create", body),
};

// ── Admin ─────────────────────────────────────────────────────────
export const adminAPI = {
  listUsers:  (params = {}) => api.get("/api/admin/users", { params }),
  getUser:    (id)          => api.get(`/api/admin/users/${id}`),
  deactivate: (id)          => api.put(`/api/admin/users/${id}/deactivate`),
  activate:   (id)          => api.put(`/api/admin/users/${id}/activate`),
  stats:      ()            => api.get("/api/admin/stats"),
  logs:       ()            => api.get("/api/admin/logs"),
};

// ── Health check ──────────────────────────────────────────────────
export const checkHealth = () => api.get("/api/health").catch(() => null);

export default api;
