import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Route, Routes, Link, Navigate, useLocation } from "react-router-dom";
import { HeartPulse, LogOut, Menu } from "lucide-react";
import Home from "./components/Home";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import Appointment from "./components/Appointment";
import AdminDashboard from "./components/AdminDashboard";
import DoctorDashboard from "./components/DoctorDashboard";
import PaymentPage from "./components/PaymentPage";
import Sidebar from "./components/Sidebar";
import Profile from "./components/Profile";
import AppointmentHistory from "./components/AppointmentHistory";
import FAQAutoResponder from "./components/FAQAutoResponder";

import "./App.css";

const UserLayout = ({ sidebarOpen, toggleSidebar, userName, onLogout, children }) => (
  <div className="shell">
    <div>
      <button onClick={toggleSidebar} className="mobile-menu-btn">
        <Menu size={16} /> Menu
      </button>
      <Sidebar userName={userName} onLogout={onLogout} mobileOpen={sidebarOpen} />
    </div>
    <main className="main-panel">{children}</main>
  </div>
);

const NavBar = ({ token, role, userName, onLogout, onResetLoggedOut }) => {
  const location = useLocation();
  const isActive = (path) => (location.pathname === path ? "nav-link active" : "nav-link");

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand-logo" onClick={onResetLoggedOut}>
          <span className="brand-mark">
            <HeartPulse size={20} />
          </span>
          <span>CarePulse</span>
        </Link>

        <ul className="nav-links">
          <li>
            <Link to="/" className={isActive("/")} onClick={onResetLoggedOut}>
              Home
            </Link>
          </li>

          {!token ? (
            <>
              <li>
                <Link to="/signin" className={isActive("/signin")} onClick={onResetLoggedOut}>
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/signup" className="nav-cta" onClick={onResetLoggedOut}>
                  Get Started
                </Link>
              </li>
            </>
          ) : (
            <>
              {role === "admin" && (
                <li>
                  <Link to="/admin-dashboard" className={isActive("/admin-dashboard")}>
                    Admin Console
                  </Link>
                </li>
              )}
              {role === "doctor" && (
                <li>
                  <Link to="/doctor-dashboard" className={isActive("/doctor-dashboard")}>
                    Doctor Portal
                  </Link>
                </li>
              )}
              {role === "user" && (
                <li>
                  <Link to="/appointments" className={isActive("/appointments")}>
                    Appointments
                  </Link>
                </li>
              )}
              <li>
                <span className="user-chip">
                  <span>{userName || "Account"}</span>
                  <span className="role-pill">{role}</span>
                </span>
              </li>
              <li>
                <button className="logout-btn" onClick={onLogout}>
                  <LogOut size={15} /> Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </header>
  );
};

const getDashboardPath = (role) => {
  if (role === "admin") return "/admin-dashboard";
  if (role === "doctor") return "/doctor-dashboard";
  return "/appointments";
};

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [role, setRole] = useState(localStorage.getItem("role") || null);
  const [userName, setUserName] = useState(localStorage.getItem("userName") || "");
  const [loggedOut, setLoggedOut] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setToken(localStorage.getItem("token") || null);
    setRole(localStorage.getItem("role") || null);
    setUserName(localStorage.getItem("userName") || "");
  }, []);

  const handleLogout = () => {
    localStorage.clear();
    setToken(null);
    setRole(null);
    setUserName("");
    setSidebarOpen(false);
    setLoggedOut(true);
  };

  const toggleSidebar = () => setSidebarOpen((prev) => !prev);
  const resetLoggedOut = () => setLoggedOut(false);

  const isUser = Boolean(token && role === "user");
  const isDoctor = Boolean(token && role === "doctor");
  const isAdmin = Boolean(token && role === "admin");

  return (
    <Router>
      <NavBar
        token={token}
        role={role}
        userName={userName}
        onLogout={handleLogout}
        onResetLoggedOut={resetLoggedOut}
      />

      <Routes>
        <Route path="/" element={<Home token={token} role={role} />} />

        <Route
          path="/signup"
          element={token ? <Navigate to={getDashboardPath(role)} /> : <Signup />}
        />

        <Route
          path="/signin"
          element={
            token ? (
              <Navigate to={getDashboardPath(role)} />
            ) : (
              <Signin
                setToken={setToken}
                setRole={setRole}
                setUserName={setUserName}
                setLoggedOut={setLoggedOut}
              />
            )
          }
        />

        <Route
          path="/appointments"
          element={
            loggedOut ? (
              <div className="page-container">
                <div className="card">
                  <h2>You have signed out.</h2>
                  <p className="page-subtitle">Thank you for choosing CarePulse.</p>
                </div>
              </div>
            ) : isUser ? (
              <UserLayout
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                userName={userName}
                onLogout={handleLogout}
              >
                <Appointment token={token} />
              </UserLayout>
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route
          path="/payment"
          element={
            isUser ? (
              <UserLayout
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                userName={userName}
                onLogout={handleLogout}
              >
                <PaymentPage />
              </UserLayout>
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route
          path="/appointment-history"
          element={
            isUser ? (
              <UserLayout
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                userName={userName}
                onLogout={handleLogout}
              >
                <AppointmentHistory />
              </UserLayout>
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route
          path="/profile"
          element={
            isUser ? (
              <UserLayout
                sidebarOpen={sidebarOpen}
                toggleSidebar={toggleSidebar}
                userName={userName}
                onLogout={handleLogout}
              >
                <Profile />
              </UserLayout>
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route
          path="/doctor-dashboard"
          element={
            loggedOut ? (
              <Navigate to="/" />
            ) : isDoctor ? (
              <DoctorDashboard />
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route
          path="/admin-dashboard"
          element={
            loggedOut ? (
              <Navigate to="/" />
            ) : isAdmin ? (
              <AdminDashboard />
            ) : (
              <Navigate to="/signin" />
            )
          }
        />

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>

      <FAQAutoResponder />
    </Router>
  );
};

export default App;
