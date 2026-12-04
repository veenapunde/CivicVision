import React from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

// ============================================================
// PUBLIC
// ============================================================

import Landing from "./pages/Landing";
import Login from "./pages/Login";
import PublicDashboard from "./pages/PublicDashboard";

// ============================================================
// CITIZEN
// ============================================================

import CitizenDashboard from "./pages/CitizenDashboard";
import SubmitComplaint from "./pages/SubmitComplaint";
import MyComplaints from "./pages/MyComplaints";
import ComplaintDetails from "./pages/ComplaintDetails";

// ============================================================
// OFFICER
// ============================================================

import OfficerDashboard from "./pages/OfficerDashboard";
import OfficerComplaintDetails from "./pages/OfficerComplaintDetails";
import OfficerAssignedComplaints from "./pages/OfficerAssignedComplaints";
import OfficerSLAMonitor from "./pages/OfficerSLAMonitor";
import OfficerAnalytics from "./pages/OfficerAnalytics";

// ============================================================
// ADMIN
// ============================================================

import AdminDashboard from "./pages/AdminDashboard";
import AdminComplaints from "./pages/AdminComplaints";
import AdminComplaintDetails from "./pages/AdminComplaintDetails";
import AdminAnalytics from "./pages/AdminAnalytics";

// ============================================================
// COMMON
// ============================================================

import ProtectedRoute from "./components/ProtectedRoute";
import SimplePage from "./pages/SimplePage";
import Layout from "./components/Layout";


