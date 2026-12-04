import React, { useEffect, useState } from "react";
import { getComplaints } from "../services/api";
import Layout from "../components/Layout";

export default function OfficerSLAMonitor() {

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchComplaints = async () => {

    try {

      setLoading(true);

      const data = await getComplaints();

      setComplaints(
        Array.isArray(data) ? data : []
      );

    } catch (error) {

      console.error(
        "SLA monitor error:",
        error
      );

      setComplaints([]);

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    fetchComplaints();
  }, []);


  const getSLAStatus = (deadline) => {

    if (!deadline) {
      return {
        text: "Not Assigned",
        className: "status"
      };
    }

    const now = new Date();
    const due = new Date(deadline);

    if (due < now) {
      return {
        text: "SLA Breached",
        className: "status danger-text"
      };
    }

    const hours =
      (due - now) /
      (1000 * 60 * 60);

    if (hours <= 6) {
      return {
        text: "Due Soon",
        className: "status danger-text"
      };
    }

    return {
      text: "Within SLA",
      className: "status"
    };
  };


  return (

    <Layout role="officer">

      <div className="page-heading">

        <div>
          <h1>SLA Monitor</h1>

          <p>
            Monitor complaint resolution
            deadlines and SLA status.
          </p>
        </div>

        <button
          className="secondary-button"
          onClick={fetchComplaints}
        >
          🔄 Refresh
        </button>

      </div>


      <section className="panel">

        <div className="panel-title">

          <h3>
            Complaint SLA Status
          </h3>

          <span>
            {complaints.length} complaint(s)
          </span>

        </div>


        {loading ? (

          <div className="empty-state">
            <h3>Loading SLA data...</h3>
          </div>

        ) : complaints.length === 0 ? (

          <div className="empty-state">
            <h3>No complaints assigned</h3>
          </div>

        ) : (

          <div className="table-wrap">

            <table>

              <thead>

                <tr>
                  <th>Complaint ID</th>
                  <th>Issue</th>
                  <th>Assigned At</th>
                  <th>SLA Deadline</th>
                  <th>Status</th>
                  <th>SLA</th>
                </tr>

              </thead>


              <tbody>

                {complaints.map(
                  (complaint) => {

                    const sla =
                      getSLAStatus(
                        complaint.sla_deadline
                      );

                    return (

                      <tr
                        key={
                          complaint.id ||
                          complaint.complaint_id
                        }
                      >

                        <td>
                          <strong>
                            {complaint.complaint_id}
                          </strong>
                        </td>

                        <td>
                          {complaint.title}
                        </td>

                        <td>
                          {complaint.assigned_at
                            ? new Date(
                                complaint.assigned_at
                              ).toLocaleString()
                            : "—"}
                        </td>

                        <td>
                          {complaint.sla_deadline
                            ? new Date(
                                complaint.sla_deadline
                              ).toLocaleString()
                            : "—"}
                        </td>

                        <td>
                          {complaint.status}
                        </td>

                        <td>
                          <span
                            className={
                              sla.className
                            }
                          >
                            {sla.text}
                          </span>
                        </td>

                      </tr>

                    );
                  }
                )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </Layout>
  );
}