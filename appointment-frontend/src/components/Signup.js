import React, { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";

const Signup = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [adminSecret, setAdminSecret] = useState("");
  const [doctorInviteSecret, setDoctorInviteSecret] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [experience, setExperience] = useState("");
  const [consultationFee, setConsultationFee] = useState("2000");
  const [isSignedUp, setIsSignedUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSubmitting(true);

    try {
      await api.post("/auth/signup", {
        name,
        email,
        password,
        role,
        adminSecret,
        doctorInviteSecret,
        specialty,
        experience,
        consultationFee: Number(consultationFee),
      });
      setIsSignedUp(true);
    } catch (error) {
      setErrorMsg(error.response?.data?.error || "Signup failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card">
        {isSignedUp ? (
          <div>
            <h2 style={{ marginTop: 0 }}>Account Created</h2>
            <p style={{ color: "var(--text-muted)" }}>
              Your <strong>{role}</strong> account is ready. You can now sign in.
            </p>
            <Link to="/signin" className="btn btn-primary" style={{ width: "100%" }}>
              Continue to Sign In
            </Link>
          </div>
        ) : (
          <>
            <h2 style={{ margin: "0 0 6px" }}>Create your account</h2>
            <p style={{ margin: "0 0 20px", color: "var(--text-soft)", fontSize: "0.9rem" }}>
              Choose your role to get started with CarePulse.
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
                  onClick={() => setRole(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {errorMsg && <div className="alert alert-error">{errorMsg}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-field">
                <label className="form-label">Full Name</label>
                <input
                  className="input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={role === "doctor" ? "Dr. Full Name" : "Your full name"}
                  required
                />
              </div>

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
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required
                />
              </div>

              {role === "doctor" && (
                <>
                  <div className="form-field">
                    <label className="form-label">Doctor Invitation Key</label>
                    <input
                      className="input"
                      type="password"
                      value={doctorInviteSecret}
                      onChange={(e) => setDoctorInviteSecret(e.target.value)}
                      placeholder="Enter clinic invitation key"
                      required
                    />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Specialty</label>
                    <input
                      className="input"
                      type="text"
                      value={specialty}
                      onChange={(e) => setSpecialty(e.target.value)}
                      placeholder="e.g. Cardiologist, Dermatologist"
                      required
                    />
                  </div>
                  <div className="form-grid">
                    <div className="form-field">
                      <label className="form-label">Experience</label>
                      <input
                        className="input"
                        type="text"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                        placeholder="e.g. 10 years"
                      />
                    </div>
                    <div className="form-field">
                      <label className="form-label">Fee (cents USD)</label>
                      <input
                        className="input"
                        type="number"
                        min={100}
                        step={100}
                        value={consultationFee}
                        onChange={(e) => setConsultationFee(e.target.value)}
                      />
                    </div>
                  </div>
                </>
              )}

              {role === "admin" && (
                <div className="form-field">
                  <label className="form-label">Admin Secret Key</label>
                  <input
                    className="input"
                    type="password"
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    placeholder="Enter admin authorization key"
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: "100%", marginTop: 6 }}
                disabled={submitting}
              >
                {submitting ? "Creating account..." : "Create Account"}
              </button>
            </form>

            <p style={{ marginTop: 18, fontSize: "0.88rem", color: "var(--text-soft)", textAlign: "center" }}>
              Already have an account?{" "}
              <Link to="/signin" style={{ color: "var(--primary)", fontWeight: 600 }}>
                Sign in
              </Link>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default Signup;
