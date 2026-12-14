import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { CreditCard, Receipt } from "lucide-react";
import api from "../api/client";
import CheckoutForm from "./CheckoutForm";

const badgeClass = (status) => `badge badge-${(status || "unpaid").toLowerCase()}`;

const PaymentPage = () => {
  const location = useLocation();
  const pendingPayment = location.state || null;
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const res = await api.get("/payments/history");
      setHistory(res.data);
    } catch (err) {
      console.error("Failed to fetch payment history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing & Payments</h1>
          <p className="page-subtitle">Secure Stripe checkout and itemized consultation receipts.</p>
        </div>
      </div>

      {pendingPayment?.appointmentId ? (
        <div className="card">
          <h3 className="card-title">
            <CreditCard size={19} color="var(--primary)" /> Complete Consultation Payment
          </h3>
          <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
            Appointment #{pendingPayment.appointmentId}
            {pendingPayment.doctorName ? ` · ${pendingPayment.doctorName}` : ""}
            {pendingPayment.date ? ` · ${pendingPayment.date} ${pendingPayment.time || ""}` : ""}
          </p>
          <CheckoutForm
            amount={pendingPayment.amount || 2000}
            appointmentId={pendingPayment.appointmentId}
            onSuccess={fetchHistory}
          />
        </div>
      ) : (
        <div className="alert alert-info">
          Select an unpaid appointment on the <strong>Book & Manage</strong> page to pay online.
        </div>
      )}

      <div className="card">
        <h3 className="card-title">
          <Receipt size={19} color="var(--primary)" /> Payment History
        </h3>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Appointment</th>
                <th>Doctor</th>
                <th>Visit Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "var(--text-soft)" }}>
                    No payments recorded yet.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id}>
                    <td>#{item.appointment_id}</td>
                    <td>{item.doctor_name || "N/A"}</td>
                    <td>{item.appointment_date || "—"}</td>
                    <td>
                      <strong>${Number(item.amount).toFixed(2)}</strong>
                    </td>
                    <td>
                      <span className={badgeClass(item.status === "succeeded" ? "paid" : item.status)}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentPage;
