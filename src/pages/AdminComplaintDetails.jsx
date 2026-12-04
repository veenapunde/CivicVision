import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Layout from "../components/Layout";
import {
  getComplaints,
  assignComplaint,
} from "../services/api";

export default function AdminComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [selectedOfficer, setSelectedOfficer] = useState("");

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
        setError(`Complaint ${id} was not found.`);
        return;
      }

      setComplaint(found);

      if (found.assigned_officer_id) {
        setSelectedOfficer(
          String(found.assigned_officer_id)
        );
      }

    } catch (err) {
      console.error(err);
      setError(
        err.message || "Failed to load complaint."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOfficer = async () => {
    if (!selectedOfficer) {
      setError("Please select an officer.");
      return;
    }

    try {
      setAssigning(true);
      setError("");
      setSuccess("");

      const complaintId =
        complaint.complaint_id || complaint.id;

      await assignComplaint(
        complaintId,
        selectedOfficer
      );

      setSuccess(
        `Complaint ${complaintId} assigned successfully to Officer #${selectedOfficer}.`
      );

      await loadComplaint();

    } catch (err) {
      console.error(err);
      setError(
        err.message || "Failed to assign officer."
      );
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <Layout role="admin">
        <div style={styles.center}>
          Loading complaint details...
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="admin">
      <div style={styles.page}>

        {/* BACK */}
        <button
          onClick={() =>
            navigate("/admin/complaints")
          }
          style={styles.backButton}
        >
          ← Back to Complaints
        </button>

        {/* ERROR */}
        {error && (
          <div style={styles.errorBox}>
            <strong>❌ Error</strong>
            <p>{error}</p>
          </div>
        )}

        {/* SUCCESS */}
        {success && (
          <div style={styles.successBox}>
            <strong>✓ Success</strong>
            <p>{success}</p>
          </div>
        )}

        {complaint && (
          <>
            {/* HEADER */}
            <div style={styles.header}>

              <div>
                <h1 style={styles.heading}>
                  Complaint Details
                </h1>

                <p style={styles.subtitle}>
                  Complaint ID:{" "}
                  <strong>
                    {complaint.complaint_id ||
                      complaint.id}
                  </strong>
                </p>
              </div>

              <span style={styles.status}>
                {complaint.status || "Pending"}
              </span>

            </div>

            {/* MAIN GRID */}
            <div style={styles.grid}>

              {/* COMPLAINT INFORMATION */}
              <div style={styles.card}>

                <h2>
                  Complaint Information
                </h2>

                <Info
                  label="Complaint ID"
                  value={
                    complaint.complaint_id ||
                    complaint.id ||
                    "—"
                  }
                />

                <Info
                  label="Title"
                  value={
                    complaint.title || "—"
                  }
                />

                <Info
                  label="Category"
                  value={
                    complaint.category || "—"
                  }
                />

                <Info
                  label="Priority"
                  value={
                    complaint.priority || "—"
                  }
                />

                <Info
                  label="Status"
                  value={
                    complaint.status || "—"
                  }
                />

              </div>


              {/* ASSIGNMENT INFORMATION */}
              <div style={styles.card}>

                <h2>
                  👮 Assignment Information
                </h2>

                <Info
                  label="Citizen ID"
                  value={
                    complaint.citizen_id
                      ? `Citizen #${complaint.citizen_id}`
                      : "—"
                  }
                />

                <Info
                  label="Current Officer"
                  value={
                    complaint.assigned_officer_id
                      ? `Officer #${complaint.assigned_officer_id}`
                      : "Not Assigned"
                  }
                />

                {/* ASSIGN OFFICER */}
                <div style={styles.assignBox}>

                  <label style={styles.label}>
                    Assign Officer
                  </label>

                  <select
                    value={selectedOfficer}
                    onChange={(e) =>
                      setSelectedOfficer(
                        e.target.value
                      )
                    }
                    style={styles.select}
                  >
                    <option value="">
                      Select Officer
                    </option>

                    <option value="2">
                      Test Officer — Officer #2
                    </option>
                  </select>

                  <button
                    onClick={handleAssignOfficer}
                    disabled={assigning}
                    style={{
                      ...styles.assignButton,
                      opacity: assigning
                        ? 0.6
                        : 1,
                    }}
                  >
                    {assigning
                      ? "Assigning..."
                      : complaint.assigned_officer_id
                      ? "Reassign Officer"
                      : "Assign Officer"}
                  </button>

                </div>

              </div>

            </div>


            {/* DESCRIPTION */}
            <div style={styles.card}>

              <h2>
                Description
              </h2>

              <p style={styles.description}>
                {complaint.description ||
                  "No description provided."}
              </p>

            </div>


            {/* LOCATION */}
            {(complaint.latitude !== null &&
              complaint.latitude !== undefined) ||
            (complaint.longitude !== null &&
              complaint.longitude !== undefined) ? (

              <div style={styles.card}>

                <h2>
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

          </>
        )}

      </div>
    </Layout>
  );
}


/* ============================================================
   INFO COMPONENT
============================================================ */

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


/* ============================================================
   STYLES
============================================================ */

const styles = {

  page: {
    padding: "30px",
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
    boxShadow:
      "0 2px 10px rgba(0,0,0,0.05)",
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
    boxShadow:
      "0 2px 10px rgba(0,0,0,0.05)",
  },

  info: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    padding: "13px 0",
    borderBottom:
      "1px solid #eaecf0",
  },

  label: {
    color: "#667085",
    fontSize: "14px",
    display: "block",
    marginBottom: "8px",
  },

  value: {
    color: "#101828",
    textAlign: "right",
  },

  assignBox: {
    marginTop: "20px",
    paddingTop: "20px",
    borderTop:
      "1px solid #eaecf0",
  },

  select: {
    width: "100%",
    padding: "12px",
    border:
      "1px solid #d0d5dd",
    borderRadius: "8px",
    background: "white",
    fontSize: "14px",
    marginBottom: "12px",
    boxSizing: "border-box",
  },

  assignButton: {
    width: "100%",
    border: "none",
    background: "#6d28d9",
    color: "white",
    padding: "12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    fontSize: "14px",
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