import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { getComplaints } from "../services/api";

export default function AdminComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadComplaints();
  }, []);

  const loadComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getComplaints();

      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.complaints)
        ? data.complaints
        : [];

      setComplaints(list);
    } catch (err) {
      console.error("Admin complaints error:", err);
      setError(
        err.message || "Failed to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout role="admin">
      <div style={styles.page}>

        {/* =====================================================
            HEADER
        ===================================================== */}

        <div style={styles.header}>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: "32px",
                color: "#101828",
              }}
            >
              All Complaints
            </h1>

            <p
              style={{
                color: "#667085",
                marginTop: "8px",
                marginBottom: 0,
              }}
            >
              View and manage all citizen complaints.
            </p>
          </div>

          <button
            onClick={loadComplaints}
            style={styles.refreshButton}
          >
            ↻ Refresh
          </button>
        </div>


        {/* =====================================================
            LOADING
        ===================================================== */}

        {loading && (
          <div style={styles.message}>
            Loading complaints...
          </div>
        )}


        {/* =====================================================
            ERROR
        ===================================================== */}

        {error && (
          <div style={styles.error}>
            <strong>❌ Error</strong>

            <p style={{ marginBottom: 0 }}>
              {error}
            </p>
          </div>
        )}


        {/* =====================================================
            COMPLAINTS
        ===================================================== */}

        {!loading && !error && (
          <div style={styles.card}>

            {/* TOP ROW */}

            <div style={styles.topRow}>
              <h2
                style={{
                  margin: 0,
                  color: "#101828",
                }}
              >
                Complaints
              </h2>

              <span style={styles.count}>
                {complaints.length} complaints
              </span>
            </div>


            {/* NO COMPLAINTS */}

            {complaints.length === 0 ? (
              <div style={styles.message}>
                No complaints found.
              </div>
            ) : (

              /* =================================================
                 TABLE
              ================================================= */

              <div style={styles.tableWrapper}>

                <table style={styles.table}>

                  <thead>
                    <tr>

                      <th style={styles.th}>
                        Complaint ID
                      </th>

                      <th style={styles.th}>
                        Title
                      </th>

                      <th style={styles.th}>
                        Category
                      </th>

                      <th style={styles.th}>
                        Priority
                      </th>

                      <th style={styles.th}>
                        Status
                      </th>

                      <th style={styles.th}>
                        Officer
                      </th>

                      <th style={styles.th}>
                        Action
                      </th>

                    </tr>
                  </thead>


                  <tbody>

                    {complaints.map((complaint) => {

                      const complaintId =
                        complaint.complaint_id ||
                        complaint.id;

                      return (
                        <tr key={complaintId}>

                          {/* COMPLAINT ID */}

                          <td style={styles.td}>
                            <strong>
                              {complaintId || "—"}
                            </strong>
                          </td>


                          {/* TITLE */}

                          <td style={styles.td}>
                            {complaint.title || "—"}
                          </td>


                          {/* CATEGORY */}

                          <td style={styles.td}>
                            {complaint.category || "—"}
                          </td>


                          {/* PRIORITY */}

                          <td style={styles.td}>
                            <span
                              style={{
                                ...styles.badge,
                                ...getPriorityStyle(
                                  complaint.priority
                                ),
                              }}
                            >
                              {complaint.priority || "—"}
                            </span>
                          </td>


                          {/* STATUS */}

                          <td style={styles.td}>
                            <span style={styles.status}>
                              {complaint.status || "—"}
                            </span>
                          </td>


                          {/* OFFICER */}

                          <td style={styles.td}>
                            {complaint.assigned_officer_id
                              ? `Officer #${complaint.assigned_officer_id}`
                              : "Not Assigned"}
                          </td>


                          {/* VIEW */}

                          <td style={styles.td}>

                            <Link
                              to={`/admin/complaints/${complaintId}`}
                              style={styles.viewButton}
                            >
                              View
                            </Link>

                          </td>

                        </tr>
                      );
                    })}

                  </tbody>

                </table>

              </div>
            )}

          </div>
        )}

      </div>
    </Layout>
  );
}


/* ============================================================
   PRIORITY STYLE
============================================================ */

function getPriorityStyle(priority) {

  const value =
    String(priority || "").toLowerCase();

  if (value === "high") {
    return {
      background: "#fee4e2",
      color: "#b42318",
    };
  }

  if (value === "low") {
    return {
      background: "#dcfce7",
      color: "#166534",
    };
  }

  return {
    background: "#fef3c7",
    color: "#92400e",
  };
}


/* ============================================================
   STYLES
============================================================ */

const styles = {

  page: {
    padding: "30px",
  },


  header: {
    background: "white",
    padding: "28px",
    borderRadius: "16px",
    marginBottom: "20px",

    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",

    boxShadow:
      "0 2px 10px rgba(0,0,0,0.05)",
  },


  refreshButton: {
    border: "none",
    background: "#6d28d9",
    color: "white",

    padding: "11px 18px",

    borderRadius: "8px",

    cursor: "pointer",

    fontWeight: "600",

    fontSize: "14px",
  },


  card: {
    background: "white",

    borderRadius: "16px",

    padding: "25px",

    boxShadow:
      "0 2px 10px rgba(0,0,0,0.05)",
  },


  topRow: {
    display: "flex",

    justifyContent:
      "space-between",

    alignItems: "center",

    marginBottom: "20px",
  },


  count: {
    background: "#ede9fe",

    color: "#6d28d9",

    padding: "7px 12px",

    borderRadius: "20px",

    fontSize: "14px",

    fontWeight: "600",
  },


  tableWrapper: {
    width: "100%",

    overflowX: "auto",
  },


  table: {
    width: "100%",

    borderCollapse: "collapse",

    minWidth: "900px",
  },


  th: {
    textAlign: "left",

    padding: "14px 12px",

    background: "#f9fafb",

    color: "#667085",

    fontSize: "13px",

    fontWeight: "600",

    borderBottom:
      "1px solid #eaecf0",
  },


  td: {
    padding: "16px 12px",

    color: "#344054",

    fontSize: "14px",

    borderBottom:
      "1px solid #eaecf0",

    verticalAlign: "middle",
  },


  badge: {
    display: "inline-block",

    padding: "5px 10px",

    borderRadius: "15px",

    fontSize: "12px",

    fontWeight: "600",
  },


  status: {
    display: "inline-block",

    background: "#ede9fe",

    color: "#6d28d9",

    padding: "5px 10px",

    borderRadius: "15px",

    fontSize: "12px",

    fontWeight: "600",
  },


  viewButton: {
    display: "inline-block",

    textDecoration: "none",

    background: "#6d28d9",

    color: "white",

    padding: "8px 15px",

    borderRadius: "7px",

    fontSize: "13px",

    fontWeight: "600",
  },


  message: {
    background: "white",

    padding: "40px",

    textAlign: "center",

    borderRadius: "16px",

    color: "#667085",

    boxShadow:
      "0 2px 10px rgba(0,0,0,0.05)",
  },


  error: {
    background: "#fee4e2",

    color: "#b42318",

    padding: "18px 20px",

    borderRadius: "12px",

    marginBottom: "20px",
  },
};