import React, { useEffect, useState } from "react";
import Layout from "../components/Layout";
import ComplaintRow from "../components/ComplaintRow";

export default function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [categoryFilter, setCategoryFilter] =
    useState("All Categories");

  // ============================================
  // FETCH COMPLAINTS
  // ============================================

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        setError("");

        // Get JWT token
        const token =
          localStorage.getItem("civicvision_token") ||
          localStorage.getItem("token") ||
          "";

        console.log("========== MY COMPLAINTS DEBUG ==========");
        console.log("Token exists:", !!token);

        if (!token) {
          throw new Error(
            "Authentication token not found. Please login again."
          );
        }

        const response = await fetch(
          "http://127.0.0.1:8000/complaints/",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        console.log(
          "COMPLAINT API STATUS:",
          response.status
        );

        // Read response text first
        const responseText = await response.text();

        console.log(
          "COMPLAINT API RESPONSE:",
          responseText
        );

        if (!response.ok) {
          throw new Error(
            `Failed to fetch complaints: ${response.status} ${responseText}`
          );
        }

        let data;

        try {
          data = JSON.parse(responseText);
        } catch (jsonError) {
          console.error(
            "JSON parsing error:",
            jsonError
          );

          throw new Error(
            "Invalid response received from backend."
          );
        }

        console.log(
          "Complaints received:",
          data
        );

        setComplaints(
          Array.isArray(data) ? data : []
        );

      } catch (err) {
        console.error(
          "Error loading complaints:",
          err
        );

        setError(
          err.message ||
            "Unable to load complaints. Please make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);


  // ============================================
  // FILTER COMPLAINTS
  // ============================================

  const filteredComplaints = complaints.filter(
    (complaint) => {
      const searchText =
        search.toLowerCase();

      const matchesSearch =
        complaint.complaint_id
          ?.toLowerCase()
          .includes(searchText) ||
        complaint.title
          ?.toLowerCase()
          .includes(searchText) ||
        complaint.description
          ?.toLowerCase()
          .includes(searchText) ||
        complaint.location
          ?.toLowerCase()
          .includes(searchText);

      const matchesStatus =
        statusFilter === "All Status" ||
        complaint.status === statusFilter;

      const matchesCategory =
        categoryFilter === "All Categories" ||
        complaint.category === categoryFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory
      );
    }
  );


  // ============================================
  // UI
  // ============================================

  return (
    <Layout>

      {/* Page Heading */}
      <div className="page-heading">
        <div>
          <h1>My Complaints</h1>

          <p>
            Track every issue you have reported.
          </p>
        </div>
      </div>


      <section className="panel">

        {/* Filters */}
        <div className="filters">

          <input
            placeholder="Search complaints..."
            value={search}
            onChange={(e) =>
              setSearch(e.target.value)
            }
          />


          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
          >
            <option>All Status</option>
            <option>Submitted</option>
            <option>Assigned</option>
            <option>In Progress</option>
            <option>Resolved</option>
          </select>


          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value)
            }
          >
            <option>All Categories</option>
            <option>Road & Footpath</option>
            <option>Water Supply</option>
            <option>Sewage</option>
            <option>Garbage & Waste</option>
            <option>Street Light</option>
            <option>Electricity</option>
            <option>Public Safety</option>
            <option>Other</option>
          </select>

        </div>


        {/* Loading */}
        {loading && (
          <div className="empty-state">

            <h3>
              Loading complaints...
            </h3>

            <p>
              Fetching your complaints
              from CivicVision.
            </p>

          </div>
        )}


        {/* Error */}
        {!loading && error && (
          <div className="empty-state">

            <h3>
              Unable to load complaints
            </h3>

            <p>
              {error}
            </p>

          </div>
        )}


        {/* No complaints */}
        {!loading &&
          !error &&
          filteredComplaints.length === 0 && (
            <div className="empty-state">

              <h3>
                No complaints found
              </h3>

              <p>
                Try changing your search
                or filters.
              </p>

            </div>
          )}


        {/* Complaint List */}
        {!loading &&
          !error &&
          filteredComplaints.length > 0 && (

            <div className="complaint-list">

              {filteredComplaints.map(
                (complaint) => (

                  <ComplaintRow
                    key={
                      complaint.id ||
                      complaint.complaint_id
                    }
                    item={{
                      ...complaint,

                      id: complaint.id,

                      complaint_id:
                        complaint.complaint_id,

                      title:
                        complaint.title,

                      description:
                        complaint.description,

                      category:
                        complaint.category,

                      location:
                        complaint.location,

                      status:
                        complaint.status,

                      priority:
                        complaint.priority,

                      priority_score:
                        complaint.priority_score,

                      department:
                        complaint.department,
                    }}
                  />

                )
              )}

            </div>
          )}

      </section>

    </Layout>
  );
}