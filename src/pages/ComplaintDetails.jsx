import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  Sparkles
} from "lucide-react";

import Layout from "../components/Layout";
import PriorityBadge from "../components/PriorityBadge";

export default function ComplaintDetails() {

  const { id } = useParams();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");


  // ============================================================
  // FETCH SINGLE COMPLAINT
  // ============================================================

  useEffect(() => {

    const fetchComplaint = async () => {

      try {

        setLoading(true);
        setError("");

        // ------------------------------------------------------
        // GET AUTH TOKEN
        // ------------------------------------------------------

        const token =
          localStorage.getItem("civicvision_token") ||
          localStorage.getItem("token") ||
          "";

        console.log("Complaint Details ID:", id);
        console.log(
          "Authentication token available:",
          !!token
        );


        // ------------------------------------------------------
        // TOKEN CHECK
        // ------------------------------------------------------

        if (!token) {

          throw new Error(
            "Authentication token not found. Please login again."
          );

        }


        // ------------------------------------------------------
        // FETCH SINGLE COMPLAINT
        // ------------------------------------------------------

        const response = await fetch(
          `http://127.0.0.1:8000/complaints/${id}`,
          {
            method: "GET",

            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json"
            }
          }
        );


        // ------------------------------------------------------
        // HANDLE RESPONSE
        // ------------------------------------------------------

        const data =
          await response.json().catch(() => null);


        console.log(
          "Complaint Details API Response:",
          response.status,
          data
        );


        if (!response.ok) {

          if (response.status === 401) {

            throw new Error(
              "Your session has expired. Please login again."
            );

          }

          if (response.status === 403) {

            throw new Error(
              "You do not have permission to view this complaint."
            );

          }

          if (response.status === 404) {

            throw new Error(
              "Complaint not found."
            );

          }

          throw new Error(
            data?.detail ||
            "Failed to fetch complaint details."
          );

        }


        // ------------------------------------------------------
        // SET COMPLAINT
        // ------------------------------------------------------

        setComplaint(data);

      } catch (err) {

        console.error(
          "Error loading complaint:",
          err
        );

        setError(
          err.message ||
          "Unable to load complaint details."
        );

      } finally {

        setLoading(false);

      }

    };


    if (id) {
      fetchComplaint();
    }

  }, [id]);


  // ============================================================
  // LOADING SCREEN
  // ============================================================

  if (loading) {

    return (
      <Layout>

        <div className="panel empty-state">

          <h2>
            Loading Complaint...
          </h2>

          <p>
            Fetching complaint details from CivicVision.
          </p>

        </div>

      </Layout>
    );

  }


  // ============================================================
  // ERROR SCREEN
  // ============================================================

  if (error || !complaint) {

    return (
      <Layout>

        <div className="panel empty-state">

          <h2>
            Complaint Not Found
          </h2>

          <p>
            {error || "This complaint does not exist."}
          </p>

        </div>

      </Layout>
    );

  }


  // ============================================================
  // COMPLAINT DATA
  // ============================================================

  const riskScore =
    complaint.priority_score ?? 0;


  const status =
    complaint.status || "Submitted";


  // ============================================================
  // TIMELINE STATUS
  // ============================================================

  const isAssigned =
    [
      "Assigned",
      "In Progress",
      "Under Review",
      "Resolved"
    ].includes(status);


  const isInProgress =
    [
      "In Progress",
      "Under Review",
      "Resolved"
    ].includes(status);


  const isUnderReview =
    [
      "Under Review",
      "Resolved"
    ].includes(status);


  const isResolved =
    status === "Resolved";


  // ============================================================
  // MAIN UI
  // ============================================================

  return (

    <Layout>

      {/* ======================================================
          PAGE HEADING
      ====================================================== */}

      <div className="page-heading">

        <div>

          <span className="muted">
            Complaint ID
          </span>

          <h1>
            {complaint.complaint_id ||
              complaint.id}
          </h1>

        </div>

        <PriorityBadge
          value={
            complaint.priority ||
            "Medium"
          }
        />

      </div>


      {/* ======================================================
          COMPLAINT OVERVIEW
      ====================================================== */}

      <div className="panel complaint-detail">

        <div className="detail-top">

          <div>

            <h2>
              {complaint.title}
            </h2>

            <p>
              {complaint.description}
            </p>

            <span>

              <MapPin size={15} />

              {complaint.location}

            </span>

          </div>


          <div className="status-pill">

            {complaint.status ||
              "Submitted"}

          </div>

        </div>

      </div>


      {/* ======================================================
          AI INFORMATION
      ====================================================== */}

      <div className="ai-grid">


        {/* --------------------------------------------------
            CLASSIFICATION
        -------------------------------------------------- */}

        <div className="panel">

          <span className="muted">
            AI Classification
          </span>

          <h2>
            {complaint.category}
          </h2>

          <small className="success-text">

            AI classification completed

          </small>

        </div>


        {/* --------------------------------------------------
            RISK SCORE
        -------------------------------------------------- */}

        <div className="panel">

          <span className="muted">
            Risk Score
          </span>

          <h2 className="risk-score">

            {riskScore}/10

          </h2>

          <small
            className={
              riskScore >= 7
                ? "danger-text"
                : "success-text"
            }
          >

            {riskScore >= 7
              ? "High public safety risk"
              : "Currently normal priority"
            }

          </small>

        </div>


        {/* --------------------------------------------------
            DEPARTMENT
        -------------------------------------------------- */}

        <div className="panel">

          <span className="muted">
            Assigned Department
          </span>

          <h2>

            {complaint.department ||
              "Pending AI Classification"}

          </h2>

          <small>

            {complaint.sla_deadline
              ? "SLA monitoring active"
              : "SLA monitoring pending"}

          </small>

        </div>

      </div>


      {/* ======================================================
          AI RECOMMENDED ACTION
      ====================================================== */}

      <div className="panel">

        <div className="ai-title">

          <Sparkles size={20} />

          AI Recommended Action

        </div>


        <div className="recommendation">

          <p>
            ✓ Complaint received and registered.
          </p>

          <p>
            ✓ AI classification completed.
          </p>

          <p>
            ✓ Risk and priority assessment generated.
          </p>

          <p>
            ✓ Responsible department identified.
          </p>

          <p>
            ✓ SLA monitoring will continue based on complaint priority.
          </p>

        </div>

      </div>


      {/* ======================================================
          STATUS TIMELINE
      ====================================================== */}

      <div className="panel timeline">

        <h3>
          Status Timeline
        </h3>


        {/* --------------------------------------------------
            SUBMITTED
        -------------------------------------------------- */}

        <div className="timeline-item">

          <div className="timeline-dot done">

            <CheckCircle2 size={15} />

          </div>

          <div>

            <strong>
              Complaint Submitted
            </strong>

            <span>
              Complaint successfully registered
            </span>

          </div>

        </div>


        {/* --------------------------------------------------
            ASSIGNED
        -------------------------------------------------- */}

        <div className="timeline-item">

          <div
            className={
              isAssigned
                ? "timeline-dot done"
                : "timeline-dot"
            }
          >

            {isAssigned && (
              <CheckCircle2 size={15} />
            )}

          </div>

          <div>

            <strong>
              Assigned to Department
            </strong>

            <span>

              {isAssigned
                ? complaint.department ||
                  "Department Assigned"
                : "Pending"}

            </span>

          </div>

        </div>


        {/* --------------------------------------------------
            IN PROGRESS
        -------------------------------------------------- */}

        <div className="timeline-item">

          <div
            className={
              isInProgress
                ? "timeline-dot done"
                : "timeline-dot"
            }
          >

            {isInProgress && (
              <CheckCircle2 size={15} />
            )}

          </div>

          <div>

            <strong>
              In Progress
            </strong>

            <span>

              {isInProgress
                ? "Officer is working on the complaint"
                : "Pending"}

            </span>

          </div>

        </div>


        {/* --------------------------------------------------
            UNDER REVIEW
        -------------------------------------------------- */}

        <div className="timeline-item">

          <div
            className={
              isUnderReview
                ? "timeline-dot done"
                : "timeline-dot"
            }
          >

            {isUnderReview && (
              <CheckCircle2 size={15} />
            )}

          </div>

          <div>

            <strong>
              Under Review
            </strong>

            <span>

              {isUnderReview
                ? "Complaint resolution is being reviewed"
                : "Pending"}

            </span>

          </div>

        </div>


        {/* --------------------------------------------------
            RESOLVED
        -------------------------------------------------- */}

        <div className="timeline-item">

          <div
            className={
              isResolved
                ? "timeline-dot done"
                : "timeline-dot"
            }
          >

            {isResolved && (
              <CheckCircle2 size={15} />
            )}

          </div>

          <div>

            <strong>
              Resolved
            </strong>

            <span>

              {isResolved
                ? "Complaint successfully resolved"
                : "Pending"}

            </span>

          </div>

        </div>

      </div>

    </Layout>

  );

}