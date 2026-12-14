import React, { useEffect, useState } from "react";
import { Bell, CalendarCheck, Plus, Search, Users, XCircle } from "lucide-react";
import api from "../api/client";
import "../App.css";

const badgeClass = (status) => `badge badge-${(status || "pending").toLowerCase()}`;

const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [selectedView, setSelectedView] = useState("appointments");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    specialty: "",
    experience: "",
    consultation_fee: 2000,
    slot_duration_minutes: 30,
  });

  useEffect(() => {
    fetchAll();
  }, []);

  const fetchAll = async () => {
    try {
      const [apptRes, userRes, docRes] = await Promise.all([
        api.get("/admin/appointments"),
        api.get("/admin/users"),
        api.get("/doctors"),
      ]);
      setAppointments(apptRes.data);
      setUsers(userRes.data);
      setDoctors(docRes.data);
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Failed to load admin data",
      });
    }
  };

  const sendReminder = async (appointmentId) => {
    setFeedback({ type: "", message: "" });
    try {
      await api.post("/send-reminder", { id: appointmentId });
      setFeedback({ type: "success", message: "Reminder email sent!" });
      fetchAll();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Failed to send reminder",
      });
    }
  };

  const updateStatus = async (appointmentId, status) => {
    setFeedback({ type: "", message: "" });
    try {
      await api.put(`/appointments/${appointmentId}/status`, { status });
      setFeedback({ type: "success", message: `Appointment marked ${status}.` });
      fetchAll();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Failed to update appointment status",
      });
    }
  };

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    try {
      await api.post("/admin/doctors", {
        ...doctorForm,
        consultation_fee: Number(doctorForm.consultation_fee),
        slot_duration_minutes: Number(doctorForm.slot_duration_minutes),
      });
      setShowDoctorModal(false);
      setDoctorForm({
        name: "",
        specialty: "",
        experience: "",
        consultation_fee: 2000,
        slot_duration_minutes: 30,
      });
      setFeedback({ type: "success", message: "Doctor added with default schedule." });
      fetchAll();
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Failed to add doctor",
      });
    }
  };

  const queryLower = search.trim().toLowerCase();
  const filteredAppointments = appointments.filter(
    (a) =>
      !queryLower ||
      a.name?.toLowerCase().includes(queryLower) ||
      a.email?.toLowerCase().includes(queryLower) ||
      a.doctor_name?.toLowerCase().includes(queryLower)
  );
  const filteredUsers = users.filter(
    (u) =>
      !queryLower ||
      u.name?.toLowerCase().includes(queryLower) ||
      u.email?.toLowerCase().includes(queryLower) ||
      u.role?.toLowerCase().includes(queryLower)
  );

  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const paidRevenueDollars = appointments
    .filter((a) => a.payment_status === "paid")
    .reduce((sum, a) => sum + Number(a.amount || 2000) / 100, 0);

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Operations Console</h1>
          <p className="page-subtitle">
            Monitor clinic bookings, manage users & specialists, and dispatch reminders.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowDoctorModal(true)}>
          <Plus size={16} /> Add Specialist
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Appointments</div>
          <div className="kpi-value">{appointments.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Approval</div>
          <div className="kpi-value">{pendingCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Registered Accounts</div>
          <div className="kpi-value">{users.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Paid Revenue</div>
          <div className="kpi-value">${paidRevenueDollars.toFixed(2)}</div>
        </div>
      </div>

      {feedback.message && (
        <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
          {feedback.message}
        </div>
      )}

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 12,
          marginBottom: 18,
        }}
      >
        <div className="tabs" style={{ marginBottom: 0, borderBottom: "none", paddingBottom: 0 }}>
          <button
            className={`tab-btn ${selectedView === "appointments" ? "active" : ""}`}
            onClick={() => setSelectedView("appointments")}
          >
            <CalendarCheck size={15} style={{ marginRight: 6 }} /> Appointments ({appointments.length})
          </button>
          <button
            className={`tab-btn ${selectedView === "users" ? "active" : ""}`}
            onClick={() => setSelectedView("users")}
          >
            <Users size={15} style={{ marginRight: 6 }} /> Users ({users.length})
          </button>
          <button
            className={`tab-btn ${selectedView === "doctors" ? "active" : ""}`}
            onClick={() => setSelectedView("doctors")}
          >
            Specialists ({doctors.length})
          </button>
        </div>

        <div style={{ position: "relative", minWidth: 240 }}>
          <Search
            size={15}
            style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-soft)" }}
          />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            type="text"
            placeholder="Search name, email, doctor..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {selectedView === "appointments" && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Specialist</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAppointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>
                      <strong>{appt.name || "Unknown"}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>{appt.email}</div>
                    </td>
                    <td>{appt.doctor_name || "—"}</td>
                    <td>
                      {appt.date} · {appt.time}
                    </td>
                    <td>
                      <span className={badgeClass(appt.status)}>{appt.status}</span>
                    </td>
                    <td>
                      <span className={badgeClass(appt.payment_status || "unpaid")}>
                        {appt.payment_status || "unpaid"}
                      </span>
                    </td>
                    <td>
                      <div className="actions-row">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => updateStatus(appt.id, "Approved")}
                        >
                          Approve
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => updateStatus(appt.id, "Cancelled")}
                        >
                          <XCircle size={13} /> Cancel
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => sendReminder(appt.id)}
                        >
                          <Bell size={13} /> Remind
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedView === "users" && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Phone</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>#{user.id}</td>
                    <td>
                      <strong>{user.name || "Unknown"}</strong>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className="role-pill">{user.role}</span>
                    </td>
                    <td>{user.phone || "—"}</td>
                    <td>{user.address || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedView === "doctors" && (
        <div className="card">
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Specialty</th>
                  <th>Experience</th>
                  <th>Fee</th>
                  <th>Slot Duration</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((doc) => (
                  <tr key={doc.id}>
                    <td>#{doc.id}</td>
                    <td>
                      <strong>{doc.name}</strong>
                    </td>
                    <td>{doc.specialty}</td>
                    <td>{doc.experience}</td>
                    <td>${((doc.consultation_fee || 2000) / 100).toFixed(2)}</td>
                    <td>{doc.slot_duration_minutes || 30} mins</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showDoctorModal && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginTop: 0 }}>Add New Specialist</h3>
            <form onSubmit={handleAddDoctor}>
              <div className="form-field">
                <label className="form-label">Doctor Name</label>
                <input
                  className="input"
                  type="text"
                  value={doctorForm.name}
                  onChange={(e) => setDoctorForm({ ...doctorForm, name: e.target.value })}
                  placeholder="Dr. Priya Sharma"
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">Specialty</label>
                <input
                  className="input"
                  type="text"
                  value={doctorForm.specialty}
                  onChange={(e) => setDoctorForm({ ...doctorForm, specialty: e.target.value })}
                  placeholder="Pediatrician"
                  required
                />
              </div>
              <div className="form-field">
                <label className="form-label">Experience</label>
                <input
                  className="input"
                  type="text"
                  value={doctorForm.experience}
                  onChange={(e) => setDoctorForm({ ...doctorForm, experience: e.target.value })}
                  placeholder="9 years - Child Health"
                />
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Fee (cents USD)</label>
                  <input
                    className="input"
                    type="number"
                    min={100}
                    step={100}
                    value={doctorForm.consultation_fee}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, consultation_fee: e.target.value })
                    }
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Slot Minutes</label>
                  <select
                    className="select"
                    value={doctorForm.slot_duration_minutes}
                    onChange={(e) =>
                      setDoctorForm({ ...doctorForm, slot_duration_minutes: e.target.value })
                    }
                  >
                    <option value={15}>15</option>
                    <option value={30}>30</option>
                    <option value={45}>45</option>
                    <option value={60}>60</option>
                  </select>
                </div>
              </div>
              <div className="actions-row" style={{ justifyContent: "flex-end", marginTop: 12 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowDoctorModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Specialist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
