import React, {
  useEffect,
  useState,
} from "react";

import { useAuth } from "../../context/AuthContext";

import { io } from "socket.io-client";

import {
  Card,
  PageWrapper,
} from "../../components/UI";

import PatientSearch from "../../components/PatientSearch";

import api from "../../services/api";

const socket = io(
  "http://localhost:5000"
);

export default function ResponderDashboard() {

  const { user } = useAuth();

  const [showSearch, setShowSearch] =
    useState(false);

  const [cases, setCases] =
    useState([]);

  const [loading, setLoading] =
    useState(true);
  const [selectedCase, setSelectedCase] =
    useState(null);

  const [showModal, setShowModal] =
    useState(false);
  // =====================================================
  // LOAD CASES
  // =====================================================

  async function loadCases() {

    try {

      const res = await api.get(
        "/api/emergency/cases"
      );

      console.log(
        "Emergency Cases:",
        res.data
      );

      // ✅ FIXED
      setCases(
        res?.data?.data || []
      );

    } catch (err) {

      console.error(
        "Load Cases Error:",
        err
      );

    } finally {

      setLoading(false);

    }
  }

  // =====================================================
  // SOCKET LISTENER
  // =====================================================

  useEffect(() => {

    socket.on(
      "new_emergency",
      (data) => {

        console.log(
          "🚨 NEW EMERGENCY:",
          data
        );

        alert(
          "🚨 NEW EMERGENCY RECEIVED!"
        );

        setCases(prev => [

          data,

          ...prev,

        ]);

      }
    );

    return () => {

      socket.off(
        "new_emergency"
      );

    };

  }, []);

  // =====================================================
  // INITIAL LOAD
  // =====================================================

  useEffect(() => {

    loadCases();

  }, []);

  // =====================================================
  // ACCEPT CASE
  // =====================================================
async function acceptCase(id) {

  try {

    const res = await api.put(
      `/api/emergency/cases/${id}/accept`
    );

    const updatedCase =
      res?.data?.data;

    setCases(prev =>
      prev.map(c =>
        c.id === id
          ? {
              ...c,
              ...updatedCase,
              status: "accepted",
            }
          : c
      )
    );

    alert("✅ Emergency Accepted");

  } catch (err) {

    console.error(err);

    alert("Failed to accept");

  }
}

  // =====================================================
  // UPDATE STATUS
  // =====================================================
async function updateStatus(
  id,
  status
) {

  try {

    const res = await api.put(
      `/api/emergency/cases/${id}/status`,
      { status }
    );

    const updatedCase =
      res?.data?.data;

    setCases(prev =>
      prev.map(c =>
        c.id === id
          ? {
              ...c,
              ...updatedCase,
              status,
            }
          : c
      )
    );

    alert(
      status === "resolved"
        ? "✅ Emergency Resolved"
        : "✅ Status Updated"
    );

  } catch (err) {

    console.error(err);

    alert("Status update failed");

  }
}

  // =====================================================
  // STATS
  // =====================================================

  const activeCases =
    cases.filter(
      c =>
        c.status !== "resolved" &&
        c.status !== "cancelled"
    );

  const resolvedCases =
    cases.filter(
      c =>
        c.status === "resolved"
    );

  // =====================================================
  // LOADING
  // =====================================================

  if (loading) {

    return (
      <div style={{
        padding: 40,
        fontSize: 18,
        fontWeight: 700,
      }}>
        Loading emergencies...
      </div>
    );

  }

  return (

    <PageWrapper>

      {/* HERO */}

      <div style={S.hero}>

        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
        }}>

          <div style={S.heroIcon}>
            🚑
          </div>

          <div>

            <p style={S.heroSub}>
              Emergency Responder
            </p>

            <h1 style={S.heroName}>
              {user?.name}
            </h1>

            <p style={S.heroDesc}>
              Active Emergencies:
              {" "}
              <strong style={{
                color: "#fca5a5"
              }}>
                {activeCases.length}
              </strong>
            </p>

          </div>

        </div>

        <button
          style={S.sosBtn}
          className="emergency-pulse"
        >
          🚨 LIVE RESPONSE MODE
        </button>

      </div>

      {/* STATS */}

      <div
        style={S.statsGrid}
      >

        {[
          {
            label:
              "Total Cases",

            value:
              cases.length,

            color:
              "var(--blue)",
          },

          {
            label:
              "Active",

            value:
              activeCases.length,

            color:
              "var(--red)",
          },

          {
            label:
              "Resolved",

            value:
              resolvedCases.length,

            color:
              "var(--green)",
          },

          {
            label:
              "Pending",

            value:
              cases.filter(
                c =>
                  c.status === "pending"
              ).length,

            color:
              "var(--amber)",
          },

        ].map((s) => (

          <Card
            key={s.label}
            style={{
              padding:
                "18px 20px"
            }}
          >

            <div style={{
              fontSize: 30,
              fontWeight: 800,
              color: s.color,
              marginBottom: 4,
            }}>
              {s.value}
            </div>

            <div style={{
              fontSize: 12,
              color:
                "var(--slate-500)",
              fontWeight: 600,
            }}>
              {s.label}
            </div>

          </Card>

        ))}

      </div>

      {/* CASES */}

