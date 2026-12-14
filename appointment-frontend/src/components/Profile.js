import React, { useEffect, useState } from "react";
import { Save, User } from "lucide-react";
import api from "../api/client";
import profileIcon from "../image.png";

const Profile = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
  });
  const [editing, setEditing] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get("/user/profile");
        setUserData(res.data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    try {
      await api.put("/user/profile", userData);
      setEditing(false);
      if (userData.name) {
        localStorage.setItem("userName", userData.name);
      }
      setFeedback({ type: "success", message: "Profile updated successfully!" });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Error saving changes.",
      });
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Patient Profile</h1>
          <p className="page-subtitle">Keep your contact and medical demographic details current.</p>
        </div>
        {!editing && (
          <button className="btn btn-primary" onClick={() => setEditing(true)}>
            <User size={16} /> Edit Profile
          </button>
        )}
      </div>

      {feedback.message && (
        <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
          {feedback.message}
        </div>
      )}

      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <img
            src={profileIcon}
            alt="Profile"
            style={{ width: 72, height: 72, borderRadius: "50%", border: "2px solid var(--primary-soft)" }}
          />
          <div>
            <h3 style={{ margin: 0 }}>{userData.name || "Patient"}</h3>
            <p style={{ margin: "4px 0 0", color: "var(--text-soft)" }}>{userData.email}</p>
          </div>
        </div>

        <form onSubmit={handleSave}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                type="text"
                name="name"
                value={userData.name || ""}
                disabled={!editing}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                className="input"
                type="email"
                name="email"
                value={userData.email || ""}
                disabled={!editing}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Phone</label>
              <input
                className="input"
                type="text"
                name="phone"
                value={userData.phone || ""}
                disabled={!editing}
                onChange={handleChange}
                placeholder="+91 9876543210"
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Date of Birth</label>
              <input
                className="input"
                type="date"
                name="dob"
                value={userData.dob || ""}
                disabled={!editing}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Gender</label>
              <select
                className="select"
                name="gender"
                value={userData.gender || ""}
                disabled={!editing}
                onChange={handleChange}
                required
              >
                <option value="">Select gender</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Address</label>
              <input
                className="input"
                type="text"
                name="address"
                value={userData.address || ""}
                disabled={!editing}
                onChange={handleChange}
                placeholder="Street, City, State"
                required
              />
            </div>
          </div>

          {editing && (
            <div className="actions-row" style={{ marginTop: 10 }}>
              <button type="submit" className="btn btn-primary">
                <Save size={16} /> Save Changes
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default Profile;
