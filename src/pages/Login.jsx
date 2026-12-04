import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";

import Logo from "../components/Logo";
import { loginUser, registerUser } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [isRegister, setIsRegister] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  // ============================================================
  // LOGIN
  // ============================================================

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await loginUser(
        email.trim(),
        password
      );

      console.log("Login successful:", data);

      // --------------------------------------------------------
      // CHECK TOKEN
      // --------------------------------------------------------

      if (!data?.access_token) {
        throw new Error(
          "Login successful, but access token was not received."
        );
      }

      // --------------------------------------------------------
      // CHECK USER
      // --------------------------------------------------------

      if (!data?.user) {
        throw new Error(
          "Login successful, but user information was not received."
        );
      }

      const userRole = data.user.role;

      console.log("Logged-in user:", data.user);
      console.log("Logged-in role:", userRole);

      // --------------------------------------------------------
      // SAVE TOKEN
      // --------------------------------------------------------

      localStorage.setItem(
        "token",
        data.access_token
      );

      localStorage.setItem(
        "civicvision_token",
        data.access_token
      );

      // --------------------------------------------------------
      // SAVE USER
      // --------------------------------------------------------

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      localStorage.setItem(
        "civicvision_user",
        JSON.stringify(data.user)
      );

      console.log(
        "Token saved:",
        !!localStorage.getItem("token")
      );

      console.log(
        "User saved:",
        localStorage.getItem("user")
      );

      // --------------------------------------------------------
      // UPDATE AUTH CONTEXT
      // --------------------------------------------------------

      login(
        data.access_token,
        data.user
      );

      // --------------------------------------------------------
      // ROLE REDIRECT
      // --------------------------------------------------------

      let dashboardPath = "";

      if (userRole === "admin") {
        dashboardPath = "/admin/dashboard";
      } else if (userRole === "officer") {
        dashboardPath = "/officer/dashboard";
      } else if (userRole === "citizen") {
        dashboardPath = "/citizen/dashboard";
      } else {
        throw new Error(
          "Invalid user role received from server."
        );
      }

      console.log(
        "Redirecting to:",
        dashboardPath
      );

      // Full navigation ensures AuthContext reads
      // the newly saved authentication data.
      window.location.replace(
        dashboardPath
      );

    } catch (err) {
      console.error(
        "Login error:",
        err
      );

      let message =
        "Invalid email or password";

      if (typeof err === "string") {
        message = err;
      } else if (err?.message) {
        message = err.message;
      } else if (err?.detail) {
        message =
          typeof err.detail === "string"
            ? err.detail
            : JSON.stringify(err.detail);
      }

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const data = await registerUser(
        name.trim(),
        email.trim(),
        password
      );

      console.log(
        "Registration successful:",
        data
      );

      setSuccess(
        "Account created successfully! Please sign in."
      );

      setEmail(email);

      setName("");
      setPassword("");

      setIsRegister(false);

    } catch (err) {
      console.error(
        "Registration error:",
        err
      );

      let message =
        "Registration failed";

      if (typeof err === "string") {
        message = err;
      } else if (err?.message) {
        message = err.message;
      } else if (err?.detail) {
        message =
          typeof err.detail === "string"
            ? err.detail
            : JSON.stringify(err.detail);
      }

      setError(message);

    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="auth-page">

      {/* BRAND */}
      <div className="auth-brand">
        <Logo />
      </div>

      {/* AUTH CARD */}
      <div className="auth-card">

        <div className="auth-icon">
          <ShieldCheck />
        </div>

        <h1>
          {isRegister
            ? "Create your account"
            : "Welcome to CivicVision"}
        </h1>

        <p>
          {isRegister
            ? "Register to use the CivicVision grievance system."
            : "Sign in to manage your civic grievances."}
        </p>

        {/* ====================================================
            REGISTER FORM
        ==================================================== */}

        {isRegister ? (

          <form onSubmit={handleRegister}>

            <input
              className="form-input"
              placeholder="Full name"
              type="text"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              required
            />

            <input
              className="form-input"
              placeholder="Email address"
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <input
              className="form-input"
              placeholder="Create password"
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            {error && (
              <p
                style={{
                  color: "red",
                  marginTop: "10px"
                }}
              >
                {error}
              </p>
            )}

            {success && (
              <p
                style={{
                  color: "green",
                  marginTop: "10px"
                }}
              >
                {success}
              </p>
            )}

            <button
              className="primary-button full"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Creating account..."
                : "Create Account"}
            </button>

          </form>

        ) : (

          /* ==================================================
             LOGIN FORM
          ================================================== */

          <form onSubmit={handleLogin}>

            <input
              className="form-input"
              placeholder="Email address"
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

            <input
              className="form-input"
              placeholder="Password"
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

            {error && (
              <p
                style={{
                  color: "red",
                  marginTop: "10px"
                }}
              >
                {error}
              </p>
            )}

            {success && (
              <p
                style={{
                  color: "green",
                  marginTop: "10px"
                }}
              >
                {success}
              </p>
            )}

            <button
              className="primary-button full"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Signing in..."
                : "Sign In"}
            </button>

          </form>
        )}

        {/* ====================================================
            LOGIN / REGISTER TOGGLE
        ==================================================== */}

        <div
          style={{
            textAlign: "center",
            marginTop: "18px",
            fontSize: "14px"
          }}
        >

          {isRegister ? (
            <>
              Already have an account?{" "}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(false);
                  setError("");
                  setSuccess("");
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: "#6d28d9",
                  fontWeight: "600",
                  cursor: "pointer",
                  padding: 0
                }}
              >
                Sign In
              </button>
            </>
          ) : (
            <>
              Don't have an account?{" "}

              <button
                type="button"
                onClick={() => {
                  setIsRegister(true);
                  setError("");
                  setSuccess("");
                }}
                style={{
                  border: "none",
                  background: "none",
                  color: "#6d28d9",
                  fontWeight: "600",
                  cursor: "pointer",
                  padding: 0
                }}
              >
                Create Account
              </button>
            </>
          )}

        </div>

        {/* BACK HOME */}

        <Link
          to="/"
          className="back-link"
        >
          ← Back to home
        </Link>

      </div>

    </div>
  );
}