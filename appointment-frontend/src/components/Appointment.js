import React, { useState, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CalendarPlus, CreditCard, RefreshCw, Search, XCircle } from "lucide-react";
import api from "../api/client";
import "../App.css";

const badgeClass = (status) => `badge badge-${(status || "pending").toLowerCase()}`;

const Appointment = ({ token }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [name, setName] = useState(localStorage.getItem("userName") || "");
  const [email, setEmail] = useState(localStorage.getItem("email") || "");
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [slotInfo, setSlotInfo] = useState({ loading: false, slots: [], reason: null });
  const [filters, setFilters] = useState({ date: "", name: "" });
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  // Inline reschedule modal state
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleSlot, setRescheduleSlot] = useState("");
  const [rescheduleSlotInfo, setRescheduleSlotInfo] = useState({
    loading: false,
    slots: [],
    reason: null,
  });

  const loadInitialData = useCallback(async () => {
    if (!token) return;
    try {
      const [apptRes, docRes] = await Promise.all([
        api.get("/appointments"),
        api.get("/doctors"),
      ]);
      setAppointments(apptRes.data);
      setDoctors(docRes.data);

      const preselected = location.state?.preselectedDoctorId;
      if (preselected) {
        setSelectedDoctorId(String(preselected));
      }
    } catch {
      setFeedback({ type: "error", message: "Error loading appointments or doctors" });
    }
  }, [token, location.state]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  // Fetch live slot availability whenever doctor + date changes
  useEffect(() => {
    if (!selectedDoctorId || !date) {
      setSlotInfo({ loading: false, slots: [], reason: null });
      setSelectedSlot("");
      return;
    }

    let cancelled = false;
    setSlotInfo({ loading: true, slots: [], reason: null });
    setSelectedSlot("");

    api
      .get(`/doctors/${selectedDoctorId}/slots?date=${date}`)
      .then((res) => {
        if (!cancelled) {
          setSlotInfo({
            loading: false,
            slots: res.data.slots || [],
            reason: res.data.reason || null,
          });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setSlotInfo({
            loading: false,
            slots: [],
            reason: err.response?.data?.error || "Unable to fetch slots",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDoctorId, date]);

  // Fetch slots for reschedule modal
  useEffect(() => {
    if (!rescheduleTarget?.doctor_id || !rescheduleDate) {
      setRescheduleSlotInfo({ loading: false, slots: [], reason: null });
      return;
    }

    let cancelled = false;
    setRescheduleSlotInfo({ loading: true, slots: [], reason: null });
    setRescheduleSlot("");

    api
      .get(`/doctors/${rescheduleTarget.doctor_id}/slots?date=${rescheduleDate}`)
      .then((res) => {
        if (!cancelled) {
          setRescheduleSlotInfo({
            loading: false,
            slots: res.data.slots || [],
            reason: res.data.reason || null,
          });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRescheduleSlotInfo({
            loading: false,
            slots: [],
            reason: "Unable to load slots",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [rescheduleTarget, rescheduleDate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: "", message: "" });

    const doctor = doctors.find((d) => String(d.id) === String(selectedDoctorId));
    if (!doctor) {
      setFeedback({ type: "error", message: "Please select a doctor." });
      return;
    }
    if (!selectedSlot) {
      setFeedback({ type: "error", message: "Please choose an available time slot." });
      return;
    }

    try {
      const response = await api.post("/appointments", {
        name,
        email,
        date,
        time: selectedSlot,
        doctor_id: doctor.id,
        doctor_name: doctor.name,
      });

      setAppointments((prev) => [response.data, ...prev]);
      setFeedback({
        type: "success",
        message: `Appointment booked with ${doctor.name} on ${date} at ${selectedSlot}.`,
      });
      setSelectedSlot("");
      // Refresh slot availability so booked slot disables immediately
      const slotsRes = await api.get(`/doctors/${doctor.id}/slots?date=${date}`);
      setSlotInfo({
        loading: false,
        slots: slotsRes.data.slots || [],
        reason: slotsRes.data.reason || null,
      });
    } catch (error) {
      setFeedback({
        type: "error",
        message: error.response?.data?.error || "Error creating appointment",
      });
    }
  };

  const openRescheduleModal = (appt) => {
    setRescheduleTarget(appt);
    setRescheduleDate(appt.date);
    setRescheduleSlot("");
  };

  const submitReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleDate || !rescheduleSlot) {
      setFeedback({ type: "error", message: "Please select a new date and time slot." });
      return;
    }

    try {
      await api.put(`/appointments/${rescheduleTarget.id}/reschedule`, {
        date: rescheduleDate,
        time: rescheduleSlot,
      });

      setAppointments((prev) =>
        prev.map((app) =>
          app.id === rescheduleTarget.id
            ? { ...app, date: rescheduleDate, time: rescheduleSlot }
            : app
        )
      );
      setFeedback({ type: "success", message: "Appointment rescheduled successfully." });
      setRescheduleTarget(null);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Error rescheduling appointment",
      });
    }
  };

  const handleCancel = async (appointmentId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    setFeedback({ type: "", message: "" });

    try {
      await api.put(`/appointments/${appointmentId}/cancel`);
      setAppointments((prev) =>
        prev.map((app) => (app.id === appointmentId ? { ...app, status: "Cancelled" } : app))
      );
      setFeedback({ type: "success", message: "Appointment cancelled successfully." });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err.response?.data?.error || "Error cancelling appointment",
      });
    }
  };

  const handlePay = (appointment) => {
    navigate("/payment", {
      state: {
        appointmentId: appointment.id,
        amount: appointment.amount || 2000,
        doctorName: appointment.doctor_name,
        date: appointment.date,
        time: appointment.time,
      },
    });
  };

  const fetchFilteredAppointments = async () => {
    const activeFilters = Object.fromEntries(
      Object.entries(filters).filter(([, v]) => v !== "")
    );
    const query = new URLSearchParams(activeFilters).toString();
    try {
      const response = await api.get(`/appointments/filtered?${query}`);
      setAppointments(response.data);
    } catch {
      setFeedback({ type: "error", message: "Error fetching filtered appointments" });
    }
  };

  const selectedDoctor = doctors.find((d) => String(d.id) === String(selectedDoctorId));
  const todayStr = new Date().toISOString().split("T")[0];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book & Manage Appointments</h1>
          <p className="page-subtitle">
            Real-time conflict-free scheduling with verified specialists.
          </p>
        </div>
      </div>

      {feedback.message && (
        <div className={`alert ${feedback.type === "error" ? "alert-error" : "alert-success"}`}>
          {feedback.message}
        </div>
      )}

      <div className="card">
        <h3 className="card-title">
          <CalendarPlus size={20} color="var(--primary)" /> New Appointment
        </h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Patient Name</label>
              <input
                className="input"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Account Email (Reminders sent here)</label>
              <input
                className="input"
                type="email"
                value={email}
                readOnly
                style={{ backgroundColor: "var(--surface-subtle)", color: "var(--text-muted)" }}
                required
              />
            </div>

            <div className="form-field">
              <label className="form-label">Specialist</label>
              <select
                className="select"
                value={selectedDoctorId}
                onChange={(e) => setSelectedDoctorId(e.target.value)}
                required
              >
                <option value="">Select a doctor</option>
                {doctors.map((doctor) => (
                  <option key={doctor.id} value={doctor.id}>
                    {doctor.name} ({doctor.specialty}) — $
                    {((doctor.consultation_fee || 2000) / 100).toFixed(2)}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label className="form-label">Appointment Date</label>
              <input
                className="input"
                type="date"
                min={todayStr}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          {selectedDoctorId && date && (
            <div className="form-field" style={{ marginTop: 6 }}>
              <label className="form-label">
                Available Time Slots{" "}
                {selectedDoctor ? `for ${selectedDoctor.name}` : ""}
              </label>

              {slotInfo.loading ? (
                <p style={{ color: "var(--text-soft)", fontSize: "0.9rem" }}>
                  Loading available slots...
                </p>
              ) : slotInfo.reason && slotInfo.slots.length === 0 ? (
                <div className="alert alert-info" style={{ marginBottom: 0 }}>
                  {slotInfo.reason}
                </div>
              ) : (
                <div className="slot-grid">
                  {slotInfo.slots.map((slot) => (
                    <button
                      key={slot.time}
                      type="button"
                      disabled={!slot.available}
                      className={`slot-btn ${selectedSlot === slot.time ? "selected" : ""}`}
                      onClick={() => setSelectedSlot(slot.time)}
                    >
                      {slot.time}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ marginTop: 12 }}
            disabled={!selectedSlot}
          >
            Confirm Appointment
          </button>
        </form>
      </div>

      <div className="card">
        <div className="page-header" style={{ marginBottom: 16 }}>
          <h3 className="card-title" style={{ margin: 0 }}>
            My Appointments
          </h3>
          <div className="actions-row">
            <input
              className="input"
              style={{ width: 160 }}
              type="date"
              onChange={(e) => setFilters({ ...filters, date: e.target.value })}
            />
            <input
              className="input"
              style={{ width: 180 }}
              type="text"
              placeholder="Search patient..."
              onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            />
            <button className="btn btn-secondary btn-sm" onClick={fetchFilteredAppointments}>
              <Search size={14} /> Filter
            </button>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Date & Time</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "var(--text-soft)" }}>
                    No appointments found.
                  </td>
                </tr>
              ) : (
                appointments.map((appt) => (
                  <tr key={appt.id}>
                    <td>
                      <strong>{appt.doctor_name}</strong>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>
                        Patient: {appt.name}
                      </div>
                    </td>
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
                      {appt.status !== "Cancelled" && appt.status !== "Completed" && (
                        <div className="actions-row">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => openRescheduleModal(appt)}
                          >
                            <RefreshCw size={13} /> Reschedule
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleCancel(appt.id)}
                          >
                            <XCircle size={13} /> Cancel
                          </button>
                          {appt.payment_status !== "paid" && (
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handlePay(appt)}
                            >
                              <CreditCard size={13} /> Pay $
                              {((appt.amount || 2000) / 100).toFixed(2)}
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rescheduleTarget && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h3 style={{ marginTop: 0 }}>
              Reschedule — {rescheduleTarget.doctor_name}
            </h3>
            <form onSubmit={submitReschedule}>
              <div className="form-field">
                <label className="form-label">New Date</label>
                <input
                  className="input"
                  type="date"
                  min={todayStr}
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  required
                />
              </div>

              {rescheduleTarget.doctor_id ? (
                <div className="form-field">
                  <label className="form-label">Select New Slot</label>
                  {rescheduleSlotInfo.loading ? (
                    <p style={{ color: "var(--text-soft)" }}>Checking slots...</p>
                  ) : rescheduleSlotInfo.slots.length === 0 ? (
                    <div className="alert alert-info">
                      {rescheduleSlotInfo.reason || "No slots available"}
                    </div>
                  ) : (
                    <div className="slot-grid">
                      {rescheduleSlotInfo.slots.map((slot) => (
                        <button
                          key={slot.time}
                          type="button"
                          disabled={!slot.available}
                          className={`slot-btn ${rescheduleSlot === slot.time ? "selected" : ""}`}
                          onClick={() => setRescheduleSlot(slot.time)}
                        >
                          {slot.time}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="form-field">
                  <label className="form-label">New Time (HH:MM)</label>
                  <input
                    className="input"
                    type="time"
                    value={rescheduleSlot}
                    onChange={(e) => setRescheduleSlot(e.target.value)}
                    required
                  />
                </div>
              )}

              <div className="actions-row" style={{ justifyContent: "flex-end", marginTop: 16 }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setRescheduleTarget(null)}
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={!rescheduleSlot}
                >
                  Save New Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Appointment;
