import React from "react";
import CheckoutForm from "./CheckoutForm";

const PaymentPage = ({ amount = 2000, appointmentId = 1, userId = 1 }) => {
  return (
    <div>
      <CheckoutForm amount={amount} appointmentId={appointmentId} userId={userId} />
    </div>  
  );
};

export default PaymentPage;
