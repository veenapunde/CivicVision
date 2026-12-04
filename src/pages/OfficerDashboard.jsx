import React, { useEffect, useMemo, useState } from "react";

import {
  ClipboardList,
  Clock3,
  AlertTriangle,
  CheckCircle2,
  RefreshCw
} from "lucide-react";

import { getComplaints } from "../services/api";

import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import PriorityBadge from "../components/PriorityBadge";


export default function OfficerDashboard() {

  // ============================================================
  // STATE
  // ============================================================

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // ============================================================
  // FETCH COMPLAINTS
  // ============================================================

  const fetchComplaints = async () => {

    try {

      setLoading(true);
      setError("");

      // IMPORTANT:
      // getComplaints() automatically sends JWT token
      const data = await getComplaints();

      console.log("Officer complaints:", data);

      if (Array.isArray(data)) {

        setComplaints(data);

      } else {

        setComplaints([]);

      }

    } catch (err) {

      console.error(
        "Officer dashboard error:",
        err
      );

      setError(
        err.message ||
        "Unable to load complaints. Please make sure the backend is running."
      );

      setComplaints([]);

    } finally {

      setLoading(false);

    }
  };


  // ============================================================
  // LOAD DATA ON PAGE LOAD
  // ============================================================

  useEffect(() => {

    fetchComplaints();

  }, []);


  // ============================================================
  // PRIORITY QUEUE
  // Sort by AI risk score
  // ============================================================

  const priorityQueue = useMemo(() => {

    return [...complaints].sort(
      (a, b) =>
        (b.priority_score ?? 0) -
        (a.priority_score ?? 0)
    );

  }, [complaints]);


  // ============================================================
  // STATISTICS
  // ============================================================

  const totalComplaints =
    complaints.length;


  const inProgressCount =
    complaints.filter(
      (x) => x.status === "In Progress"
    ).length;


  const resolvedCount =
    complaints.filter(
      (x) => x.status === "Resolved"
    ).length;


  const highPriorityCount =
    complaints.filter(
      (x) =>
        x.priority === "High" ||
        (x.priority_score ?? 0) >= 7
    ).length;


  // ============================================================
  // OPEN COMPLAINT
  // ============================================================

  const openComplaint = (complaint) => {

    const complaintId =
      complaint.complaint_id ||
      complaint.id;

    window.location.href =
      `/officer/complaints/${complaintId}`;
  };


  // ============================================================
  // UI
  // ============================================================

  return (

    <Layout role="officer">

      {/* ======================================================
          PAGE HEADING
      ====================================================== */}

      <div className="page-heading">

        <div>

          <h1>
            Officer Dashboard
          </h1>

          <p>
            Manage and resolve citizen complaints.
          </p>

        </div>


        <button
          className="secondary-button"
          onClick={fetchComplaints}
          disabled={loading}
        >

          <RefreshCw
            size={16}
          />

          {loading
            ? "Refreshing..."
            : "Refresh"
          }

        </button>

      </div>


      {/* ======================================================
          STATISTICS
      ====================================================== */}

      <div className="stats-grid four">

        <StatCard
          title="Total Complaints"
          value={totalComplaints}
          change="From database"
          icon={<ClipboardList />}
        />


        <StatCard
          title="In Progress"
          value={inProgressCount}
          change="Currently being handled"
          icon={<Clock3 />}
        />


        <StatCard
          title="High Priority"
          value={highPriorityCount}
          change="AI risk ≥ 7"
          icon={<AlertTriangle />}
          danger
        />


        <StatCard
          title="Resolved"
          value={resolvedCount}
          change="Successfully resolved"
          icon={<CheckCircle2 />}
        />

      </div>


      {/* ======================================================
          ERROR
      ====================================================== */}

      {error && (

        <section className="panel">

          <div className="empty-state">

            <h3>
              Unable to load complaints
            </h3>

            <p>
              {error}
            </p>


            <button
              className="primary-button"
              onClick={fetchComplaints}
            >
              Try Again
            </button>

          </div>

        </section>

      )}


      {/* ======================================================
          LOADING
      ====================================================== */}

      {loading && !error && (

        <section className="panel">

          <div className="empty-state">

            <h3>
              Loading complaints...
            </h3>

            <p>
              Fetching complaints from
              CivicVision backend.
            </p>

          </div>

        </section>

      )}


      {/* ======================================================
          PRIORITY QUEUE
      ====================================================== */}

      {!loading && !error && (

        <section className="panel">

          <div className="panel-title">

            <h3>
              Priority Queue
            </h3>

            <span>
              Sorted by AI risk score
            </span>

          </div>


          {/* NO COMPLAINTS */}

          {priorityQueue.length === 0 ? (

            <div className="empty-state">

              <h3>
                No complaints available
              </h3>

              <p>
                New citizen complaints
                will appear here.
              </p>

            </div>

          ) : (

            /* =================================================
               COMPLAINT TABLE
            ================================================= */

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
                      Risk Score
                    </th>

                    <th>
                      Location
                    </th>

                    <th>
                      Department
                    </th>

                    <th>
                      Status
                    </th>

                    <th>
                      Action
                    </th>

                  </tr>

                </thead>


                <tbody>

                  {priorityQueue.map(
                    (complaint) => (

                      <tr
                        key={
                          complaint.id ||
                          complaint.complaint_id
                        }
                      >

                        {/* Complaint ID */}

                        <td>

                          <strong>
                            {
                              complaint.complaint_id ||
                              `#${complaint.id}`
                            }
                          </strong>

                        </td>


                        {/* Issue */}

                        <td>

                          <strong>
                            {complaint.title}
                          </strong>

                          <br />

                          <span className="muted">
                            {complaint.category}
                          </span>

                        </td>


                        {/* Priority */}

                        <td>

                          <PriorityBadge
                            value={
                              complaint.priority ||
                              "Medium"
                            }
                          />

                        </td>


                        {/* Risk Score */}

                        <td>

                          <b
                            className={
                              (complaint.priority_score ?? 0) >= 7
                                ? "danger-text"
                                : ""
                            }
                          >

                            {
                              complaint.priority_score ??
                              0
                            }
                            /10

                          </b>

                        </td>


                        {/* Location */}

                        <td>
                          {complaint.location ||
                            "Not provided"}
                        </td>


                        {/* Department */}

                        <td>

                          {complaint.department ||
                            "Pending AI Classification"}

                        </td>


                        {/* Status */}

                        <td>

                          <span className="status">

                            {
                              complaint.status ||
                              "Submitted"
                            }

                          </span>

                        </td>


                        {/* Action */}

                        <td>

                          <button
                            className="small-button"
                            onClick={() =>
                              openComplaint(
                                complaint
                              )
                            }
                          >
                            Open
                          </button>

                        </td>

                      </tr>

                    )
                  )}

                </tbody>

              </table>

            </div>

          )}

        </section>

      )}


      {/* ======================================================
          AI RECOMMENDATION
      ====================================================== */}

      {!loading &&
        !error &&
        priorityQueue.length > 0 && (

          <div className="ai-officer-grid">


            {/* =================================================
                AI RECOMMENDATION
            ================================================= */}

            <section className="panel">

              <div className="ai-title">
                🤖 AI Recommendation
              </div>


              <h3>
                {priorityQueue[0].title}
              </h3>


              <p className="muted">

                Risk score{" "}
                {
                  priorityQueue[0]
                    .priority_score ?? 0
                }
                /10

                {" • "}

                {
                  priorityQueue[0]
                    .category
                }

              </p>


              <div className="recommendation">

                <p>
                  1. Inspect complaint location.
                </p>

                <p>
                  2. Verify complaint details.
                </p>

                <p>
                  3. Take appropriate corrective action.
                </p>

                <p>
                  4. Upload resolution evidence.
                </p>

              </div>


              <button
                className="primary-button"
                onClick={() =>
                  openComplaint(
                    priorityQueue[0]
                  )
                }
              >
                Open Priority Complaint
              </button>

            </section>


            {/* =================================================
                SOP
            ================================================= */}

            <section className="panel">

              <div className="ai-title">
                📘 Recommended SOP
              </div>


              <h3>

                {
                  priorityQueue[0]
                    .category
                }{" "}
                SOP

              </h3>


              <p className="muted">

                Standard corrective procedure
                for handling this type of
                civic complaint.

              </p>


              <button
                className="secondary-button"
                onClick={() =>
                  openComplaint(
                    priorityQueue[0]
                  )
                }
              >
                View SOP
              </button>

            </section>

          </div>

        )}

    </Layout>

  );

}