function NotificationsPage({ role }) {
  const [notifications, setNotifications] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const getToken = () =>
    localStorage.getItem("civicvision_token") ||
    localStorage.getItem("token") ||
    "";

  const normalizeNotifications = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.notifications)) return data.notifications;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.result)) return data.result;
    return [];
  };

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/${role}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail?.message ||
            data?.detail ||
            "Failed to load notifications."
        );
      }

      setNotifications(normalizeNotifications(data));
    } catch (err) {
      console.error("Notifications error:", err);
      setError(
        err.message || "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchNotifications();
  }, [role]);

  const markAsRead = async (notificationId) => {
    try {
      const token = getToken();

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/${notificationId}/read`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data?.detail?.message ||
            data?.detail ||
            "Failed to mark notification as read."
        );
      }

      setNotifications((current) =>
        current.map((notification) =>
          String(
            notification.notification_id ??
              notification.id
          ) === String(notificationId)
            ? {
                ...notification,
                is_read: true,
                read: true,
                read_at: new Date().toISOString()
              }
            : notification
        )
      );
    } catch (err) {
      console.error("Mark notification read error:", err);
      setError(err.message || "Unable to update notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      const token = getToken();

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/read-all/${role}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data?.detail?.message ||
            data?.detail ||
            "Failed to mark all notifications as read."
        );
      }

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          is_read: true,
          read: true,
          read_at: notification.read_at || new Date().toISOString()
        }))
      );
    } catch (err) {
      console.error("Mark all notifications error:", err);
      setError(err.message || "Unable to mark all notifications as read.");
    }
  };

  const unreadCount = notifications.filter(
    (notification) =>
      notification.is_read === false ||
      notification.is_read === 0 ||
      notification.read === false
  ).length;

  return (
    <Layout role={role}>
      <div style={notificationStyles.page}>
        <div style={notificationStyles.header}>
          <div>
            <h1 style={notificationStyles.title}>Notifications</h1>
            <p style={notificationStyles.subtitle}>
              View your latest complaint and system notifications.
            </p>
          </div>

          <button
            className="secondary-button"
            onClick={fetchNotifications}
            disabled={loading}
          >
            🔄 Refresh
          </button>
        </div>

        {error && (
          <div style={notificationStyles.error}>
            <strong>⚠️ {error}</strong>
          </div>
        )}

        <div style={notificationStyles.toolbar}>
          <span style={notificationStyles.count}>
            🔔 {notifications.length} notification
            {notifications.length === 1 ? "" : "s"}
            {unreadCount > 0
              ? ` • ${unreadCount} unread`
              : " • All caught up"}
          </span>

          {unreadCount > 0 && (
            <button
              className="primary-button"
              onClick={markAllAsRead}
            >
              ✓ Mark All as Read
            </button>
          )}
        </div>

        {loading ? (
          <div style={notificationStyles.empty}>
            <div style={notificationStyles.emptyIcon}>🔔</div>
            <h3>Loading notifications...</h3>
          </div>
        ) : notifications.length === 0 ? (
          <div style={notificationStyles.empty}>
            <div style={notificationStyles.emptyIcon}>🔕</div>
            <h3>No notifications</h3>
            <p>You are all caught up.</p>
          </div>
        ) : (
          <div style={notificationStyles.list}>
            {notifications.map((notification, index) => {
              const id =
                notification.notification_id ??
                notification.id ??
                index;

              const isUnread =
                notification.is_read === false ||
                notification.is_read === 0 ||
                notification.read === false;

              const title =
                notification.title ||
                notification.subject ||
                notification.type ||
                "CivicVision Notification";

              const message =
                notification.message ||
                notification.description ||
                notification.content ||
                "You have a new CivicVision notification.";

              const createdAt =
                notification.created_at ||
                notification.timestamp ||
                notification.sent_at;

              return (
                <div
                  key={id}
                  style={{
                    ...notificationStyles.card,
                    ...(isUnread
                      ? notificationStyles.unread
                      : {})
                  }}
                >
                  <div style={notificationStyles.icon}>
                    {isUnread ? "🔔" : "✓"}
                  </div>

                  <div style={notificationStyles.body}>
                    <div style={notificationStyles.cardTop}>
                      <h3 style={notificationStyles.cardTitle}>
                        {title}
                      </h3>

                      {isUnread && (
                        <span style={notificationStyles.unreadBadge}>
                          NEW
                        </span>
                      )}
                    </div>

                    <p style={notificationStyles.message}>
                      {message}
                    </p>

                    {createdAt && (
                      <span style={notificationStyles.time}>
                        {new Date(createdAt).toLocaleString()}
                      </span>
                    )}
                  </div>

                  {isUnread && (
                    <button
                      style={notificationStyles.readButton}
                      onClick={() => markAsRead(id)}
                    >
                      Mark as Read
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}

const notificationStyles = {
  page: {
    padding: "30px",
    maxWidth: "1200px",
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
  toolbar: {
    background: "white",
    borderRadius: "14px",
    padding: "16px 20px",
    marginBottom: "16px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },
  count: {
    color: "#475467",
    fontWeight: "600"
  },
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "14px"
  },
  card: {
    background: "white",
    border: "1px solid #eaecf0",
    borderRadius: "14px",
    padding: "18px",
    display: "flex",
    alignItems: "flex-start",
    gap: "15px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
  },
  unread: {
    borderLeft: "4px solid #6d28d9",
    background: "#faf9ff"
  },
  icon: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    background: "#ede9fe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "19px",
    flexShrink: 0
  },
  body: {
    flex: 1,
    minWidth: 0
  },
  cardTop: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  cardTitle: {
    margin: 0,
    color: "#101828",
    fontSize: "17px"
  },
  unreadBadge: {
    background: "#6d28d9",
    color: "white",
    fontSize: "10px",
    fontWeight: "700",
    padding: "4px 7px",
    borderRadius: "10px"
  },
  message: {
    color: "#475467",
    margin: "7px 0",
    lineHeight: 1.5
  },
  time: {
    color: "#98a2b3",
    fontSize: "12px"
  },
  readButton: {
    border: "1px solid #d0d5dd",
    background: "white",
    color: "#5b21b6",
    padding: "8px 12px",
    borderRadius: "8px",
    cursor: "pointer",
    fontWeight: "600",
    whiteSpace: "nowrap"
  },
  error: {
    background: "#fee4e2",
    color: "#b42318",
    padding: "14px 18px",
    borderRadius: "12px",
    marginBottom: "15px"
  },
  empty: {
    background: "white",
    borderRadius: "16px",
    padding: "70px 20px",
    textAlign: "center",
    color: "#667085",
    boxShadow: "0 2px 10px rgba(0,0,0,0.05)"
  },
  emptyIcon: {
    fontSize: "45px",
    marginBottom: "10px"
  }
};

export default function App() {
  return (
    <Routes>

      {/* ======================================================
          PUBLIC
      ====================================================== */}

      <Route
        path="/"
        element={<Landing />}
      />

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/public-dashboard"
        element={<PublicDashboard />}
      />


      {/* ======================================================
          CITIZEN
      ====================================================== */}

      <Route
        path="/citizen/dashboard"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <CitizenDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/citizen/new-complaint"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <SubmitComplaint />
          </ProtectedRoute>
        }
      />

      <Route
        path="/citizen/complaints"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <MyComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/citizen/complaints/:id"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <ComplaintDetails />
          </ProtectedRoute>
        }
      />

      {/* Citizen Notifications */}

      <Route
        path="/citizen/notifications"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <NotificationsPage role="citizen" />
          </ProtectedRoute>
        }
      />

      {/* Citizen Profile */}

      <Route
        path="/citizen/profile"
        element={
          <ProtectedRoute allowedRoles={["citizen"]}>
            <SimplePage
              role="citizen"
              title="My Profile"
              description="View and manage your CivicVision profile."
            />
          </ProtectedRoute>
        }
      />


      {/* ======================================================
          OFFICER
      ====================================================== */}

      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["officer"]}>
            <OfficerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/officer/complaints"
        element={
          <ProtectedRoute allowedRoles={["officer"]}>
            <OfficerAssignedComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/officer/complaints/:id"
        element={
          <ProtectedRoute allowedRoles={["officer"]}>
            <OfficerComplaintDetails />
          </ProtectedRoute>
        }
      />

      <Route
        path="/officer/sla"
        element={
          <ProtectedRoute allowedRoles={["officer"]}>
            <OfficerSLAMonitor />
          </ProtectedRoute>
        }
      />

      <Route
        path="/officer/analytics"
        element={
          <ProtectedRoute allowedRoles={["officer"]}>
            <OfficerAnalytics />
          </ProtectedRoute>
        }
      />


      {/* ======================================================
          ADMIN
      ====================================================== */}

      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Admin All Complaints — REAL BACKEND PAGE */}

      <Route
        path="/admin/complaints"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminComplaints />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/complaints/:id"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminComplaintDetails />
          </ProtectedRoute>
        }
      />

      {/* Admin AI Analytics — REAL ANALYTICS PAGE */}

      <Route
        path="/admin/analytics"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminAnalytics />
          </ProtectedRoute>
        }
      />

      {/* Admin Notifications */}

      <Route
        path="/admin/notifications"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <NotificationsPage role="admin" />
          </ProtectedRoute>
        }
      />

      {/* Admin Profile */}

      <Route
        path="/admin/profile"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SimplePage
              role="admin"
              title="Admin Profile"
              description="View and manage administrator profile."
            />
          </ProtectedRoute>
        }
      />


      {/* ======================================================
          UNKNOWN URL
      ====================================================== */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  );
}
