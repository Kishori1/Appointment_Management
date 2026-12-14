import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client";

const Signin = ({ setToken, setRole, setUserName, setLoggedOut }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setSelectedRole] = useState("user");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      const response = await api.post("/auth/signin", {
        email,
        password,
        role,
      });

      const { token, role: userRole, name, email: userEmail, id: userId } = response.data;

      localStorage.setItem("token", token);
      localStorage.setItem("role", userRole);
      localStorage.setItem("userName", name);
      localStorage.setItem("email", userEmail);
      localStorage.setItem("id", String(userId));

      setToken(token);
      setRole(userRole);
      if (setUserName) setUserName(name);
      if (setLoggedOut) setLoggedOut(false);

      if (userRole === "admin") navigate("/admin-dashboard");
      else if (userRole === "doctor") navigate("/doctor-dashboard");
      else navigate("/appointments");
    } catch (error) {
      setErrorMsg(error.response?.data?.error || "Error signing in!");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        <h2 style={{ margin: "0 0 6px" }}>Welcome back</h2>
        <p style={{ margin: "0 0 20px", color: "var(--text-soft)", fontSize: "0.9rem" }}>
          Sign in to access your CarePulse portal.
        </p>

        <div className="role-selector">
          {[
            { value: "user", label: "Patient" },
            { value: "doctor", label: "Doctor" },
            { value: "admin", label: "Admin" },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`role-option ${role === opt.value ? "active" : ""}`}
              onClick={() => setSelectedRole(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-field">
            <label className="form-label">Email Address</label>
            <input
              className="input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-field">
            <label className="form-label">Password</label>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", marginTop: 6 }}
            disabled={submitting}
          >
            {submitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p style={{ marginTop: 18, fontSize: "0.88rem", color: "var(--text-soft)", textAlign: "center" }}>
          New to CarePulse?{" "}
          <Link to="/signup" style={{ color: "var(--primary)", fontWeight: 600 }}>
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signin;
