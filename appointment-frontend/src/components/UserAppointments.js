import React, { useEffect, useState } from "react";
import axios from "axios";

const UserAppointments = () => {
  const [appointments, setAppointments] = useState([]);
  const userEmail = localStorage.getItem("userEmail"); // Get logged-in user's email

  useEffect(() => {
    fetchUserAppointments();
  }, []);

  const fetchUserAppointments = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/appointments");
      console.log("User Appointments Data:", response.data); // Debugging output

      // Filter appointments for the logged-in user
      const userAppointments = response.data.filter(
        (appt) => appt.User?.email === userEmail
      );

      setAppointments(userAppointments);
    } catch (error) {
      console.error("Error fetching user appointments:", error);
    }
  };

  return (
    <div>
      <h2>Your Appointments</h2>
      <table border="1">
        <thead>
          <tr>
            <th>Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {appointments.map((appt) => (
            <tr key={appt.id}>
              <td>{appt.date}</td>
              <td>{appt.status}</td> {/* Status should update dynamically */}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserAppointments;
