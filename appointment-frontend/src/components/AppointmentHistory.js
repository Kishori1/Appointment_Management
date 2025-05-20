import React, { useEffect, useState } from 'react';
import axios from 'axios';

const AppointmentHistory = () => {
  const [appointments, setAppointments] = useState([]);
  const userEmail = localStorage.getItem("email");
  //localStorage.setItem("userEmail", "kishori.bhamare.r@gmail.com");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const response = await axios.get("http://localhost:5000/api/appointments");
        
        // Debug Logging
        console.log("✅ All Appointments from API:", response.data);
        console.log("📧 userEmail from localStorage:", userEmail);

        // Filter based on email comparison (case-insensitive)
        const userAppointments = response.data.filter(
          (appt) => appt.email?.toLowerCase() === userEmail?.toLowerCase()
        );

        console.log("🔍 Filtered Appointments for user:", userAppointments);

        setAppointments(userAppointments);
      } catch (error) {
        console.error("Error fetching appointments:", error);
      }
    };

    fetchAppointments();
  }, [userEmail]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">My Appointment History</h2>
      {appointments.length === 0 ? (
        <p>No appointments found.</p>
      ) : (
        <ul className="space-y-4">
          {appointments.map((appt) => (
            <li key={appt.id} className="border p-4 rounded shadow">
              <p><strong>Date:</strong> {new Date(appt.date).toLocaleDateString()}</p>
              <p><strong>Time:</strong> {appt.time}</p>
              <p><strong>Doctor:</strong> {appt.doctor_name || "N/A"}</p>
              <p><strong>Status:</strong> {appt.status}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AppointmentHistory;





// import React, { useEffect, useState } from 'react';
// import axios from 'axios';

// const AppointmentHistory = () => {
//   const [appointments, setAppointments] = useState([]);

//   useEffect(() => {
//     const fetchAppointments = async () => {
//       try {
//         const token = localStorage.getItem('token'); // Retrieve JWT token from localStorage
//         if (!token) {
//           console.error('No token found.');
//           return;
//         }
//         // Send GET request to fetch user-specific appointments
//         const response = await axios.get('/api/appointments/user', {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         });
//         setAppointments(response.data);
//       } catch (error) {
//         console.error('Error fetching appointments:', error);
//       }
//     };

//     fetchAppointments();
//   }, []);

//   return (
//     <div className="p-4">
//       <h2 className="text-xl font-bold mb-4">My Appointment History</h2>
//       {appointments.length === 0 ? (
//         <p>No appointments found.</p>
//       ) : (
//         <ul className="space-y-4">
//           {appointments.map((appt) => (
//             <li key={appt.id} className="border p-4 rounded shadow">
//               <p><strong>Date:</strong> {new Date(appt.appointment_date).toLocaleString()}</p>
//               <p><strong>Doctor:</strong> {appt.doctor_name}</p>
//               <p><strong>Status:</strong> {appt.status}</p>
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };

// export default AppointmentHistory;
