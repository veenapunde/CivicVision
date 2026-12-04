import React from "react";
import { FileText, Clock3, CheckCircle2, AlertTriangle, Timer } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import ComplaintRow from "../components/ComplaintRow";
import { complaints, statistics, trendData, categoryData } from "../data/mockData";

export default function CitizenDashboard() {
  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>Welcome back, Veena 👋</h1>
          <p>Here's what's happening in your city.</p>
        </div>
        <Link to="/citizen/new-complaint" className="primary-button">+ New Complaint</Link>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Complaints" value={statistics.total} change="↑ 12.5% vs last week" icon={<FileText />} />
        <StatCard title="In Progress" value={statistics.progress} change="↑ 8.2% vs last week" icon={<Clock3 />} />
        <StatCard title="Resolved" value={statistics.resolved} change="↑ 18.7% vs last week" icon={<CheckCircle2 />} />
        <StatCard title="High Priority" value={statistics.highPriority} change="↑ 15.4% vs last week" icon={<AlertTriangle />} danger />
        <StatCard title="Avg Resolution" value={statistics.avgResolution} change="↓ 9.3% faster" icon={<Timer />} />
      </div>

      <div className="chart-grid">
        <section className="panel wide">
          <div className="panel-title"><h3>Complaints Trend</h3><span>Last 7 days</span></div>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={trendData}>
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="complaints" stroke="#6d28d9" strokeWidth={3} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="panel">
          <div className="panel-title"><h3>Top Complaint Categories</h3><span>This Week</span></div>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100}>
                {categoryData.map((_, i) => <Cell key={i} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="legend-list">
            {categoryData.map(x => <span key={x.name}><i />{x.name} — {x.value}%</span>)}
          </div>
        </section>
      </div>

      <section className="panel">
        <div className="panel-title"><h3>Recent Complaints</h3><Link to="/citizen/complaints">View All</Link></div>
        <div className="complaint-list">{complaints.map(x => <ComplaintRow key={x.id} item={x} />)}</div>
      </section>
    </Layout>
  );
}