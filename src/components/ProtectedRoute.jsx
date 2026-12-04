import React, { useEffect } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({
  children,
  allowedRoles = [],
}) {
  const { token, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Browser Back-Forward Cache (bfcache) se page restore hone par turant check karein
  useEffect(() => {
    const verifyAuthOnBack = () => {
      const storedToken =
        localStorage.getItem("token") ||
        localStorage.getItem("civicvision_token");

      if (!storedToken) {
        navigate("/login", { replace: true });
      }
    };

    window.addEventListener("pageshow", verifyAuthOnBack);
    return () => window.removeEventListener("pageshow", verifyAuthOnBack);
  }, [navigate]);

  const activeToken =
    token ||
    localStorage.getItem("token") ||
    localStorage.getItem("civicvision_token");

  const activeUser =
    user ||
    JSON.parse(
      localStorage.getItem("user") ||
        localStorage.getItem("civicvision_user") ||
        "null"
    );

  // ------------------------------------------------------------
  // NOT LOGGED IN
  // ------------------------------------------------------------
  if (!activeToken || !activeUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location }}
      />
    );
  }

  // ------------------------------------------------------------
  // ROLE CHECK
  // ------------------------------------------------------------
  const normalizedRole = activeUser.role?.toLowerCase();

  if (
    allowedRoles.length > 0 &&
    !allowedRoles.map((r) => r.toLowerCase()).includes(normalizedRole)
  ) {
    if (normalizedRole === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }
    if (normalizedRole === "officer") {
      return <Navigate to="/officer/dashboard" replace />;
    }
    if (normalizedRole === "citizen") {
      return <Navigate to="/citizen/dashboard" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // ------------------------------------------------------------
  // AUTHORIZED
  // ------------------------------------------------------------
  return children;
}