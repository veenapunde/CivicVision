import React from "react";
import { ShieldCheck } from "lucide-react";

export default function Logo() {
  return (
    <div className="brand">
      <div className="brand-icon">
        <ShieldCheck size={22} />
      </div>

      <div>
        <div className="brand-title">
          CivicVision
        </div>

        <div className="brand-subtitle">
          Intelligent Grievance System
        </div>
      </div>
    </div>
  );
}