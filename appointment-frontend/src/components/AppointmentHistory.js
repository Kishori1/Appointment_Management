import React, { useEffect, useState } from "react";
import { FileText, History } from "lucide-react";
import api from "../api/client";

const badgeClass = (status) => `badge badge-${(status || "pending").toLowerCase()}`;

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await api.get("/appointments/my");
        setAppointments(response.data);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Visit History & Prescriptions</h1>
          <p className="page-subtitle">Review past consultations, clinical notes, and prescriptions.</p>
        </div>
      </div>

      {loading ? (
        <div className="card">Loading your appointment history...</div>
      ) : appointments.length === 0 ? (
        <div className="card">
          <p style={{ margin: 0, color: "var(--text-soft)" }}>No appointments found.</p>
        </div>
      ) : (
        appointments.map((appt) => (
          <div key={appt.id} className="card">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div>
                <h3 style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}>
                  <History size={18} color="var(--primary)" /> {appt.doctor_name || "Specialist"}
                </h3>
                <p style={{ margin: "4px 0 0", color: "var(--text-soft)", fontSize: "0.9rem" }}>
                  {appt.date} at {appt.time}
                </p>
              </div>
              <div className="actions-row">
                <span className={badgeClass(appt.status)}>{appt.status}</span>
                <span className={badgeClass(appt.payment_status || "unpaid")}>
                  {appt.payment_status || "unpaid"}
                </span>
              </div>
            </div>

            {(appt.consultation_notes || appt.prescription) && (
              <div
                style={{
                  background: "var(--surface-subtle)",
                  borderRadius: "var(--radius-sm)",
                  padding: 14,
                  marginTop: 10,
                }}
              >
                {appt.consultation_notes && (
                  <p style={{ margin: "0 0 8px", fontSize: "0.9rem" }}>
                    <FileText size={14} style={{ marginRight: 6 }} />
                    <strong>Doctor Notes:</strong> {appt.consultation_notes}
                  </p>
                )}
                {appt.prescription && (
                  <p style={{ margin: 0, fontSize: "0.9rem" }}>
                    <strong>Prescription:</strong> {appt.prescription}
                  </p>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default AppointmentHistory;
