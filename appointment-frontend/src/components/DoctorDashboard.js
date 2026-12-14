import React, { useEffect, useState } from "react";
import { CalendarOff, ClipboardList, Clock, FileText, Trash2 } from "lucide-react";
import api from "../api/client";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const badgeClass = (status) => `badge badge-${(status || "pending").toLowerCase()}`;

const DoctorDashboard = () => {
  const [tab, setTab] = useState("appointments");
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [leaveDate, setLeaveDate] = useState("");
  const [leaveReason, setLeaveReason] = useState("");
  const [feedback, setFeedback] = useState({ type: "", message: "" });
  const [editingAppt, setEditingAppt] = useState(null);
  const [clinicalForm, setClinicalForm] = useState({
    status: "Completed",
    consultation_notes: "",
    prescription: "",
  });

  const loadDoctorData = async () => {
    try {
      const [profileRes, apptRes] = await Promise.all([
        api.get("/doctors/me/profile"),
        api.get("/doctors/me/appointments"),
      ]);
      setDoctor(profileRes.data.doctor);
      setSchedules(profileRes.data.schedules || []);
      setLeaves(profileRes.data.leaves || []);
      setAppointments(apptRes.data || []);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to load doctor dashboard",
      });
    }
  };

  useEffect(() => {
    loadDoctorData();
  }, []);

  const handleScheduleChange = (dayOfWeek, field, value) => {
    setSchedules((prev) =>
      prev.map((row) => (row.day_of_week === dayOfWeek ? { ...row, [field]: value } : row))
    );
  };

  const saveSchedules = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    try {
      const res = await api.put("/doctors/me/schedules", {
        schedules: schedules.map((s) => ({
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          end_time: s.end_time,
          slot_duration_minutes: Number(s.slot_duration_minutes) || 30,
          is_available: Boolean(s.is_available),
        })),
      });
      setSchedules(res.data.schedules);
      setFeedback({ type: "success", message: "Weekly availability saved." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to save schedule",
      });
    }
  };

  const handleAddLeave = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });
    try {
      const res = await api.post("/doctors/me/leaves", {
        leave_date: leaveDate,
        reason: leaveReason,
      });
      setLeaves((prev) => [...prev.filter((l) => l.leave_date !== leaveDate), res.data.leave]);
      setLeaveDate("");
      setLeaveReason("");
      setFeedback({ type: "success", message: "Leave date added." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to add leave",
      });
    }
  };

  const handleDeleteLeave = async (leaveId) => {
    try {
      await api.delete(`/doctors/me/leaves/${leaveId}`);
      setLeaves((prev) => prev.filter((l) => l.id !== leaveId));
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to remove leave",
      });
    }
  };

  const quickStatusUpdate = async (apptId, status) => {
    try {
      const res = await api.put(`/doctors/me/appointments/${apptId}`, { status });
      setAppointments((prev) =>
        prev.map((a) => (a.id === apptId ? res.data.appointment : a))
      );
      setFeedback({ type: "success", message: `Appointment marked ${status}.` });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to update appointment",
      });
    }
  };

  const openNotesModal = (appt) => {
    setEditingAppt(appt);
    setClinicalForm({
      status: appt.status === "Pending" ? "Completed" : appt.status,
      consultation_notes: appt.consultation_notes || "",
      prescription: appt.prescription || "",
    });
  };

  const saveClinicalNotes = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put(`/doctors/me/appointments/${editingAppt.id}`, clinicalForm);
      setAppointments((prev) =>
        prev.map((a) => (a.id === editingAppt.id ? res.data.appointment : a))
      );
      setEditingAppt(null);
      setFeedback({ type: "success", message: "Consultation notes & prescription saved." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Failed to save clinical notes",
      });
    }
  };

  const pendingCount = appointments.filter((a) => a.status === "Pending").length;
  const completedCount = appointments.filter((a) => a.status === "Completed").length;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Doctor Portal</h1>
          <p className="page-subtitle">
            {doctor ? `${doctor.name} · ${doctor.specialty}` : "Loading profile..."}
          </p>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Visits</div>
          <div className="kpi-value">{appointments.length}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Pending Review</div>
          <div className="kpi-value">{pendingCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Completed</div>
          <div className="kpi-value">{completedCount}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Blocked Leave Days</div>
          <div className="kpi-value">{leaves.length}</div>
        </div>
      </div>

      {feedback.message && (
        <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
          {feedback.message}
        </div>
      )}

      <div className="tabs">
        <button
          className={`tab-btn ${tab === "appointments" ? "active" : ""}`}
          onClick={() => setTab("appointments")}
        >
          <ClipboardList size={15} style={{ marginRight: 6 }} /> Patient Queue
        </button>
        <button
          className={`tab-btn ${tab === "schedule" ? "active" : ""}`}
          onClick={() => setTab("schedule")}
        >
          <Clock size={15} style={{ marginRight: 6 }} /> Weekly Schedule
        </button>
        <button
          className={`tab-btn ${tab === "leaves" ? "active" : ""}`}
          onClick={() => setTab("leaves")}
        >
          <CalendarOff size={15} style={{ marginRight: 6 }} /> Leave Dates
        </button>
      </div>

      {tab === "appointments" && (
        <div className="card">
          <h3 className="card-title">Assigned Appointments</h3>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Date & Time</th>
                  <th>Status</th>
                  <th>Notes / Rx</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan="5" style={{ textAlign: "center", color: "var(--text-soft)" }}>
                      No appointments assigned yet.
                    </td>
                  </tr>
                ) : (
                  appointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>
                        <strong>{appt.name}</strong>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>
                          {appt.email}
                        </div>
                      </td>
                      <td>
                        {appt.date} · {appt.time}
                      </td>
                      <td>
                        <span className={badgeClass(appt.status)}>{appt.status}</span>
                      </td>
                      <td>
                        {appt.consultation_notes || appt.prescription ? (
                          <span className="badge badge-completed">Added</span>
                        ) : (
                          <span className="badge badge-unpaid">None</span>
                        )}
                      </td>
                      <td>
                        <div className="actions-row">
                          {appt.status === "Pending" && (
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => quickStatusUpdate(appt.id, "Approved")}
                            >
                              Approve
                            </button>
                          )}
                          {appt.status !== "Cancelled" && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => openNotesModal(appt)}
                            >
                              <FileText size={14} /> Notes / Rx
                            </button>
                          )}
                          {appt.status !== "Cancelled" && appt.status !== "Completed" && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => quickStatusUpdate(appt.id, "Cancelled")}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "schedule" && (
        <div className="card">
          <h3 className="card-title">Weekly Working Hours</h3>
          <form onSubmit={saveSchedules}>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Day</th>
                    <th>Available</th>
                    <th>Start</th>
                    <th>End</th>
                    <th>Slot Length</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((row) => (
                    <tr key={row.day_of_week}>
                      <td>
                        <strong>{DAY_NAMES[row.day_of_week]}</strong>
                      </td>
                      <td>
                        <input
                          type="checkbox"
                          checked={Boolean(row.is_available)}
                          onChange={(e) =>
                            handleScheduleChange(row.day_of_week, "is_available", e.target.checked)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="input"
                          type="time"
                          value={row.start_time}
                          disabled={!row.is_available}
                          onChange={(e) =>
                            handleScheduleChange(row.day_of_week, "start_time", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          className="input"
                          type="time"
                          value={row.end_time}
                          disabled={!row.is_available}
                          onChange={(e) =>
                            handleScheduleChange(row.day_of_week, "end_time", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <select
                          className="select"
                          value={row.slot_duration_minutes}
                          disabled={!row.is_available}
                          onChange={(e) =>
                            handleScheduleChange(
                              row.day_of_week,
                              "slot_duration_minutes",
                              Number(e.target.value)
                            )
                          }
                        >
                          <option value={15}>15 mins</option>
                          <option value={30}>30 mins</option>
                          <option value={45}>45 mins</option>
                          <option value={60}>60 mins</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>
              Save Weekly Schedule
            </button>
          </form>
        </div>
      )}

      {tab === "leaves" && (
        <div className="card">
          <h3 className="card-title">Manage Leave / Blocked Dates</h3>
          <form onSubmit={handleAddLeave} className="form-grid" style={{ alignItems: "end" }}>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Leave Date</label>
              <input
                className="input"
                type="date"
                value={leaveDate}
                onChange={(e) => setLeaveDate(e.target.value)}
                required
              />
            </div>
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label className="form-label">Reason (Optional)</label>
              <input
                className="input"
                type="text"
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
                placeholder="Conference, personal leave..."
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Block Date
            </button>
          </form>

          <div className="table-wrap" style={{ marginTop: 20 }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Reason</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr>
                    <td colSpan="3" style={{ color: "var(--text-soft)" }}>
                      No leave dates configured.
                    </td>
                  </tr>
                ) : (
                  leaves.map((l) => (
                    <tr key={l.id}>
                      <td>{l.leave_date}</td>
                      <td>{l.reason || "—"}</td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDeleteLeave(l.id)}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingAppt && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginTop: 0 }}>
              Visit Notes — {editingAppt.name} ({editingAppt.date})
            </h3>
            <form onSubmit={saveClinicalNotes}>
              <div className="form-field">
                <label className="form-label">Status</label>
                <select
                  className="select"
                  value={clinicalForm.status}
                  onChange={(e) =>
                    setClinicalForm((prev) => ({ ...prev, status: e.target.value }))
                  }
                >
                  <option value="Approved">Approved</option>
                  <option value="Completed">Completed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
              <div className="form-field">
                <label className="form-label">Consultation Notes</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={clinicalForm.consultation_notes}
                  onChange={(e) =>
                    setClinicalForm((prev) => ({ ...prev, consultation_notes: e.target.value }))
                  }
                  placeholder="Diagnosis, vitals, observations..."
                />
              </div>
              <div className="form-field">
                <label className="form-label">Prescription</label>
                <textarea
                  className="textarea"
                  rows={3}
                  value={clinicalForm.prescription}
                  onChange={(e) =>
                    setClinicalForm((prev) => ({ ...prev, prescription: e.target.value }))
                  }
                  placeholder="Medications, dosage, follow-up instructions..."
                />
              </div>
              <div className="actions-row" style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setEditingAppt(null)}
                >
                  Close
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;
