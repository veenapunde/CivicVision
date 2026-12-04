import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import {
  getComplaints,
  getSOP,
  updateComplaintStatus,
} from "../services/api";

export default function OfficerComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [sop, setSop] = useState(null);

  const [loading, setLoading] = useState(true);
  const [sopLoading, setSopLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const [error, setError] = useState("");
  const [sopError, setSopError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    loadComplaint();
  }, [id]);

  const loadComplaint = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getComplaints();

      const complaints = Array.isArray(data)
        ? data
        : Array.isArray(data?.complaints)
        ? data.complaints
        : [];

      const found = complaints.find(
        (item) =>
          String(item.complaint_id) === String(id) ||
          String(item.id) === String(id)
      );

      if (!found) {
        setComplaint(null);
        setError(`Complaint ${id} not found.`);
        return;
      }

      setComplaint(found);

      // Load SOP after complaint is found
      loadSOP(found.complaint_id || found.id);
    } catch (err) {
      console.error("Complaint loading error:", err);
      setError(err.message || "Failed to load complaint.");
    } finally {
      setLoading(false);
    }
  };

  const loadSOP = async (complaintId) => {
    try {
      setSopLoading(true);
      setSopError("");

      console.log("Loading SOP for:", complaintId);

      const data = await getSOP(complaintId);

      console.log("SOP Response:", data);

      // Backend returns the SOP inside a `sop` field.
      // Keep the frontend state pointed at the actual SOP object.
      const sopData =
        data?.sop ||
        data?.result?.sop ||
        data?.data?.sop ||
        data;

      console.log("Parsed SOP:", sopData);

      setSop(sopData);
    } catch (err) {
      console.error("SOP error:", err);
      setSopError(err.message || "Unable to load SOP recommendation.");
    } finally {
      setSopLoading(false);
    }
  };

  const handleStatusUpdate = async (status) => {
    if (!complaint) return;

    try {
      setUpdating(true);
      setError("");
      setSuccess("");

      const complaintId = complaint.complaint_id || complaint.id;

      await updateComplaintStatus(complaintId, status);

      setSuccess(`Complaint status updated to ${status}.`);

      await loadComplaint();
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to update status.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <Layout role="officer">
        <div style={styles.center}>
          Loading complaint details...
        </div>
      </Layout>
    );
  }

  if (!complaint) {
    return (
      <Layout role="officer">
        <div style={styles.page}>
          <button
            onClick={() => navigate("/officer/complaints")}
            style={styles.backButton}
          >
            ← Back to Assigned Complaints
          </button>

          <div style={styles.errorBox}>
            <strong>❌ Error</strong>
            <p>{error || "Complaint not found."}</p>
          </div>
        </div>
      </Layout>
    );
  }

  const complaintId = complaint.complaint_id || complaint.id;

  return (
    <Layout role="officer">
      <div style={styles.page}>

        {/* Back */}
        <button
          onClick={() => navigate("/officer/complaints")}
          style={styles.backButton}
        >
          ← Back to Assigned Complaints
        </button>

        {/* Success */}
        {success && (
          <div style={styles.successBox}>
            <strong>✓ Success</strong>
            <p>{success}</p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={styles.errorBox}>
            <strong>❌ Error</strong>
            <p>{error}</p>
          </div>
        )}

        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.heading}>Complaint Details</h1>

            <p style={styles.subtitle}>
              Complaint ID:{" "}
              <strong>{complaintId}</strong>
            </p>
          </div>

          <span style={styles.status}>
            {complaint.status || "Pending"}
          </span>
        </div>

        {/* Main information */}
        <div style={styles.grid}>

          {/* Complaint Information */}
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>
              📋 Complaint Information
            </h2>

            <Info
              label="Complaint ID"
              value={complaintId}
            />

            <Info
              label="Title"
              value={complaint.title || complaint.issue || "—"}
            />

            <Info
              label="Category"
              value={complaint.category || "—"}
            />

            <Info
              label="Priority"
              value={complaint.priority || "—"}
            />

            <Info
              label="Status"
              value={complaint.status || "—"}
            />

            <Info
              label="Citizen ID"
              value={
                complaint.citizen_id
                  ? `Citizen #${complaint.citizen_id}`
                  : "—"
              }
            />
          </div>

          {/* Assignment */}
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>
              👮 Assignment Information
            </h2>

            <Info
              label="Assigned Officer"
              value={
                complaint.assigned_officer_id
                  ? `Officer #${complaint.assigned_officer_id}`
                  : "Not Assigned"
              }
            />

            <Info
              label="Assigned At"
              value={
                complaint.assigned_at
                  ? new Date(
                      complaint.assigned_at
                    ).toLocaleString()
                  : "—"
              }
            />

            <Info
              label="SLA Deadline"
              value={
                complaint.sla_deadline
                  ? new Date(
                      complaint.sla_deadline
                    ).toLocaleString()
                  : "—"
              }
            />
          </div>
        </div>

        {/* Description */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            📝 Description
          </h2>

          <p style={styles.description}>
            {complaint.description ||
              "No description provided."}
          </p>
        </div>

        {/* Location */}
        {(complaint.latitude !== null &&
          complaint.latitude !== undefined) ||
        (complaint.longitude !== null &&
          complaint.longitude !== undefined) ? (
          <div style={styles.card}>
            <h2 style={styles.cardTitle}>
              📍 Complaint Location
            </h2>

            <div style={styles.locationGrid}>
              <div>
                <span style={styles.locationLabel}>
                  Latitude
                </span>

                <strong>
                  {complaint.latitude ?? "—"}
                </strong>
              </div>

              <div>
                <span style={styles.locationLabel}>
                  Longitude
                </span>

                <strong>
                  {complaint.longitude ?? "—"}
                </strong>
              </div>
            </div>
          </div>
        ) : null}

        {/* ================================================= */}
        {/* AI SOP RECOMMENDATION */}
        {/* ================================================= */}

        <div style={styles.sopCard}>

          <div style={styles.sopHeader}>
            <div>
              <h2 style={styles.sopTitle}>
                🤖 AI SOP Recommendation
              </h2>

              <p style={styles.sopSubtitle}>
                Recommended action plan based on this complaint
              </p>
            </div>

            <span style={styles.aiBadge}>
              AI ASSIST
            </span>
          </div>

          {sopLoading && (
            <div style={styles.sopLoading}>
              🤖 Generating SOP recommendation...
            </div>
          )}

          {sopError && (
            <div style={styles.sopError}>
              <strong>⚠️ SOP Error</strong>
              <p>{sopError}</p>

              <button
                onClick={() => loadSOP(complaintId)}
                style={styles.retryButton}
              >
                Retry
              </button>
            </div>
          )}

          {!sopLoading && !sopError && sop && (
            <div>

              {/* SOP Type */}
              {sop.sop_type && (
                <div style={styles.sopSection}>
                  <h3>SOP Type</h3>

                  <div style={styles.sopType}>
                    {sop.sop_type}
                  </div>
                </div>
              )}

              {/* Recommendation */}
              {sop.recommendation && (
                <div style={styles.sopSection}>
                  <h3>💡 Recommendation</h3>

                  <p style={styles.sopText}>
                    {sop.recommendation}
                  </p>
                </div>
              )}

              {/* Actions */}
              {Array.isArray(sop.actions) &&
                sop.actions.length > 0 && (
                  <div style={styles.sopSection}>
                    <h3>✅ Recommended Actions</h3>

                    <ol style={styles.actionList}>
                      {sop.actions.map(
                        (action, index) => (
                          <li key={index}>
                            {action}
                          </li>
                        )
                      )}
                    </ol>
                  </div>
                )}

              {/* Priority */}
              {sop.priority_guidance && (
                <div style={styles.sopSection}>
                  <h3>🚨 Priority Guidance</h3>

                  <p style={styles.sopText}>
                    {sop.priority_guidance}
                  </p>
                </div>
              )}

              {/* Evidence */}
              {Array.isArray(sop.required_evidence) &&
                sop.required_evidence.length > 0 && (
                  <div style={styles.sopSection}>
                    <h3>📎 Required Evidence</h3>

                    <ul style={styles.evidenceList}>
                      {sop.required_evidence.map(
                        (item, index) => (
                          <li key={index}>
                            {item}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}

            </div>
          )}

          {!sopLoading && !sopError && !sop && (
            <div style={styles.sopLoading}>
              No SOP recommendation available.
            </div>
          )}

        </div>

        {/* Officer Actions */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>
            ⚙️ Officer Actions
          </h2>

          <div style={styles.buttonRow}>

            <button
              disabled={updating}
              onClick={() =>
                handleStatusUpdate("In Progress")
              }
              style={styles.actionButton}
            >
              🔄 Start Progress
            </button>

            <button
              disabled={updating}
              onClick={() =>
                handleStatusUpdate("Resolved")
              }
              style={styles.resolveButton}
            >
              ✓ Mark Resolved
            </button>

          </div>
        </div>

      </div>
    </Layout>
  );
}


/* =========================
   INFO COMPONENT
========================= */

function Info({ label, value }) {
  return (
    <div style={styles.info}>
      <span style={styles.label}>
        {label}
      </span>

      <strong style={styles.value}>
        {value}
      </strong>
    </div>
  );
}


/* =========================
   STYLES
========================= */

const styles = {
  page: {
    padding: "30px",
    maxWidth: "1400px",
    margin: "0 auto",
  },

  center: {
    padding: "60px",
    textAlign: "center",
    color: "#667085",
  },

  backButton: {
    border: "none",
    background: "transparent",
    color: "#6d28d9",
    fontWeight: "600",
    cursor: "pointer",
    marginBottom: "20px",
    fontSize: "15px",
  },

  header: {
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },

  heading: {
    margin: 0,
    color: "#101828",
  },

  subtitle: {
    color: "#667085",
    marginTop: "8px",
  },

  status: {
    background: "#ede9fe",
    color: "#6d28d9",
    padding: "8px 14px",
    borderRadius: "20px",
    fontWeight: "600",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  card: {
    background: "white",
    padding: "25px",
    borderRadius: "16px",
    marginBottom: "20px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
  },

  cardTitle: {
    marginTop: 0,
    marginBottom: "20px",
    color: "#101828",
  },

  info: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    padding: "13px 0",
    borderBottom: "1px solid #eaecf0",
  },

  label: {
    color: "#667085",
    fontSize: "14px",
  },

  value: {
    color: "#101828",
    textAlign: "right",
  },

  description: {
    color: "#475467",
    lineHeight: "1.7",
    marginBottom: 0,
  },

  locationGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
  },

  locationLabel: {
    display: "block",
    color: "#667085",
    fontSize: "14px",
    marginBottom: "8px",
  },

  /* SOP */

  sopCard: {
    background:
      "linear-gradient(135deg, #f5f3ff 0%, #ffffff 70%)",
    padding: "28px",
    borderRadius: "18px",
    marginBottom: "20px",
    border: "1px solid #ddd6fe",
    boxShadow: "0 4px 14px rgba(109,40,217,0.08)",
  },

  sopHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "25px",
  },

  sopTitle: {
    margin: 0,
    color: "#5b21b6",
    fontSize: "22px",
  },

  sopSubtitle: {
    color: "#667085",
    marginTop: "7px",
    marginBottom: 0,
  },

  aiBadge: {
    background: "#6d28d9",
    color: "white",
    padding: "6px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
  },

  sopLoading: {
    background: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    color: "#667085",
    textAlign: "center",
  },

  sopError: {
    background: "#fee4e2",
    color: "#b42318",
    padding: "18px",
    borderRadius: "12px",
  },

  retryButton: {
    marginTop: "10px",
    padding: "8px 16px",
    border: "none",
    borderRadius: "8px",
    background: "#6d28d9",
    color: "white",
    cursor: "pointer",
  },

  sopSection: {
    background: "white",
    padding: "18px",
    borderRadius: "12px",
    marginBottom: "15px",
    border: "1px solid #eaecf0",
  },

  sopType: {
    display: "inline-block",
    background: "#ede9fe",
    color: "#6d28d9",
    padding: "8px 14px",
    borderRadius: "8px",
    fontWeight: "600",
  },

  sopText: {
    color: "#475467",
    lineHeight: "1.7",
    marginBottom: 0,
  },

  actionList: {
    color: "#475467",
    lineHeight: "1.8",
    paddingLeft: "22px",
  },

  evidenceList: {
    color: "#475467",
    lineHeight: "1.8",
    paddingLeft: "22px",
  },

  buttonRow: {
    display: "flex",
    gap: "12px",
    flexWrap: "wrap",
  },

  actionButton: {
    border: "none",
    background: "#6d28d9",
    color: "white",
    padding: "12px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  resolveButton: {
    border: "none",
    background: "#16a34a",
    color: "white",
    padding: "12px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
  },

  successBox: {
    background: "#dcfce7",
    color: "#166534",
    padding: "16px 20px",
    borderRadius: "12px",
    marginBottom: "20px",
  },

  errorBox: {
    background: "#fee4e2",
    color: "#b42318",
    padding: "16px 20px",
    borderRadius: "12px",
    marginBottom: "20px",
  },
};