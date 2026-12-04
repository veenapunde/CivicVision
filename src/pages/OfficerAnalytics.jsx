import React, {
  useEffect,
  useState
} from "react";

import { getComplaints } from "../services/api";

import Layout from "../components/Layout";
import StatCard from "../components/StatCard";

import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";


export default function OfficerAnalytics() {

  const [complaints, setComplaints] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  const fetchComplaints = async () => {

    try {

      setLoading(true);

      const data =
        await getComplaints();

      setComplaints(
        Array.isArray(data)
          ? data
          : []
      );

    } catch (error) {

      console.error(
        "Officer analytics error:",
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


  const total =
    complaints.length;


  const assigned =
    complaints.filter(
      (x) => x.status === "Assigned"
    ).length;


  const inProgress =
    complaints.filter(
      (x) => x.status === "In Progress"
    ).length;


  const resolved =
    complaints.filter(
      (x) => x.status === "Resolved"
    ).length;


  const highPriority =
    complaints.filter(
      (x) =>
        x.priority === "High" ||
        (x.priority_score ?? 0) >= 7
    ).length;


  if (loading) {

    return (

      <Layout role="officer">

        <section className="panel">

          <div className="empty-state">

            <h3>
              Loading analytics...
            </h3>

          </div>

        </section>

      </Layout>

    );

  }


  return (

    <Layout role="officer">

      <div className="page-heading">

        <div>

          <h1>
            Officer Analytics
          </h1>

          <p>
            Overview of your assigned
            complaint workload.
          </p>

        </div>


        <button
          className="secondary-button"
          onClick={fetchComplaints}
        >
          🔄 Refresh
        </button>

      </div>


      {/* ====================================================
          STATISTICS
      ==================================================== */}

      <div className="stats-grid four">

        <StatCard
          title="Total"
          value={total}
          change="Assigned complaints"
          icon={<ClipboardList />}
        />

        <StatCard
          title="Assigned"
          value={assigned}
          change="Awaiting action"
          icon={<Clock3 />}
        />

        <StatCard
          title="In Progress"
          value={inProgress}
          change="Currently handled"
          icon={<Clock3 />}
        />

        <StatCard
          title="Resolved"
          value={resolved}
          change="Successfully resolved"
          icon={<CheckCircle2 />}
        />

      </div>


      {/* ====================================================
          HIGH PRIORITY
      ==================================================== */}

      <section className="panel">

        <div className="panel-title">

          <h3>
            ⚠️ High Priority Complaints
          </h3>

          <span>
            {highPriority}
          </span>

        </div>


        {highPriority === 0 ? (

          <div className="empty-state">

            <CheckCircle2 size={32} />

            <h3>
              No high priority complaints
            </h3>

            <p>
              There are currently no
              high-risk complaints assigned
              to you.
            </p>

          </div>

        ) : (

          <div className="table-wrap">

            <table>

              <thead>

                <tr>
                  <th>Complaint ID</th>
                  <th>Issue</th>
                  <th>Priority</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                </tr>

              </thead>


              <tbody>

                {complaints
                  .filter(
                    (x) =>
                      x.priority === "High" ||
                      (x.priority_score ?? 0) >= 7
                  )
                  .map(
                    (complaint) => (

                      <tr
                        key={
                          complaint.id ||
                          complaint.complaint_id
                        }
                      >

                        <td>
                          <strong>
                            {
                              complaint.complaint_id
                            }
                          </strong>
                        </td>

                        <td>
                          {complaint.title}
                        </td>

                        <td>
                          {complaint.priority}
                        </td>

                        <td>
                          {complaint.priority_score ??
                            0}
                          /10
                        </td>

                        <td>
                          {complaint.status}
                        </td>

                      </tr>

                    )
                  )}

              </tbody>

            </table>

          </div>

        )}

      </section>

    </Layout>

  );
}