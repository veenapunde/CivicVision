import React from "react";
export default function StatCard({ title, value, change, icon, danger }) {
  return (
    <div className="stat-card">
      <div>
        <span className="muted">{title}</span>
        <h2>{value}</h2>
        <small className={danger ? "danger-text" : "success-text"}>{change}</small>
      </div>
      <div className="stat-icon">{icon}</div>
    </div>
  );
}