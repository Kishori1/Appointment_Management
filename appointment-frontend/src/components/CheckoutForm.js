import React, { useState } from "react";
import { CardElement, useStripe, useElements } from "@stripe/react-stripe-js";

const CheckoutForm = ({ amount, appointmentId, userId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!stripe || !elements) return;

    try {
      // ✅ Step 1: Create payment intent
      const res = await fetch("http://localhost:5000/api/payments/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, appointmentId }) // 🔥 Do not send userId here
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Failed to create payment intent");

      const { clientSecret } = data;

      // ✅ Step 2: Confirm payment
      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
        }
      });

      if (result.error) {
        setStatus("Payment failed: " + result.error.message);
      } else if (result.paymentIntent.status === "succeeded") {
        setStatus("Payment successful!");

        // ✅ Step 3: Save payment to backend
        await fetch("http://localhost:5000/api/payments/save-payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            appointmentId,
            stripePaymentId: result.paymentIntent.id,
            amount,
            status: result.paymentIntent.status
          })
        });
      }
    } catch (err) {
      console.error("Payment Error:", err);
      setStatus("Payment failed: " + err.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: "400px", margin: "0 auto" }}>
      <CardElement />
      <button type="submit" disabled={!stripe}>Pay ${amount / 100}</button>
      {status && <p>{status}</p>}
    </form>
  );
};

export default CheckoutForm;
