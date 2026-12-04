import React, { useEffect, useState } from "react";
import { getComplaints } from "../services/api";
import Layout from "../components/Layout";
import PriorityBadge from "../components/PriorityBadge";

export default function OfficerAssignedComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getComplaints();

      setComplaints(
        Array.isArray(data) ? data : []
      );
    } catch (err) {
      console.error("Assigned complaints error:", err);
      setError(
        err.message || "Unable to load complaints."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  return (
    <Layout role="officer">

      <div className="page-heading">
        <div>
          <h1>Assigned Complaints</h1>
          <p>
            Complaints currently assigned to you.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchComplaints}
          disabled={loading}
        >
          🔄 {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <section className="panel">
          <div className="empty-state">
            <h3>Unable to load complaints</h3>
            <p>{error}</p>

            <button
              className="primary-button"
              onClick={fetchComplaints}
            >
              Try Again
            </button>
          </div>
        </section>
      )}

      {loading && !error && (
        <section className="panel">
          <div className="empty-state">
            <h3>Loading complaints...</h3>
            <p>Fetching assigned complaints.</p>
          </div>
        </section>
      )}

      {!loading && !error && (
        <section className="panel">

          <div className="panel-title">
            <h3>
              My Assigned Complaints
            </h3>

            <span>
              {complaints.length} complaint(s)
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="empty-state">
              <h3>No assigned complaints</h3>
              <p>
                Complaints assigned to you
                will appear here.
              </p>
            </div>
          ) : (

            <div className="table-wrap">

              <table>

                <thead>
                  <tr>
                    <th>Complaint ID</th>
                    <th>Issue</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Location</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>

                  {complaints.map((complaint) => (

                    <tr
                      key={
                        complaint.id ||
                        complaint.complaint_id
                      }
                    >

                      <td>
                        <strong>
                          {complaint.complaint_id ||
                            `#${complaint.id}`}
                        </strong>
                      </td>

                      <td>
                        <strong>
                          {complaint.title}
                        </strong>
                      </td>

                      <td>
                        {complaint.category}
                      </td>

                      <td>
                        <PriorityBadge
                          value={
                            complaint.priority ||
                            "Medium"
                          }
                        />
                      </td>

                      <td>
                        {complaint.location ||
                          "Not provided"}
                      </td>

                      <td>
                        <span className="status">
                          {complaint.status ||
                            "Submitted"}
                        </span>
                      </td>

                      <td>

                        <button
                          className="small-button"
                          onClick={() => {
                            window.location.href =
                              `/officer/complaints/${
                                complaint.complaint_id ||
                                complaint.id
                              }`;
                          }}
                        >
                          Open
                        </button>

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )}

        </section>
      )}

    </Layout>
  );
}