import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";

export default function Layout({ children, role = "citizen" }) {
  const title =
    role === "officer"
      ? "Officer"
      : role === "admin"
      ? "Admin"
      : "Citizen";

  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  const getToken = () =>
    localStorage.getItem("civicvision_token") ||
    localStorage.getItem("token") ||
    "";

  const getUnreadCount = async () => {
    try {
      const token = getToken();

      if (!token) {
        setUnreadCount(0);
        return;
      }

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/${role}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );

      if (!response.ok) {
        return;
      }

      const data = await response.json();

      const notifications = Array.isArray(data)
        ? data
        : Array.isArray(data?.notifications)
        ? data.notifications
        : Array.isArray(data?.data)
        ? data.data
        : Array.isArray(data?.result)
        ? data.result
        : [];

      const unread = notifications.filter(
        (notification) =>
          notification.is_read === false ||
          notification.is_read === 0 ||
          notification.read === false
      ).length;

      setUnreadCount(unread);
    } catch (err) {
      console.error("Notification badge error:", err);
    }
  };

  useEffect(() => {
    getUnreadCount();

    // Refresh the badge periodically so new notifications appear
    // without requiring a full page refresh.
    const interval = setInterval(getUnreadCount, 10000);

    const refreshBadge = () => getUnreadCount();
    window.addEventListener("civicvision-notifications-updated", refreshBadge);
    window.addEventListener("focus", refreshBadge);

    return () => {
      clearInterval(interval);
      window.removeEventListener(
        "civicvision-notifications-updated",
        refreshBadge
      );
      window.removeEventListener("focus", refreshBadge);
    };
  }, [role]);

  return (
    <div className="app-shell">
      <Sidebar role={role} />

      <div className="main-shell">
        <div
          style={{
            position: "relative",
            zIndex: 20
          }}
        >
          <Navbar role={title} />

          {unreadCount > 0 && (
            <button
              type="button"
              aria-label={`${unreadCount} unread notifications`}
              onClick={() => navigate(`/${role}/notifications`)}
              style={styles.notificationBadge}
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </button>
          )}
        </div>

        <main className="page-content">{children}</main>
      </div>
    </div>
  );
}

const styles = {
  notificationBadge: {
    position: "absolute",
    top: "9px",
    right: "184px",
    minWidth: "18px",
    height: "18px",
    padding: "0 5px",
    border: "2px solid white",
    borderRadius: "999px",
    background: "#ef4444",
    color: "white",
    fontSize: "10px",
    fontWeight: "800",
    lineHeight: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    boxSizing: "border-box",
    zIndex: 50,
    boxShadow: "0 1px 4px rgba(0,0,0,0.2)"
  }
};
