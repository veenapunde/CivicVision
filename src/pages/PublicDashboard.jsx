import React, { useEffect, useMemo, useState } from "react";

import {
  MapPin,
  AlertTriangle,
  CheckCircle2,
  Clock3
} from "lucide-react";

import { Link } from "react-router-dom";

import Logo from "../components/Logo";

import ComplaintHeatmap from "../components/ComplaintHeatmap";


export default function PublicDashboard() {

  const [complaints, setComplaints] = useState([]);

  const [department, setDepartment] =
    useState("All Departments");

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ============================================================
  // FETCH COMPLAINTS
  // ============================================================

  useEffect(() => {

    const fetchComplaints = async () => {

      try {

        setLoading(true);

        setError("");


        const response = await fetch("http://127.0.0.1:8000/complaints/public")

        if (!response.ok) {

          throw new Error(
            "Failed to fetch complaints"
          );

        }


        const data =
          await response.json();


        console.log(
          "Public dashboard complaints:",
          data
        );


        setComplaints(
          Array.isArray(data)
            ? data
            : []
        );

      }

      catch (err) {

        console.error(
          "Public dashboard error:",
          err
        );


        setError(
          "Unable to load public dashboard data."
        );

      }

      finally {

        setLoading(false);

      }

    };


    fetchComplaints();

  }, []);


  // ============================================================
  // DEPARTMENT FILTER
  // ============================================================

  const departments = useMemo(() => {

    const values = complaints

      .map(
        (complaint) =>
          complaint.department
      )

      .filter(Boolean);


    return [
      ...new Set(values)
    ];

  }, [complaints]);


  // ============================================================
  // FILTERED COMPLAINTS
  // ============================================================

  const filteredComplaints = useMemo(() => {

    if (
      department === "All Departments"
    ) {

      return complaints;

    }


    return complaints.filter(
      (complaint) =>
        complaint.department ===
        department
    );

  }, [
    complaints,
    department
  ]);


  // ============================================================
  // HIGH PRIORITY
  // ============================================================

  const highPriority =
    filteredComplaints.filter(
      (complaint) =>
        complaint.priority === "High" ||
        Number(
          complaint.priority_score
        ) >= 7
    ).length;


  // ============================================================
  // ACTIVE COMPLAINTS
  // ============================================================

  const activeComplaints =
    filteredComplaints.filter(
      (complaint) =>
        complaint.status !== "Resolved"
    ).length;


  // ============================================================
  // RESOLVED TODAY
  // ============================================================

  const resolvedToday =
    filteredComplaints.filter(
      (complaint) => {

        if (
          complaint.status !== "Resolved" ||
          !complaint.resolved_at
        ) {

          return false;

        }


        const resolvedDate =
          new Date(
            complaint.resolved_at
          );


        const today =
          new Date();


        return (

          resolvedDate.getDate() ===
            today.getDate() &&

          resolvedDate.getMonth() ===
            today.getMonth() &&

          resolvedDate.getFullYear() ===
            today.getFullYear()

        );

      }

    ).length;


  // ============================================================
  // AVERAGE RESOLUTION TIME
  // ============================================================

  const avgResolution = useMemo(() => {

    const resolved =
      filteredComplaints.filter(
        (complaint) =>
          complaint.status === "Resolved" &&
          complaint.created_at &&
          complaint.resolved_at
      );


    if (resolved.length === 0) {

      return "—";

    }


    const totalDays =
      resolved.reduce(
        (total, complaint) => {

          const created =
            new Date(
              complaint.created_at
            );


          const completed =
            new Date(
              complaint.resolved_at
            );


          const difference =
            completed.getTime() -
            created.getTime();


          return (
            total +
            difference /
              (1000 * 60 * 60 * 24)
          );

        },
        0
      );


    return (
      totalDays /
      resolved.length
    ).toFixed(1);

  }, [filteredComplaints]);


  // ============================================================
  // TOP ISSUES
  // ============================================================

  const topIssues = useMemo(() => {

    const categoryCounts = {};


    filteredComplaints.forEach(
      (complaint) => {

        const category =
          complaint.category ||
          "Other";


        categoryCounts[category] =
          (categoryCounts[category] || 0) +
          1;

      }
    );


    return Object.entries(
      categoryCounts
    )

      .map(
        ([name, value]) => ({
          name,
          value
        })
      )

      .sort(
        (a, b) =>
          b.value - a.value
      )

      .slice(0, 5);

  }, [filteredComplaints]);


  // ============================================================
  // MAP PINS - OLD MAP
  // ============================================================

  const pins = useMemo(() => {

    const maxPins = Math.min(
      filteredComplaints.length,
      12
    );


    return filteredComplaints

      .slice(0, maxPins)

      .map(
        (complaint, index) => {

          const positions = [

            ["18%", "32%"],
            ["43%", "48%"],
            ["67%", "24%"],
            ["76%", "58%"],
            ["31%", "71%"],
            ["55%", "67%"],
            ["84%", "38%"],
            ["20%", "58%"],
            ["61%", "42%"],
            ["39%", "25%"],
            ["72%", "75%"],
            ["50%", "18%"]

          ];


          const [
            left,
            top
          ] =
            positions[
              index %
              positions.length
            ];


          let type = "low";


          if (
            complaint.priority === "High" ||
            Number(
              complaint.priority_score
            ) >= 7
          ) {

            type = "high";

          }

          else if (
            complaint.priority === "Medium"
          ) {

            type = "medium";

          }


          return {

            left,

            top,

            type,

            id:
              complaint.complaint_id

          };

        }

      );

  }, [filteredComplaints]);


  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {

    return (

      <div className="public-page">

        <nav className="public-nav">

          <Logo />

          <div>

            <Link to="/">
              Home
            </Link>

            <Link
              to="/login"
              className="primary-button"
            >
              Login
            </Link>

          </div>

        </nav>


        <div
          className="public-container"
          style={{
            paddingTop: "80px",
            textAlign: "center"
          }}
        >

          <h2>
            Loading live city data...
          </h2>

          <p>
            Connecting to CivicVision backend.
          </p>

        </div>

      </div>

    );

  }


  // ============================================================
  // ERROR
  // ============================================================

  if (error) {

    return (

      <div className="public-page">

        <nav className="public-nav">

          <Logo />

          <div>

            <Link to="/">
              Home
            </Link>

            <Link
              to="/login"
              className="primary-button"
            >
              Login
            </Link>

          </div>

        </nav>


        <div
          className="public-container"
          style={{
            paddingTop: "80px",
            textAlign: "center"
          }}
        >

          <h2>
            Public Dashboard
          </h2>

          <p
            style={{
              color: "red"
            }}
          >

            {error}

          </p>

        </div>

      </div>

    );

  }


  // ============================================================
  // MAIN UI
  // ============================================================

  return (

    <div className="public-page">


      {/* ======================================================
          NAVBAR
      ====================================================== */}

      <nav className="public-nav">

        <Logo />

        <div>

          <Link to="/">
            Home
          </Link>

          <Link
            to="/login"
            className="primary-button"
          >
            Login
          </Link>

        </div>

      </nav>


      <div className="public-container">


        {/* ====================================================
            HEADING
        ==================================================== */}

        <div className="public-heading">

          <div>

            <span className="eyebrow">
              REAL-TIME CIVIC TRANSPARENCY
            </span>


            <h1>
              Live City Dashboard
            </h1>


            <p>
              See complaint trends and
              resolution activity across
              the city.
            </p>

          </div>


          {/* Department filter */}

          <select

            value={department}

            onChange={(e) =>
              setDepartment(
                e.target.value
              )
            }

          >

            <option>
              All Departments
            </option>


            {departments.map(
              (dept) => (

                <option
                  key={dept}
                  value={dept}
                >

                  {dept}

                </option>

              )
            )}

          </select>

        </div>


        {/* ====================================================
            PUBLIC STATS
        ==================================================== */}

        <div className="public-stats">


          <Metric
            icon={
              <AlertTriangle />
            }
            title="High Priority"
            value={highPriority}
          />


          <Metric
            icon={
              <Clock3 />
            }
            title="Active Complaints"
            value={activeComplaints}
          />


          <Metric
            icon={
              <CheckCircle2 />
            }
            title="Resolved Today"
            value={resolvedToday}
          />


          <Metric
            icon={
              <Clock3 />
            }
            title="Avg Resolution"
            value={
              avgResolution === "—"
                ? "—"
                : `${avgResolution} days`
            }
          />

        </div>


        {/* ====================================================
            REAL HEATMAP
        ==================================================== */}

        <section
          style={{
            marginTop: "24px"
          }}
        >

          <ComplaintHeatmap />

        </section>


        {/* ====================================================
            TOP ISSUES
        ==================================================== */}

        <section
          className="panel"
          style={{
            marginTop: "20px"
          }}
        >

          <div className="panel-title">

            <div>

              <h3>
                Top Issues
              </h3>

              <span>
                Most reported complaint categories
              </span>

            </div>

          </div>


          {topIssues.length === 0 ? (

            <p>
              No complaint data available.
            </p>

          ) : (

            <div>

              {topIssues.map(
                (issue) => (

                  <div
                    className="issue-row"
                    key={issue.name}
                  >

                    <span>
                      {issue.name}
                    </span>

                    <b>
                      {issue.value}
                    </b>

                  </div>

                )
              )}

            </div>

          )}

        </section>


        {/* ====================================================
            TRANSPARENCY SUMMARY
        ==================================================== */}

        <section
          className="panel"
          style={{
            marginTop: "20px"
          }}
        >

          <div className="panel-title">

            <h3>
              Public Transparency Summary
            </h3>

            <span>
              Live database
            </span>

          </div>


          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "16px"
            }}
          >

            <div>

              <span>
                Total complaints
              </span>

              <h2>
                {filteredComplaints.length}
              </h2>

            </div>


            <div>

              <span>
                Resolved
              </span>

              <h2>

                {
                  filteredComplaints.filter(
                    (c) =>
                      c.status ===
                      "Resolved"
                  ).length
                }

              </h2>

            </div>


            <div>

              <span>
                Submitted
              </span>

              <h2>

                {
                  filteredComplaints.filter(
                    (c) =>
                      c.status ===
                      "Submitted"
                  ).length
                }

              </h2>

            </div>


            <div>

              <span>
                Under Review
              </span>

              <h2>

                {
                  filteredComplaints.filter(
                    (c) =>
                      c.status ===
                      "Under Review"
                  ).length
                }

              </h2>

            </div>

          </div>

        </section>


      </div>

    </div>

  );

}


// ============================================================
// METRIC COMPONENT
// ============================================================

function Metric({
  icon,
  title,
  value
}) {

  return (

    <div className="metric">

      <div className="metric-icon">

        {icon}

      </div>


      <div>

        <span>
          {title}
        </span>

        <strong>
          {value}
        </strong>

      </div>

    </div>

  );

}