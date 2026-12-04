import React from "react";
export default function PriorityBadge({ value }) {
  const cls = value >= 8 ? "high" : value >= 5 ? "medium" : "low";
  return <span className={`badge ${cls}`}>Priority {value}</span>;
}