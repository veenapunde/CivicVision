import React from "react";

import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  MapPin,
  BarChart3,
  Bell,
  User,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

import Logo from "./Logo";
import { useAuth } from "../context/AuthContext";


const menus = {

  // ==========================================================
  // CITIZEN
  // ==========================================================

  citizen: [
    [
      "Dashboard",
      LayoutDashboard,
      "/citizen/dashboard",
    ],

    [
      "My Complaints",
      FileText,
      "/citizen/complaints",
    ],

    [
      "New Complaint",
      PlusCircle,
      "/citizen/new-complaint",
    ],

    [
      "Track Complaint",
      MapPin,
      "/citizen/complaints",
    ],

    [
      "Public Dashboard",
      BarChart3,
      "/public-dashboard",
    ],

    [
      "Notifications",
      Bell,
      "/citizen/notifications",
    ],

    [
      "Profile",
      User,
      "/citizen/profile",
    ],
  ],


  // ==========================================================
  // OFFICER
  // ==========================================================

  officer: [

    [
      "Dashboard",
      LayoutDashboard,
      "/officer/dashboard",
    ],

    [
      "Assigned Complaints",
      FileText,
      "/officer/complaints",
    ],

    [
      "SLA Monitor",
      ShieldCheck,
      "/officer/sla",
    ],

    [
      "Analytics",
      BarChart3,
      "/officer/analytics",
    ],

  ],


  // ==========================================================
  // ADMIN
  // ==========================================================

  admin: [

    [
      "Dashboard",
      LayoutDashboard,
      "/admin/dashboard",
    ],

    [
      "All Complaints",
      FileText,
      "/admin/complaints",
    ],

    [
      "AI Analytics",
      BarChart3,
      "/admin/analytics",
    ],

    [
      "Notifications",
      Bell,
      "/admin/notifications",
    ],

    [
      "Profile",
      User,
      "/admin/profile",
    ],

  ],

};


export default function Sidebar({
  role = "citizen",
}) {

  const navigate = useNavigate();

  const { logout } = useAuth();

  const menuItems =
    menus[role] || menus.citizen;


  // ==========================================================
  // LOGOUT
  // ==========================================================

  const handleLogout = () => {

    logout();

    navigate(
      "/login",
      {
        replace: true,
      }
    );

  };


  return (

    <aside className="sidebar">

      {/* ======================================================
          LOGO
      ====================================================== */}

      <Logo />


      {/* ======================================================
          MENU
      ====================================================== */}

      <nav className="side-nav">

        {menuItems.map(
          ([name, Icon, link]) => (

            <NavLink
              key={name}
              to={link}
              className={({ isActive }) =>
                `side-link ${
                  isActive
                    ? "active"
                    : ""
                }`
              }
            >

              <Icon size={19} />

              <span>
                {name}
              </span>

            </NavLink>

          )
        )}

      </nav>


      {/* ======================================================
          LOGOUT
      ====================================================== */}

      <div className="sidebar-bottom">

        <button
          type="button"
          className="side-link ghost"
          onClick={handleLogout}
        >

          <LogOut size={19} />

          <span>
            Logout
          </span>

        </button>

      </div>

    </aside>

  );
}