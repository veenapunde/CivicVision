import React from "react";
import { Link } from "react-router-dom";
import PriorityBadge from "./PriorityBadge";

export default function ComplaintRow({ item }) {

  // Prefer the CivicVision complaint ID.
  // Fall back to database ID if complaint_id is unavailable.
  const complaintId = item.complaint_id || item.id;

  return (
    <div className="complaint-row">

      {/* Complaint information */}
      <div>

        <strong>
          {item.title}
        </strong>

        <span>
          {complaintId} • {item.category}
        </span>

      </div>


      {/* Priority */}
      <PriorityBadge
        value={item.priority || "Medium"}
      />


      {/* Status */}
      <span className="status">
        {item.status || "Submitted"}
      </span>


      {/* View Details */}
      <Link
        className="small-button"
        to={`/citizen/complaints/${complaintId}`}
      >
        View
      </Link>

    </div>
  );
}