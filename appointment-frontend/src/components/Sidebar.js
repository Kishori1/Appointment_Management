import React from "react";
import { Link, useLocation } from "react-router-dom";
import { CalendarDays, CreditCard, History, LogOut, User } from "lucide-react";
import profileIcon from "../image.png";

const Sidebar = ({ userName, onLogout, mobileOpen }) => {
  const location = useLocation();
  const displayName = userName || localStorage.getItem("userName") || "Patient";
  const email = localStorage.getItem("email") || "";

  const navClass = (path) =>
    location.pathname === path ? "sidebar-link active" : "sidebar-link";

  return (
    <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-profile">
        <img src={profileIcon} alt="Profile" className="sidebar-avatar" />
        <div>
          <p className="sidebar-name">{displayName}</p>
          <p className="sidebar-sub">{email}</p>
        </div>
      </div>

      <ul className="sidebar-links">
        <li>
          <Link to="/appointments" className={navClass("/appointments")}>
            <CalendarDays size={17} /> Book & Manage
          </Link>
        </li>
        <li>
          <Link to="/appointment-history" className={navClass("/appointment-history")}>
            <History size={17} /> Visit History
          </Link>
        </li>
        <li>
          <Link to="/payment" className={navClass("/payment")}>
            <CreditCard size={17} /> Payments
          </Link>
        </li>
        <li>
          <Link to="/profile" className={navClass("/profile")}>
            <User size={17} /> My Profile
          </Link>
        </li>
      </ul>

      <button onClick={onLogout} className="sidebar-logout">
        <LogOut size={17} /> Sign Out
      </button>
    </aside>
  );
};

export default Sidebar;
