import React, { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock3,
  FileCheck2,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
  Building2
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
  Legend
} from "recharts";

import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import { getComplaints } from "../services/api";

export default function AdminAnalytics() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchComplaints = async () => {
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
      console.error("Admin analytics error:", err);
      setError(
        err?.message ||
          "Unable to load analytics. Please make sure the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  const total = complaints.length;

  const submitted = complaints.filter(
    (x) => x.status === "Submitted"
  ).length;

  const assigned = complaints.filter(
    (x) => x.status === "Assigned"
  ).length;

  const inProgress = complaints.filter(
    (x) => x.status === "In Progress"
  ).length;

  const resolved = complaints.filter(
    (x) => x.status === "Resolved"
  ).length;

  const active = total - resolved;

  const highPriority = complaints.filter(
    (x) => x.priority === "High" || x.priority === "Critical"
  ).length;

  const critical = complaints.filter(
    (x) => x.priority === "Critical"
  ).length;

  const slaBreached = complaints.filter((x) => {
    if (x.status === "Resolved" || !x.sla_deadline) return false;
    return new Date(x.sla_deadline) < new Date();
  }).length;

  const avgRiskScore = useMemo(() => {
    const values = complaints
      .map((x) => Number(x.priority_score))
      .filter((x) => Number.isFinite(x));

    if (!values.length) return "—";

    return (
      values.reduce((sum, value) => sum + value, 0) /
      values.length
    ).toFixed(1);
  }, [complaints]);

  const resolutionRate =
    total > 0 ? ((resolved / total) * 100).toFixed(1) : "0.0";

  const statusData = [
    { name: "Submitted", value: submitted },
    { name: "Assigned", value: assigned },
    { name: "In Progress", value: inProgress },
    { name: "Resolved", value: resolved }
  ];

  const categoryData = useMemo(() => {
    const counts = {};

    complaints.forEach((complaint) => {
      const category = complaint.category || "Unknown";
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [complaints]);

  const departmentData = useMemo(() => {
    const counts = {};

    complaints.forEach((complaint) => {
      const department = complaint.department || "Unassigned";
      counts[department] = (counts[department] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [complaints]);

  const priorityData = [
    {
      name: "Critical",
      value: complaints.filter((x) => x.priority === "Critical").length
    },
    {
      name: "High",
      value: complaints.filter((x) => x.priority === "High").length
    },
    {
      name: "Medium",
      value: complaints.filter((x) => x.priority === "Medium").length
    },
    {
      name: "Low",
      value: complaints.filter((x) => x.priority === "Low").length
    }
  ];

  const recentComplaints = useMemo(() => {
    return [...complaints]
      .sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      )
      .slice(0, 6);
  }, [complaints]);

  if (loading) {
    return (
      <Layout role="admin">
        <div style={styles.center}>
          <div style={styles.loadingIcon}>📊</div>
          <h2>Loading AI Analytics...</h2>
          <p>Fetching live complaint data from CivicVision.</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout role="admin">
      <div style={styles.page}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>AI Analytics</h1>
            <p style={styles.subtitle}>
              View complaint, risk, priority and department analytics.
            </p>
          </div>

          <button
            className="secondary-button"
            onClick={fetchComplaints}
            disabled={loading}
            style={styles.refreshButton}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {error && (
          <div style={styles.error}>
            <strong>⚠️ Unable to load analytics</strong>
            <p>{error}</p>
            <button
              className="primary-button"
              onClick={fetchComplaints}
            >
              Try Again
            </button>
          </div>
        )}

        {!error && (
          <>
            <div className="stats-grid four">
              <StatCard
                title="Total Complaints"
                value={total}
                change="Live database"
                icon={<FileCheck2 />}
              />

              <StatCard
                title="Active Complaints"
                value={active}
                change={`${resolutionRate}% resolved`}
                icon={<Activity />}
              />

              <StatCard
                title="High / Critical"
                value={highPriority}
                change={`${critical} critical`}
                icon={<AlertTriangle />}
                danger
              />

              <StatCard
                title="Resolved"
                value={resolved}
                change={`${resolutionRate}% resolution rate`}
                icon={<CheckCircle2 />}
              />
            </div>

            <div style={styles.secondaryGrid}>
              <Metric
                icon={<ShieldAlert size={20} />}
                title="Average Risk Score"
                value={avgRiskScore}
                subtitle="AI priority/risk score"
              />

              <Metric
                icon={<Clock3 size={20} />}
                title="SLA Breached"
                value={slaBreached}
                subtitle="Requires attention"
              />

              <Metric
                icon={<Building2 size={20} />}
                title="Departments"
                value={departmentData.length}
                subtitle="Departments receiving complaints"
              />

              <Metric
                icon={<Bot size={20} />}
                title="AI Pipeline"
                value="Active"
                subtitle="Classification → Risk → SOP"
              />
            </div>

            <div style={styles.chartGrid}>
              <ChartCard
                title="Complaint Status"
                icon={<BarChart3 size={20} />}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={statusData}>
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="value" name="Complaints" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard
                title="Priority Distribution"
                icon={<ShieldAlert size={20} />}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      label
                    >
                      {priorityData.map((entry, index) => (
                        <Cell key={`priority-${index}`} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>

            <div style={styles.chartGrid}>
              <ChartCard
                title="Category Distribution"
                icon={<TrendingUp size={20} />}
              >
                {categoryData.length === 0 ? (
                  <Empty text="No category data available." />
                ) : (
                  <ResponsiveContainer width="100%" height={340}>
                    <BarChart
                      data={categoryData}
                      layout="vertical"
                      margin={{ left: 30, right: 20 }}
                    >
                      <XAxis type="number" allowDecimals={false} />
                      <YAxis
                        type="category"
                        dataKey="name"
                        width={150}
                        tick={{ fontSize: 12 }}
                      />
                      <Tooltip />
                      <Bar dataKey="value" name="Complaints" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>

              <ChartCard
                title="Department Distribution"
                icon={<Building2 size={20} />}
              >
                {departmentData.length === 0 ? (
                  <Empty text="No department data available." />
                ) : (
                  <ResponsiveContainer width="100%" height={340}>
                    <BarChart data={departmentData}>
                      <XAxis
                        dataKey="name"
                        angle={-20}
                        textAnchor="end"
                        height={80}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis allowDecimals={false} />
                      <Tooltip />
                      <Bar dataKey="value" name="Complaints" />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </ChartCard>
            </div>

            <div style={styles.aiPanel}>
              <div style={styles.aiHeader}>
                <div>
                  <h2 style={styles.aiTitle}>🤖 CivicVision AI Insights</h2>
                  <p style={styles.aiSubtitle}>
                    Current intelligence generated from the live complaint
                    dataset.
                  </p>
                </div>
                <span style={styles.aiBadge}>AI ACTIVE</span>
              </div>

              <div style={styles.insightGrid}>
                <Insight
                  title="Classification"
                  text={`${total} complaint(s) are available for category and department analysis.`}
                />
                <Insight
                  title="Risk & Priority"
                  text={`${highPriority} complaint(s) are marked High or Critical priority.`}
                />
                <Insight
                  title="SLA Monitoring"
                  text={`${slaBreached} active complaint(s) currently have an SLA deadline in the past.`}
                />
                <Insight
                  title="Resolution"
                  text={`${resolved} complaint(s) are resolved, giving a ${resolutionRate}% resolution rate.`}
                />
              </div>
            </div>

            <div style={styles.tableCard}>
              <div style={styles.tableHeader}>
                <div>
                  <h2 style={styles.sectionTitle}>Recent Complaints</h2>
                  <p style={styles.sectionSubtitle}>
                    Latest complaints from the live database.
                  </p>
                </div>
              </div>

              {recentComplaints.length === 0 ? (
                <Empty text="No complaints available." />
              ) : (
                <div style={styles.tableWrap}>
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        <th style={styles.th}>Complaint ID</th>
                        <th style={styles.th}>Title</th>
                        <th style={styles.th}>Category</th>
                        <th style={styles.th}>Priority</th>
                        <th style={styles.th}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentComplaints.map((complaint) => (
                        <tr key={complaint.complaint_id || complaint.id}>
                          <td style={styles.td}>
                            <strong>
                              {complaint.complaint_id || complaint.id}
                            </strong>
                          </td>
                          <td style={styles.td}>
                            {complaint.title || "—"}
                          </td>
                          <td style={styles.td}>
                            {complaint.category || "—"}
                          </td>
                          <td style={styles.td}>
                            <span
                              style={{
                                ...styles.badge,
                                ...(complaint.priority === "Critical"
                                  ? styles.critical
                                  : complaint.priority === "High"
                                  ? styles.high
                                  : complaint.priority === "Medium"
                                  ? styles.medium
                                  : styles.low)
                              }}
                            >
                              {complaint.priority || "—"}
                            </span>
                          </td>
                          <td style={styles.td}>
                            {complaint.status || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}

function Metric({ icon, title, value, subtitle }) {
  return (
    <div style={styles.metric}>
      <div style={styles.metricIcon}>{icon}</div>
      <div>
        <div style={styles.metricTitle}>{title}</div>
        <div style={styles.metricValue}>{value}</div>
        <div style={styles.metricSubtitle}>{subtitle}</div>
      </div>
    </div>
  );
}

function ChartCard({ title, icon, children }) {
  return (
    <section style={styles.chartCard}>
      <div style={styles.chartHeader}>
        <h2 style={styles.sectionTitle}>
          {icon} {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function Insight({ title, text }) {
  return (
    <div style={styles.insight}>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function Empty({ text }) {
  return (
    <div style={styles.empty}>
      {text}
    </div>
  );
}

const styles = {
  page: {
    padding: "30px",
    maxWidth: "1500px",
    margin: "0 auto"
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "20px",
    marginBottom: "25px"
  },

  title: {
    margin: 0,
    color: "#101828",
    fontSize: "32px"
  },

  subtitle: {
    color: "#667085",
    marginTop: "8px",
    marginBottom: 0
  },

  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "8px"
  },

  center: {
    padding: "80px 30px",
    textAlign: "center",
    color: "#667085"
  },

  loadingIcon: {
    fontSize: "42px",
    marginBottom: "10px"
  },

  error: {
    background: "#fee4e2",
    color: "#b42318",
    padding: "20px",
    borderRadius: "14px",
    marginBottom: "20px"
  },

  secondaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "16px",
    marginTop: "18px"
  },

  metric: {
    background: "white",
    borderRadius: "14px",
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },

  metricIcon: {
    width: "44px",
    height: "44px",
    borderRadius: "12px",
    background: "#ede9fe",
    color: "#6d28d9",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },

  metricTitle: {
    color: "#667085",
    fontSize: "13px"
  },

  metricValue: {
    color: "#101828",
    fontSize: "25px",
    fontWeight: "700",
    marginTop: "3px"
  },

  metricSubtitle: {
    color: "#98a2b3",
    fontSize: "12px",
    marginTop: "2px"
  },

  chartGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "20px",
    marginTop: "20px"
  },

  chartCard: {
    background: "white",
    borderRadius: "16px",
    padding: "22px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
    minWidth: 0
  },

  chartHeader: {
    marginBottom: "10px"
  },

  sectionTitle: {
    margin: 0,
    color: "#101828",
    fontSize: "19px"
  },

  sectionSubtitle: {
    color: "#667085",
    marginTop: "6px"
  },

  aiPanel: {
    marginTop: "20px",
    background: "linear-gradient(135deg, #f5f3ff 0%, #ffffff 70%)",
    border: "1px solid #ddd6fe",
    borderRadius: "16px",
    padding: "25px",
    boxShadow: "0 4px 14px rgba(109,40,217,0.08)"
  },

  aiHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: "15px"
  },

  aiTitle: {
    margin: 0,
    color: "#5b21b6",
    fontSize: "22px"
  },

  aiSubtitle: {
    color: "#667085",
    marginTop: "6px"
  },

  aiBadge: {
    background: "#6d28d9",
    color: "white",
    padding: "7px 12px",
    borderRadius: "20px",
    fontSize: "11px",
    fontWeight: "700",
    whiteSpace: "nowrap"
  },

  insightGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
    gap: "15px"
  },

  insight: {
    background: "white",
    border: "1px solid #eaecf0",
    borderRadius: "12px",
    padding: "16px"
  },

  tableCard: {
    marginTop: "20px",
    background: "white",
    borderRadius: "16px",
    padding: "22px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },

  tableHeader: {
    marginBottom: "15px"
  },

  tableWrap: {
    overflowX: "auto"
  },

  table: {
    width: "100%",
    borderCollapse: "collapse"
  },

  th: {
    textAlign: "left",
    padding: "13px",
    borderBottom: "1px solid #eaecf0",
    color: "#667085",
    fontSize: "13px"
  },

  td: {
    padding: "14px 13px",
    borderBottom: "1px solid #f2f4f7",
    color: "#344054",
    fontSize: "14px"
  },

  badge: {
    display: "inline-block",
    padding: "5px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600"
  },

  critical: {
    background: "#fee4e2",
    color: "#b42318"
  },

  high: {
    background: "#ffedd5",
    color: "#c2410c"
  },

  medium: {
    background: "#fef3c7",
    color: "#92400e"
  },

  low: {
    background: "#dcfce7",
    color: "#166534"
  },

  empty: {
    padding: "40px",
    textAlign: "center",
    color: "#667085"
  }
};

export { AdminAnalytics };
