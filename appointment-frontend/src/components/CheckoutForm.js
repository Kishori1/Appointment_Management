import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import api from "../api/client";

const CheckoutForm = ({ amount, appointmentId, onSuccess }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: "", message: "" });

    if (!stripe || !elements) {
      setStatus({ type: "error", message: "Stripe publishable key is not configured yet." });
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post("/payments/create-payment-intent", {
        appointmentId,
      });

      const result = await stripe.confirmCardPayment(data.clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        },
      });

      if (result.error) {
        setStatus({ type: "error", message: `Payment failed: ${result.error.message}` });
      } else if (result.paymentIntent.status === "succeeded") {
        await api.post("/payments/save-payment", {
          appointmentId,
          stripePaymentId: result.paymentIntent.id,
        });
        setStatus({ type: "success", message: "Payment successful!" });
        if (onSuccess) onSuccess();
      }
    } catch (err) {
      setStatus({
        type: "error",
        message: `Payment failed: ${err.response?.data?.error || err.message}`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 440 }}>
      <div
        style={{
          padding: 14,
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          marginBottom: 14,
          background: "#fff",
        }}
      >
        <CardElement />
      </div>

      {status.message && (
        <div className={`alert ${status.type === "error" ? "alert-error" : "alert-success"}`}>
          {status.message}
        </div>
      )}

      <button type="submit" className="btn btn-primary" disabled={!stripe || submitting}>
        {submitting ? "Processing..." : `Pay $${(amount / 100).toFixed(2)}`}
      </button>
    </form>
  );
};

export default CheckoutForm;
