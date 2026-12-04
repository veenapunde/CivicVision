import React, { useEffect, useMemo, useState } from "react";

import {
  Activity,
  Bot,
  FileCheck2,
  AlertTriangle,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import Layout from "../components/Layout";
import StatCard from "../components/StatCard";

// ============================================================
// AUTHENTICATED API
// ============================================================

import { getComplaints } from "../services/api";


// ============================================================
// ADMIN DASHBOARD
// ============================================================

export default function AdminDashboard() {

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // ============================================================
  // FETCH REAL COMPLAINTS
  // ============================================================

  useEffect(() => {

    const fetchComplaints = async () => {

      try {

        setLoading(true);
        setError("");

        // JWT authenticated request
        const data = await getComplaints();

        console.log(
          "Admin complaints:",
          data
        );

        setComplaints(data);

      } catch (err) {

        console.error(
          "Admin dashboard error:",
          err
        );

        setError(
          err.message ||
          "Unable to load admin dashboard data."
        );

      } finally {

        setLoading(false);

      }
    };


    fetchComplaints();

  }, []);


  // ============================================================
  // BASIC STATISTICS
  // ============================================================

  const totalComplaints =
    complaints.length;


  const activeComplaints =
    complaints.filter(
      (complaint) =>
        complaint.status !== "Resolved"
    ).length;


  const resolvedComplaints =
    complaints.filter(
      (complaint) =>
        complaint.status === "Resolved"
    ).length;


  const highPriority =
    complaints.filter(
      (complaint) =>
        complaint.priority === "High" ||
        Number(complaint.priority_score) >= 7
    ).length;


  const submittedComplaints =
    complaints.filter(
      (complaint) =>
        complaint.status === "Submitted"
    ).length;


  const inProgressComplaints =
    complaints.filter(
      (complaint) =>
        complaint.status === "In Progress"
    ).length;


  // ============================================================
  // SLA BREACHED
  // ============================================================

  const slaBreached =
    complaints.filter(
      (complaint) => {

        if (
          complaint.status === "Resolved" ||
          !complaint.sla_deadline
        ) {

          return false;

        }


        return (
          new Date(
            complaint.sla_deadline
          ) < new Date()
        );

      }
    ).length;


  // ============================================================
  // AVERAGE RESOLUTION TIME
  // ============================================================

  const avgResolutionDays =
    useMemo(() => {

      const resolvedWithDates =
        complaints.filter(
          (complaint) =>
            complaint.status === "Resolved" &&
            complaint.created_at &&
            complaint.resolved_at
        );


      if (
        resolvedWithDates.length === 0
      ) {

        return "—";

      }


      const totalDays =
        resolvedWithDates.reduce(
          (sum, complaint) => {

            const created =
              new Date(
                complaint.created_at
              );


            const resolved =
              new Date(
                complaint.resolved_at
              );


            const difference =
              resolved.getTime() -
              created.getTime();


            return (
              sum +
              difference /
                (1000 * 60 * 60 * 24)
            );

          },
          0
        );


      return (
        totalDays /
        resolvedWithDates.length
      ).toFixed(1);

    }, [complaints]);


  // ============================================================
  // STATUS CHART
  // ============================================================

  const statusData =
    useMemo(() => {

      const statuses = [
        "Submitted",
        "Assigned",
        "In Progress",
        "Under Review",
        "Resolved",
      ];


      return statuses.map(
        (status) => ({

          name: status,

          value:
            complaints.filter(
              (complaint) =>
                complaint.status === status
            ).length,

        })
      );

    }, [complaints]);


  // ============================================================
  // PRIORITY CHART
  // ============================================================

  const priorityData =
    useMemo(() => {

      return [

        {
          name: "High",

          value:
            complaints.filter(
              (c) =>
                c.priority === "High" ||
                Number(c.priority_score) >= 7
            ).length,
        },

        {
          name: "Medium",

          value:
            complaints.filter(
              (c) =>
                c.priority === "Medium" &&
                Number(c.priority_score) < 7
            ).length,
        },

        {
          name: "Low",

          value:
            complaints.filter(
              (c) =>
                c.priority === "Low"
            ).length,
        },

      ];

    }, [complaints]);


  // ============================================================
  // DEPARTMENT PERFORMANCE
  // ============================================================

  const departmentData =
    useMemo(() => {

      const departments = {};


      complaints.forEach(
        (complaint) => {

          const department =
            complaint.department ||
            "Unassigned";


          if (!departments[department]) {

            departments[department] = {

              total: 0,

              resolved: 0,

            };

          }


          departments[department]
            .total++;


          if (
            complaint.status ===
            "Resolved"
          ) {

            departments[department]
              .resolved++;

          }

        }
      );


      return Object.entries(
        departments
      )

        .map(
          ([name, data]) => ({

            name,

            value:
              data.total > 0
                ? Math.round(
                    (data.resolved /
                      data.total) *
                    100
                  )
                : 0,

          })
        )

        .sort(
          (a, b) =>
            b.value - a.value
        )

        .slice(0, 6);

    }, [complaints]);


  // ============================================================
  // LAST 7 DAYS TREND
  // ============================================================

  const trendData =
    useMemo(() => {

      const result = [];


      for (
        let i = 6;
        i >= 0;
        i--
      ) {

        const date =
          new Date();


        date.setHours(
          0,
          0,
          0,
          0
        );


        date.setDate(
          date.getDate() - i
        );


        const nextDate =
          new Date(date);


        nextDate.setDate(
          nextDate.getDate() + 1
        );


        const count =
          complaints.filter(
            (complaint) => {

              if (
                !complaint.created_at
              ) {

                return false;

              }


              const created =
                new Date(
                  complaint.created_at
                );


              return (
                created >= date &&
                created < nextDate
              );

            }
          ).length;


        result.push({

          day:
            date.toLocaleDateString(
              "en-IN",
              {
                day: "numeric",
                month: "short",
              }
            ),

          complaints:
            count,

        });

      }


      return result;

    }, [complaints]);


  // ============================================================
  // RECENT COMPLAINTS
  // ============================================================

  const recentComplaints =
    useMemo(() => {

      return [...complaints]

        .sort(
          (a, b) =>
            new Date(
              b.created_at || 0
            ) -
            new Date(
              a.created_at || 0
            )
        )

        .slice(0, 8);

    }, [complaints]);


  // ============================================================
  // EXPORT REPORT
  // ============================================================

  const exportReport = () => {

    if (
      complaints.length === 0
    ) {

      alert(
        "No complaints available."
      );

      return;

    }


    const headers = [

      "Complaint ID",

      "Title",

      "Category",

      "Location",

      "Priority",

      "Risk Score",

      "Department",

      "Status",

      "Created At",

    ];


    const rows =
      complaints.map(
        (complaint) => [

          complaint.complaint_id,

          `"${(
            complaint.title || ""
          ).replaceAll('"', '""')}"`,

          `"${(
            complaint.category || ""
          ).replaceAll('"', '""')}"`,

          `"${(
            complaint.location || ""
          ).replaceAll('"', '""')}"`,

          complaint.priority,

          complaint.priority_score,

          `"${(
            complaint.department || ""
          ).replaceAll('"', '""')}"`,

          complaint.status,

          complaint.created_at,

        ].join(",")
      );


    const csv = [

      headers.join(","),

      ...rows,

    ].join("\n");


    const blob =
      new Blob(
        [csv],
        {
          type: "text/csv",
        }
      );


    const url =
      URL.createObjectURL(
        blob
      );


    const link =
      document.createElement("a");


    link.href = url;


    link.download =
      "CivicVision_Admin_Report.csv";


    link.click();


    URL.revokeObjectURL(
      url
    );

  };


  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {

    return (

      <Layout role="admin">

        <div className="page-heading">

          <div>

            <h1>
              Admin Dashboard
            </h1>

            <p>
              Loading system analytics...
            </p>

          </div>

        </div>

      </Layout>

    );

  }


  // ============================================================
  // ERROR
  // ============================================================

  if (error) {

    return (

      <Layout role="admin">

        <div className="page-heading">

          <div>

            <h1>
              Admin Dashboard
            </h1>

            <p
              style={{
                color: "red",
              }}
            >
              {error}
            </p>

          </div>

        </div>

      </Layout>

    );

  }


  // ============================================================
  // UI
  // ============================================================

  return (

    <Layout role="admin">


      {/* ======================================================
          HEADER
      ====================================================== */}

      <div className="page-heading">

        <div>

          <h1>
            Admin Dashboard
          </h1>

          <p>
            System-wide grievance intelligence
            and performance.
          </p>

        </div>


        <button
          className="primary-button"
          onClick={exportReport}
        >
          Export Report
        </button>

      </div>


      {/* ======================================================
          STAT CARDS
      ====================================================== */}

      <div className="stats-grid four">

        <StatCard
          title="Total Complaints"
          value={totalComplaints}
          change="Live database"
          icon={<FileCheck2 />}
        />


        <StatCard
          title="Active Complaints"
          value={activeComplaints}
          change={`${submittedComplaints} submitted`}
          icon={<Activity />}
        />


        <StatCard
          title="High Priority"
          value={highPriority}
          change={`${slaBreached} SLA breached`}
          icon={<AlertTriangle />}
          danger
        />


        <StatCard
          title="Resolved"
          value={resolvedComplaints}
          change={`${inProgressComplaints} in progress`}
          icon={<CheckCircle2 />}
        />

      </div>


      {/* ======================================================
          SECONDARY STATS
      ====================================================== */}

      <div
        className="stats-grid four"
        style={{
          marginTop: "16px",
        }}
      >

        <StatCard
          title="Submitted"
          value={submittedComplaints}
          change="Awaiting assignment"
          icon={<FileCheck2 />}
        />


        <StatCard
          title="In Progress"
          value={inProgressComplaints}
          change="Currently active"
          icon={<Activity />}
        />


        <StatCard
          title="SLA Breached"
          value={slaBreached}
          change="Needs attention"
          icon={<AlertTriangle />}
          danger
        />


        <StatCard
          title="Avg Resolution"
          value={
            avgResolutionDays === "—"
              ? "—"
              : `${avgResolutionDays} Days`
          }
          change="Based on resolved cases"
          icon={<Clock3 />}
        />

      </div>


      {/* ======================================================
          COMPLAINT TREND + DEPARTMENT
      ====================================================== */}

      <div className="chart-grid">


        <section className="panel">

          <div className="panel-title">

            <h3>
              Complaint Trends
            </h3>

            <span>
              Last 7 days
            </span>

          </div>


          <ResponsiveContainer
            width="100%"
            height={300}
          >

            <BarChart
              data={trendData}
            >

              <XAxis
                dataKey="day"
              />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="complaints"
                fill="#6d28d9"
                radius={[
                  5,
                  5,
                  0,
                  0,
                ]}
              />

            </BarChart>

          </ResponsiveContainer>

        </section>


        <section className="panel">

          <div className="panel-title">

            <h3>
              Department Performance
            </h3>

          </div>


          <div className="progress-list">

            {departmentData.length === 0 ? (

              <p>
                No department data available.
              </p>

            ) : (

              departmentData.map(
                (department) => (

                  <div
                    key={
                      department.name
                    }
                  >

                    <div>

                      <span>
                        {department.name}
                      </span>

                      <b>
                        {department.value}%
                      </b>

                    </div>


                    <div className="progress">

                      <i
                        style={{
                          width:
                            `${department.value}%`,
                        }}
                      />

                    </div>

                  </div>

                )
              )

            )}

          </div>

        </section>

      </div>


      {/* ======================================================
          STATUS + PRIORITY
      ====================================================== */}

      <div className="chart-grid">


        <section className="panel">

          <div className="panel-title">

            <h3>
              Complaint Status
            </h3>

            <span>
              Live
            </span>

          </div>


          <ResponsiveContainer
            width="100%"
            height={280}
          >

            <PieChart>

              <Pie
                data={statusData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >

                {statusData.map(
                  (_, index) => (

                    <Cell
                      key={index}
                    />

                  )
                )}

              </Pie>


              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </section>


        <section className="panel">

          <div className="panel-title">

            <h3>
              Priority Distribution
            </h3>

            <span>
              Live
            </span>

          </div>


          <ResponsiveContainer
            width="100%"
            height={280}
          >

            <PieChart>

              <Pie
                data={priorityData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label
              >

                {priorityData.map(
                  (_, index) => (

                    <Cell
                      key={index}
                    />

                  )
                )}

              </Pie>


              <Tooltip />

              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </section>

      </div>


      {/* ======================================================
          AI AGENT PERFORMANCE
      ====================================================== */}

      <section className="panel">

        <div className="panel-title">

          <h3>
            AI Agent Performance
          </h3>

          <span>
            Model monitoring
          </span>

        </div>


        <div className="agent-grid">

          <Agent
            name="Classification Agent"
            value="Rule-based"
          />


          <Agent
            name="Priority Agent"
            value="Rule-based"
          />


          <Agent
            name="Duplicate Detection"
            value="Active"
          />


          <Agent
            name="Recommendation Agent"
            value="Pending"
          />

        </div>

      </section>


      {/* ======================================================
          RECENT COMPLAINTS
      ====================================================== */}

      <section
        className="panel"
        style={{
          marginTop: "20px",
        }}
      >

        <div className="panel-title">

          <h3>
            Recent Complaints
          </h3>

          <span>
            Latest 8
          </span>

        </div>


        <div
          style={{
            overflowX: "auto",
          }}
        >

          <table
            style={{
              width: "100%",
              borderCollapse:
                "collapse",
            }}
          >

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
                  Risk
                </th>

                <th>
                  Department
                </th>

                <th>
                  Status
                </th>

              </tr>

            </thead>


            <tbody>

              {recentComplaints.length === 0 ? (

                <tr>

                  <td
                    colSpan="6"
                    style={{
                      textAlign: "center",
                      padding: "20px",
                    }}
                  >
                    No complaints available.
                  </td>

                </tr>

              ) : (

                recentComplaints.map(
                  (complaint) => (

                    <tr
                      key={
                        complaint.id ||
                        complaint.complaint_id
                      }
                    >

                      <td>
                        {complaint.complaint_id}
                      </td>

                      <td>
                        {complaint.title}
                      </td>

                      <td>
                        {complaint.priority}
                      </td>

                      <td>
                        {complaint.priority_score}
                        /10
                      </td>

                      <td>
                        {complaint.department}
                      </td>

                      <td>
                        {complaint.status}
                      </td>

                    </tr>

                  )
                )

              )}

            </tbody>

          </table>

        </div>

      </section>


    </Layout>

  );

}


// ============================================================
// AI AGENT CARD
// ============================================================

function Agent({
  name,
  value,
}) {

  return (

    <div className="agent-card">

      <div className="agent-icon">

        <Bot size={20} />

      </div>


      <div>

        <strong>
          {name}
        </strong>

        <h2>
          {value}
        </h2>

        <span>
          Current status
        </span>

      </div>

    </div>

  );

}