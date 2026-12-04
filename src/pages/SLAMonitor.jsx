import React, { useEffect, useState } from "react";
import { Clock3, AlertTriangle, CheckCircle2, RefreshCw } from "lucide-react";
import Layout from "../components/Layout";


export default function SLAMonitor() {

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {

    try {

      setLoading(true);
      setError("");

      const response = await fetch(
        "http://127.0.0.1:8000/complaints/"
      );

      if (!response.ok) {
        throw new Error("Failed to fetch complaints");
      }

      const data = await response.json();

      setComplaints(data);

    } catch (err) {

      console.error(err);

      setError(
        "Unable to load SLA information."
      );

    } finally {

      setLoading(false);

    }
  };


  useEffect(() => {
    fetchComplaints();
  }, []);


  const getSLAStatus = (complaint) => {

    if (complaint.status === "Resolved") {
      return {
        label: "Resolved",
        className: "success-text"
      };
    }

    if (!complaint.sla_deadline) {
      return {
        label: "SLA Not Started",
        className: "muted"
      };
    }

    const now = new Date();
    const deadline = new Date(
      complaint.sla_deadline
    );

    const difference =
      deadline.getTime() - now.getTime();

    if (difference <= 0) {
      return {
        label: "SLA Breached",
        className: "danger-text"
      };
    }

    const hours =
      difference / (1000 * 60 * 60);

    if (hours <= 6) {
      return {
        label: "Due Soon",
        className: "warning-text"
      };
    }

    return {
      label: "Within SLA",
      className: "success-text"
    };
  };


  const getRemainingTime = (complaint) => {

    if (complaint.status === "Resolved") {
      return "Completed";
    }

    if (!complaint.sla_deadline) {
      return "Not started";
    }

    const now = new Date();

    const deadline = new Date(
      complaint.sla_deadline
    );

    const difference =
      deadline.getTime() - now.getTime();

    if (difference <= 0) {
      return "Overdue";
    }

    const totalMinutes =
      Math.floor(
        difference / (1000 * 60)
      );

    const days =
      Math.floor(
        totalMinutes / (60 * 24)
      );

    const hours =
      Math.floor(
        (totalMinutes % (60 * 24)) / 60
      );

    const minutes =
      totalMinutes % 60;

    if (days > 0) {
      return `${days}d ${hours}h`;
    }

    return `${hours}h ${minutes}m`;
  };


  return (

    <Layout role="officer">

      {/* Header */}

      <div className="page-heading">

        <div>

          <h1>
            SLA Monitor
          </h1>

          <p>
            Monitor complaint resolution deadlines.
          </p>

        </div>


        <button
          className="secondary-button"
          onClick={fetchComplaints}
        >

          <RefreshCw size={16} />

          Refresh

        </button>

      </div>


      {/* Loading */}

      {loading && (

        <section className="panel">

          <div className="empty-state">

            <h3>
              Loading SLA information...
            </h3>

          </div>

        </section>

      )}


      {/* Error */}

      {!loading && error && (

        <section className="panel">

          <div className="empty-state">

            <h3>
              Unable to load SLA data
            </h3>

            <p>
              {error}
            </p>

          </div>

        </section>

      )}


      {/* SLA Table */}

      {!loading &&
        !error && (

          <section className="panel">

            <div className="panel-title">

              <div>

                <h3>
                  Complaint SLA Status
                </h3>

                <span>
                  Real-time deadline monitoring
                </span>

              </div>

            </div>


            {complaints.length === 0 ? (

              <div className="empty-state">

                <h3>
                  No complaints
                </h3>

              </div>

            ) : (

              <div className="table-wrap">

                <table>

                  <thead>

                    <tr>

                      <th>
                        Complaint ID
                      </th>

                      <th>
                        Issue
                      </th>

                      <th>
                        Priority
                      </th>

                      <th>
                        Status
                      </th>

                      <th>
                        SLA Deadline
                      </th>

                      <th>
                        Remaining
                      </th>

                      <th>
                        SLA Status
                      </th>

                    </tr>

                  </thead>


                  <tbody>

                    {complaints.map(
                      (complaint) => {

                        const sla =
                          getSLAStatus(
                            complaint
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
                                {
                                  complaint.complaint_id ||
                                  `#${complaint.id}`
                                }
                              </strong>

                            </td>


                            <td>

                              <strong>
                                {complaint.title}
                              </strong>

                              <br />

                              <span className="muted">
                                {complaint.category}
                              </span>

                            </td>


                            <td>

                              <strong>
                                {complaint.priority}
                              </strong>

                            </td>


                            <td>
                              {complaint.status}
                            </td>


                            <td>

                              {complaint.sla_deadline
                                ? new Date(
                                    complaint.sla_deadline
                                  ).toLocaleString()
                                : "Not started"}

                            </td>


                            <td>

                              <strong>
                                {getRemainingTime(
                                  complaint
                                )}
                              </strong>

                            </td>


                            <td>

                              <span
                                className={
                                  sla.className
                                }
                              >

                                {sla.label}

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

        )}

    </Layout>

  );
}