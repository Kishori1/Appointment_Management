import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Link, Navigate } from "react-router-dom";
import Home from "./components/Home";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import Appointment from "./components/Appointment";
import AdminDashboard from "./components/AdminDashboard";
import PaymentPage from "./components/PaymentPage";
import Sidebar from "./components/Sidebar";
import Profile from "./components/Profile";
import AppointmentHistory from "./components/AppointmentHistory";
import FAQAutoResponder from './components/FAQAutoResponder'; // ✅ Import FAQ widget

import "./App.css";

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [userName, setUserName] = useState(localStorage.getItem("userName") || "");
  const [loggedOut, setLoggedOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedRole = localStorage.getItem("role");
    const storedName = localStorage.getItem("userName");

    setToken(storedToken);
    setRole(storedRole);
    setUserName(storedName);
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setUserName("");
    setLoggedOut(true);
  };

  const toggleSidebar = () => {
    setSidebarOpen((prev) => !prev);
  };

  return (
    <Router>
      <div>
        {/* Top Navigation */}
        <nav className="navbar">
          <ul className="nav-links">
            <li><Link to="/">Home</Link></li>
            {!token ? (
              <>
                <li><Link to="/signup">Signup</Link></li>
                <li><Link to="/signin">Signin</Link></li>
              </>
            ) : (
              <>
                {role === "admin" ? (
                  <li><Link to="/admin-dashboard">Admin Dashboard</Link></li>
                ) : (
                  <>
                    <li><Link to="/appointments">Appointments</Link></li>
                  </>
                )}
                <li>
                  <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </li>
              </>
            )}
          </ul>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />

          <Route
            path="/signup"
            element={
              token ? (
                <Navigate to={role === "admin" ? "/admin-dashboard" : "/appointments"} />
              ) : (
                <Signup setToken={setToken} setRole={setRole} />
              )
            }
          />

          <Route
            path="/signin"
            element={
              token ? (
                <Navigate to={role === "admin" ? "/admin-dashboard" : "/appointments"} />
              ) : (
                <Signin
                  setToken={setToken}
                  setRole={setRole}
                  setUserName={setUserName}
                />
              )
            }
          />

          <Route
            path="/appointments"
            element={
              loggedOut ? (
                <h2 className="logout-message">Thank you for choosing us!</h2>
              ) : token && role === "user" ? (
                <>
                  <button onClick={toggleSidebar} className="toggle-btn">☰</button>
                  <div className="app-container">
                    <div className={`sidebar-container ${sidebarOpen ? "open" : ""}`}>
                      <Sidebar userName={userName} onLogout={handleLogout} />
                    </div>
                    <div className={`content-area ${sidebarOpen ? "shift" : ""}`}>
                      <Appointment token={token} />
                    </div>
                  </div>
                </>
              ) : (
                <Navigate to="/signin" />
              )
            }
          />

          <Route
            path="/payment"
            element={
              token && role === "user" ? (
                <PaymentPage amount={2000} appointmentId={1} userId={123} />
              ) : (
                <Navigate to="/signin" />
              )
            }
          />

          <Route
            path="/admin-dashboard"
            element={
              loggedOut ? (
                <h2 className="logout-message">Thank you for choosing us!</h2>
              ) : token && role === "admin" ? (
                <AdminDashboard />
              ) : (
                <Navigate to="/signin" />
              )
            }
          />

          <Route
            path="/appointment-history"
            element={
              token && role === "user" ? (
                <div className="app-container">
                  <div className={`sidebar-container ${sidebarOpen ? "open" : ""}`}>
                    <Sidebar userName={userName} onLogout={handleLogout} />
                  </div>
                  <div className={`content-area ${sidebarOpen ? "shift" : ""}`}>
                    <AppointmentHistory token={token} />
                  </div>
                </div>
              ) : (
                <Navigate to="/signin" />
              )
            }
          />

          <Route
            path="/profile"
            element={
              token && role === "user" ? (
                <div className="app-container">
                  <div className={`sidebar-container ${sidebarOpen ? "open" : ""}`}>
                    <Sidebar userName={userName} onLogout={handleLogout} />
                  </div>
                  <div className={`content-area ${sidebarOpen ? "shift" : ""}`}>
                    <Profile />
                  </div>
                </div>
              ) : (
                <Navigate to="/signin" />
              )
            }
          />

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>

        {/* ✅ Display FAQ widget on bottom right corner of all pages */}
        <FAQAutoResponder />
      </div>
    </Router>
  );
};

export default App;
