import React, { useState } from "react";
import Layout from "../components/Layout";
import { useAuth } from "../context/AuthContext";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"; 

export default function SimplePage({ role, title, description }) {
  const { user, logout } = useAuth();
  const isProfile = title?.toLowerCase().includes("profile");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const handleReset = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (newPassword.length < 6) return setMsg({ type: "error", text: "Minimum 6 characters required." });
    if (newPassword !== confirmPassword) return setMsg({ type: "error", text: "Passwords do not match." });

    setLoading(true);
    try {
      const res = await fetch(
        `${API_BASE}/auth/reset-password?email=${encodeURIComponent(user?.email || "")}&new_password=${encodeURIComponent(newPassword)}`,
        { method: "POST" }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed");
      setMsg({ type: "success", text: "Password updated successfully!" });
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout role={role}>
      <div style={{ padding: "30px", maxWidth: "850px" }}>
        <div className="panel" style={{ padding: "28px", borderRadius: "16px", marginBottom: "20px" }}>
          <h1>{title}</h1>
          <p style={{ marginTop: "8px", color: "#667085" }}>{description}</p>
        </div>

        {isProfile && (
          <>
            <div className="panel" style={{ padding: "28px", borderRadius: "16px", marginBottom: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <div>
                  <h2 style={{ margin: 0 }}>{user?.name || "User"}</h2>
                  <p style={{ margin: "4px 0 0", color: "#667085" }}>{user?.email}</p>
                </div>
                <button onClick={logout} style={{ padding: "8px 16px", borderRadius: "8px", border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontWeight: "600", cursor: "pointer" }}>
                  Logout
                </button>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "10px" }}><b>Name:</b> {user?.name || "N/A"}</div>
                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "10px" }}><b>Email:</b> {user?.email || "N/A"}</div>
                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "10px", textTransform: "capitalize" }}><b>Role:</b> {user?.role || role}</div>
                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "10px" }}><b>ID:</b> #{user?.id ?? 1}</div>
              </div>
            </div>

            <div className="panel" style={{ padding: "28px", borderRadius: "16px" }}>
              <h3 style={{ marginTop: 0 }}>Change Password</h3>
              {msg.text && (
                <p style={{ padding: "10px", borderRadius: "8px", background: msg.type === "success" ? "#ecfdf5" : "#fef2f2", color: msg.type === "success" ? "#047857" : "#dc2626" }}>
                  {msg.text}
                </p>
              )}
              <form onSubmit={handleReset} style={{ display: "grid", gap: "12px", maxWidth: "380px" }}>
                <input type="password" required placeholder="New Password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
                <input type="password" required placeholder="Confirm Password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ padding: "10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
                <button type="submit" disabled={loading} style={{ padding: "10px 18px", borderRadius: "8px", border: "none", background: "#6366f1", color: "#fff", fontWeight: "600", cursor: "pointer", width: "fit-content" }}>
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}