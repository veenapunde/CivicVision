import React, { useEffect, useState } from "react";
import { Bell, Search, CheckCheck } from "lucide-react";

export default function Navbar({ role = "Citizen" }) {

  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [loading, setLoading] = useState(false);

  // Backend expects lowercase role
  const currentRole = role.toLowerCase();

  // ============================================================
  // FETCH NOTIFICATIONS
  // ============================================================

  const fetchNotifications = async () => {

    try {

      setLoading(true);

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/${currentRole}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch notifications");
      }

      const data = await response.json();

      setNotifications(data);

    } catch (error) {

      console.error(
        "Notification error:",
        error
      );

    } finally {

      setLoading(false);

    }
  };


  // ============================================================
  // LOAD NOTIFICATIONS
  // ============================================================

  useEffect(() => {

    fetchNotifications();

  }, [currentRole]);


  // ============================================================
  // UNREAD COUNT
  // ============================================================

  const unreadCount = notifications.filter(
    (notification) =>
      notification.is_read === 0
  ).length;


  // ============================================================
  // MARK ONE AS READ
  // ============================================================

  const markAsRead = async (notificationId) => {

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/${notificationId}/read`,
        {
          method: "PATCH"
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to mark notification as read"
        );
      }

      // Refresh notifications
      fetchNotifications();

    } catch (error) {

      console.error(
        "Mark read error:",
        error
      );

    }
  };


  // ============================================================
  // MARK ALL AS READ
  // ============================================================

  const markAllAsRead = async () => {

    try {

      const response = await fetch(
        `http://127.0.0.1:8000/notifications/read-all/${currentRole}`,
        {
          method: "PATCH"
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to mark all notifications as read"
        );
      }

      fetchNotifications();

    } catch (error) {

      console.error(
        "Mark all read error:",
        error
      );

    }
  };


  return (
    <header className="navbar">

      {/* =====================================================
          SEARCH
      ===================================================== */}

      <div className="search-box">

        <Search size={18} />

        <input
          placeholder="Search complaints, ID, keywords..."
        />

      </div>


      {/* =====================================================
          USER AREA
      ===================================================== */}

      <div
        className="nav-user"
        style={{
          position: "relative"
        }}
      >

        {/* =================================================
            NOTIFICATION BUTTON
        ================================================= */}

        <button
          className="icon-button"
          onClick={() =>
            setShowNotifications(
              !showNotifications
            )
          }
          title="Notifications"
          style={{
            position: "relative",
            cursor: "pointer"
          }}
        >

          <Bell size={19} />

          {/* Unread Badge */}

          {unreadCount > 0 && (

            <span
              style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                minWidth: "18px",
                height: "18px",
                padding: "0 4px",
                borderRadius: "10px",
                background: "#ef4444",
                color: "white",
                fontSize: "10px",
                fontWeight: "700",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: "2px solid white"
              }}
            >
              {unreadCount}
            </span>

          )}

        </button>


        {/* =================================================
            NOTIFICATION DROPDOWN
        ================================================= */}

        {showNotifications && (

          <div
            style={{
              position: "absolute",
              top: "48px",
              right: "70px",
              width: "360px",
              maxHeight: "450px",
              overflowY: "auto",
              background: "white",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              boxShadow:
                "0 10px 30px rgba(0,0,0,0.15)",
              zIndex: 9999
            }}
          >

            {/* Header */}

            <div
              style={{
                padding: "14px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                borderBottom:
                  "1px solid #e5e7eb"
              }}
            >

              <strong>
                Notifications
              </strong>

              {unreadCount > 0 && (

                <button
                  onClick={markAllAsRead}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "#2563eb",
                    cursor: "pointer",
                    fontSize: "12px",
                    display: "flex",
                    alignItems: "center",
                    gap: "4px"
                  }}
                >

                  <CheckCheck size={15} />

                  Mark all read

                </button>

              )}

            </div>


            {/* Loading */}

            {loading && (

              <div
                style={{
                  padding: "20px",
                  textAlign: "center",
                  color: "#6b7280"
                }}
              >
                Loading notifications...
              </div>

            )}


            {/* No notifications */}

            {!loading &&
              notifications.length === 0 && (

                <div
                  style={{
                    padding: "30px 20px",
                    textAlign: "center",
                    color: "#6b7280"
                  }}
                >

                  <Bell
                    size={30}
                    style={{
                      marginBottom: "8px"
                    }}
                  />

                  <div>
                    No notifications
                  </div>

                </div>

              )}


            {/* Notification List */}

            {!loading &&
              notifications.map(
                (notification) => (

                  <div
                    key={notification.id}
                    style={{
                      padding: "14px 16px",
                      borderBottom:
                        "1px solid #f1f5f9",
                      background:
                        notification.is_read === 0
                          ? "#eff6ff"
                          : "white"
                    }}
                  >

                    <div
                      style={{
                        display: "flex",
                        justifyContent:
                          "space-between",
                        gap: "10px"
                      }}
                    >

                      <strong
                        style={{
                          fontSize: "14px"
                        }}
                      >
                        {notification.title}
                      </strong>

                      {notification.is_read === 0 && (

                        <span
                          style={{
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            background: "#2563eb",
                            marginTop: "5px"
                          }}
                        />

                      )}

                    </div>


                    <p
                      style={{
                        margin:
                          "6px 0 8px",
                        fontSize: "13px",
                        lineHeight: "1.4",
                        color: "#475569"
                      }}
                    >
                      {notification.message}
                    </p>


                    {notification.complaint_id && (

                      <div
                        style={{
                          fontSize: "11px",
                          color: "#64748b",
                          marginBottom: "8px"
                        }}
                      >
                        Complaint:{" "}
                        {notification.complaint_id}
                      </div>

                    )}


                    {/* Mark as read */}

                    {notification.is_read === 0 && (

                      <button
                        onClick={() =>
                          markAsRead(
                            notification.id
                          )
                        }
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#2563eb",
                          cursor: "pointer",
                          padding: "0",
                          fontSize: "12px"
                        }}
                      >
                        Mark as read
                      </button>

                    )}

                  </div>

                )
              )}

          </div>

        )}


        {/* =================================================
            USER
        ================================================= */}

        <div className="user-text">

          <strong>
            Veena Punde
          </strong>

          <span>
            {role}
          </span>

        </div>


        <div className="avatar">
          VP
        </div>

      </div>

    </header>
  );
}