<Card>

  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: 12,
    }}
  >

    {cases.length === 0 && (

      <div
        style={{
          padding: 20,
          textAlign: "center",
        }}
      >
        No emergencies found.
      </div>

    )}

    {cases.map((inc) => (

      <div
        key={inc.id}
        style={{
          ...S.caseBox,

          border:
            inc.status === "resolved"
              ? "2px solid #10b981"
              : inc.status === "accepted"
              ? "2px solid #2563eb"
              : "1px solid #e2e8f0",
        }}
      >

        <div>

          <h3>
            🚨 {
              inc.emergency_type ||
              "Emergency"
            }
          </h3>

          <p>
            {inc.notes}
          </p>

          <small>
            📍 {inc.latitude}
            {" | "}
            {inc.longitude}
          </small>

          <div
            style={{
              marginTop: 10,
              display: "flex",
              gap: 10,
            }}
          >

            {inc.status === "pending" && (

              <span
                style={{
                  background: "#fef3c7",
                  color: "#92400e",
                  padding: "4px 10px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Pending
              </span>

            )}

            {inc.status === "accepted" && (

              <span
                style={{
                  background: "#dbeafe",
                  color: "#1d4ed8",
                  padding: "4px 10px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Accepted
              </span>

            )}

            {inc.status === "resolved" && (

              <span
                style={{
                  background: "#d1fae5",
                  color: "#065f46",
                  padding: "4px 10px",
                  borderRadius: 20,
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Resolved
              </span>

            )}

          </div>

        </div>
          <button
  onClick={() => {

    setSelectedCase(inc);

    setShowModal(true);

  }}

  style={{
    padding: "8px 14px",
    border: "none",
    borderRadius: 10,
    background: "#0f172a",
    color: "#fff",
    fontWeight: 700,
    marginBottom: 10,
    cursor: "pointer",
  }}
>
  View Details
</button>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >

          <button
            style={{
              ...S.acceptBtn,

              opacity:
                inc.status !== "pending"
                  ? 0.5
                  : 1,

              cursor:
                inc.status !== "pending"
                  ? "not-allowed"
                  : "pointer",
            }}

            disabled={
              inc.status !== "pending"
            }

            onClick={() =>
              acceptCase(inc.id)
            }
          >
            {
              inc.status === "accepted"
                ? "Accepted"
                : "Accept"
            }
          </button>

          <button
            style={{
              ...S.greenBtn,

              opacity:
                inc.status === "resolved"
                  ? 0.5
                  : 1,
            }}

            disabled={
              inc.status === "resolved"
            }

            onClick={() =>
              updateStatus(
                inc.id,
                "resolved"
              )
            }
          >
            {
              inc.status === "resolved"
                ? "Resolved"
                : "Resolve"
            }
          </button>

        </div>

      </div>

    ))}

  </div>

</Card>

      <div style={{
        marginTop: 20
      }}>

        <button
          onClick={() =>
            setShowSearch(
              !showSearch
            )
          }

          style={S.lookupBtn}
        >
          🔍 {
            showSearch
              ? "Hide"
              : "Open"
          }
          {" "}
          Patient Lookup
        </button>

      </div>

      {showSearch && (
        <PatientSearch />
      )}
    {showModal && selectedCase && (

  <div style={S.modalOverlay}>

    <div style={S.modal}>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
      }}>

        <h2 style={{
          margin: 0,
        }}>
          🚨 Emergency Details
        </h2>

        <button
          onClick={() =>
            setShowModal(false)
          }

          style={S.closeBtn}
        >
          ✕
        </button>

      </div>

      <div style={S.detailRow}>
        <strong>Case ID:</strong>
        <span>{selectedCase.id}</span>
      </div>

      <div style={S.detailRow}>
        <strong>Patient ID:</strong>
        <span>{selectedCase.patient_id}</span>
      </div>

      <div style={S.detailRow}>
        <strong>Status:</strong>
        <span>{selectedCase.status}</span>
      </div>

      <div style={S.detailRow}>
        <strong>Emergency:</strong>
        <span>
          {selectedCase.emergency_type}
        </span>
      </div>

      <div style={S.detailRow}>
        <strong>Notes:</strong>
        <span>
          {selectedCase.notes}
        </span>
      </div>

      <div style={S.detailRow}>
        <strong>Latitude:</strong>
        <span>
          {selectedCase.latitude}
        </span>
      </div>

      <div style={S.detailRow}>
        <strong>Longitude:</strong>
        <span>
          {selectedCase.longitude}
        </span>
      </div>

      <div style={S.detailRow}>
        <strong>Created:</strong>
        <span>
          {selectedCase.created_at}
        </span>
      </div>

    </div>

  </div>

)}
    </PageWrapper>

  );
}

const S = {

  hero: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    padding: 28,
    borderRadius: 24,
    marginBottom: 24,
    background:
      "linear-gradient(135deg,#7f1d1d,#991b1b)",
  },

  heroIcon: {
    fontSize: 38,
  },

  heroSub: {
    color: "#fecaca",
    fontSize: 12,
  },

  heroName: {
    color: "#fff",
    fontSize: 28,
    fontWeight: 800,
  },

  heroDesc: {
    color: "#fecaca",
  },

  sosBtn: {
    padding: "14px 24px",
    borderRadius: 14,
    border: "none",
    background: "#fff",
    color: "#dc2626",
    fontWeight: 800,
  },

  statsGrid: {
    display: "grid",
    gridTemplateColumns:
      "repeat(4,1fr)",
    gap: 16,
    marginBottom: 24,
  },

  caseBox: {
    display: "flex",
    justifyContent:
      "space-between",
    alignItems: "center",
    padding: 18,
    border:
      "1px solid #e2e8f0",
    borderRadius: 14,
  },

  acceptBtn: {
    padding: "8px 14px",
    border: "none",
    borderRadius: 10,
    background: "#2563eb",
    color: "#fff",
    fontWeight: 700,
  },

  greenBtn: {
    padding: "8px 14px",
    border: "none",
    borderRadius: 10,
    background: "#10b981",
    color: "#fff",
    fontWeight: 700,
  },

  lookupBtn: {
    padding: "10px 16px",
    border: "none",
    borderRadius: 10,
    background: "#0f172a",
    color: "#fff",
    fontWeight: 700,
  },
  modalOverlay: {
  position: "fixed",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  background:
    "rgba(0,0,0,0.5)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
},

modal: {
  width: "500px",
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow:
    "0 20px 60px rgba(0,0,0,0.2)",
},

detailRow: {
  display: "flex",
  justifyContent:
    "space-between",
  padding: "10px 0",
  borderBottom:
    "1px solid #e2e8f0",
},

closeBtn: {
  border: "none",
  background: "#ef4444",
  color: "#fff",
  borderRadius: 8,
  padding: "8px 12px",
  cursor: "pointer",
  fontWeight: 700,
},
};