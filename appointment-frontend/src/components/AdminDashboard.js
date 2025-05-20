
import React, { useEffect, useState } from "react";
import axios from "axios";
import '../App.css';


const AdminDashboard = () => {
  const [appointments, setAppointments] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedView, setSelectedView] = useState(null);

  useEffect(() => {
    fetchAppointments();
    fetchUsers();
  }, []);

  const fetchAppointments = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/appointments");
      setAppointments(response.data);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/admin/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  };

  const sendReminder = async (appointmentId) => {
    try {
      await axios.post("http://localhost:5000/api/send-reminder", { id: appointmentId });
      alert("Reminder Sent Successfully!");
    } catch (error) {
      alert("Failed to send reminder");
      console.error("Error sending reminder:", error);
    }
  };

  const updateStatus = async (appointmentId, status) => {
    try {
      const response = await fetch(`http://localhost:5000/api/appointments/${appointmentId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (!response.ok) {
        throw new Error("Failed to update appointment status");
      }

      alert("Appointment updated successfully!");
      fetchAppointments();
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="dashboard-container">
      <h2 className="dashboard-title">Admin Dashboard</h2>

      <div className="card-container">
        <div
          className={`card-box ${selectedView === "users" ? "active" : ""}`}
          onClick={() => setSelectedView("users")}
        >
          All Users
        </div>

        <div
          className={`card-box ${selectedView === "appointments" ? "active" : ""}`}
          onClick={() => setSelectedView("appointments")}
        >
          All Appointments
        </div>
      </div>

      {selectedView === "users" && (
        <>
          <h3>All Users</h3>
          <table border="1" cellPadding="5" cellSpacing="0">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Address</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.name || "Unknown"}</td>
                  <td>{user.email}</td>
                  <td>{user.phone}</td>
                  <td>{user.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {selectedView === "appointments" && (
        <>
          <h3>All Appointments</h3>
          <table border="1" cellPadding="5" cellSpacing="0">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((appt) => (
                <tr key={appt.id}>
                  <td>{appt.name || "Unknown"}</td>
                  <td>{appt.email}</td>
                  <td>{appt.date}</td>
                  <td>{appt.time}</td>
                  <td>{appt.status}</td>
                  <td>
                    <button onClick={() => updateStatus(appt.id, "Approved")}>Approve</button>
                    <button onClick={() => updateStatus(appt.id, "Cancelled")}>Cancel</button>
                    <button onClick={() => sendReminder(appt.id)}>Send Reminder</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;




// import React, { useEffect, useState } from "react";
// import axios from "axios";

// const AdminDashboard = () => {
//   const [appointments, setAppointments] = useState([]);
//   const [users, setUsers] = useState([]);

//   useEffect(() => {
//     fetchAppointments();
//     fetchUsers();
//   }, []);

//   const fetchAppointments = async () => {
//     try {
//       const response = await axios.get("http://localhost:5000/api/appointments");
//       setAppointments(response.data);
//     } catch (error) {
//       console.error("Error fetching appointments:", error);
//     }
//   };

//   const fetchUsers = async () => {
//     try {
//       const response = await axios.get("http://localhost:5000/api/admin/users");  // Updated URL
//       console.log("Users Data:", response.data);
//       setUsers(response.data);
//     } catch (error) {
//       console.error("Error fetching users:", error);
//     }
//   };

//   const sendReminder = async (appointmentId) => {
//     try {
//       await axios.post("http://localhost:5000/api/send-reminder", { id: appointmentId });
//       alert("Reminder Sent Successfully!");
//     } catch (error) {
//       alert("Failed to send reminder");
//       console.error("Error sending reminder:", error);
//     }
//   };

//   const updateStatus = async (appointmentId, status) => {
//     try {
//       const response = await fetch(`http://localhost:5000/api/appointments/${appointmentId}/status`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ status }),
//       });

//       if (!response.ok) {
//         throw new Error("Failed to update appointment status");
//       }

//       alert("Appointment updated successfully!");
//       fetchAppointments(); // Refresh data
//     } catch (error) {
//       alert(error.message);
//     }
//   };

//   return (
//     <div style={{ padding: "20px" }}>
//       <h2>Admin Dashboard</h2>

//       {/* Users Section */}
//       <h3>All Users</h3>
//       <table border="1" cellPadding="5" cellSpacing="0">
//         <thead>
//           <tr>
//             <th>ID</th>
//             <th>Name</th>
//             <th>Email</th>
//             <th>Phone</th>
//             <th>Address</th>
//           </tr>
//         </thead>
//         <tbody>
//           {users.map((user) => (
//             <tr key={user.id}>
//               <td>{user.id}</td>
//               <td>{user.name || "Unknown"}</td>
//               <td>{user.email}</td>
//               <td>{user.phone}</td>
//               <td>{user.address}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>

//       {/* Appointments Section */}
//       <h3 style={{ marginTop: "40px" }}>All Appointments</h3>
//       <table border="1" cellPadding="5" cellSpacing="0">
//         <thead>
//           <tr>
//             <th>User</th>
//             <th>Email</th>
//             <th>Date</th>
//             <th>Time</th>
//             <th>Status</th>
//             <th>Action</th>
//           </tr>
//         </thead>
//         <tbody>
//           {appointments.map((appt) => (
//             <tr key={appt.id}>
//               <td>{appt.name || "Unknown"}</td>
//               <td>{appt.email}</td>
//               <td>{appt.date}</td>
//               <td>{appt.time}</td>
//               <td>{appt.status}</td>
//               <td>
//                 <button onClick={() => updateStatus(appt.id, "Approved")}>Approve</button>
//                 <button onClick={() => updateStatus(appt.id, "Cancelled")}>Cancel</button>
//                 <button onClick={() => sendReminder(appt.id)}>Send Reminder</button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default AdminDashboard;



// import React, { useEffect, useState } from "react";
// import axios from "axios";

// const AdminDashboard = () => {
//   const [appointments, setAppointments] = useState([]);

//   useEffect(() => {
//     fetchAppointments();
//   }, []);

//   const fetchAppointments = async () => {
//     try {
//       const response = await axios.get("http://localhost:5000/api/appointments");
//       console.log("Appointments Data:", response.data); 
//       setAppointments(response.data);
//     } catch (error) {
//       console.error("Error fetching appointments:", error);
//     }
//   };

//   const sendReminder = async (appointmentId) => {
//     try {
//       await axios.post("http://localhost:5000/api/send-reminder", { id: appointmentId });
//       alert("Reminder Sent Successfully!");
//     } catch (error) {
//       alert("Failed to send reminder");
//       console.error("Error sending reminder:", error);
//     }
//   };

//   const updateStatus = async (appointmentId, status) => {
//     try {
//       const response = await fetch(`http://localhost:5000/api/appointments/${appointmentId}/status`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ status }),
//       });

//       if (!response.ok) {
//           throw new Error("Failed to update appointment status");
//       }

//       alert("Appointment updated successfully!");
//   } catch (error) {
//       alert(error.message);
//   }
//   };

//   return (
//     <div>
//       <h2>Admin Dashboard</h2>
//       <table border="1">
//         <thead>
//           <tr>
//             <th>User</th>
//             <th>Email</th>
//             <th>Date</th>
//             <th>Time</th>
//             <th>Status</th>
//             {/* <th>Payment Status</th> */}
//             <th>Action</th>
//           </tr>
//         </thead>
//         <tbody>
//           {appointments.map((appt) => (
//             <tr key={appt.id}>
//               <td>{appt.name || "Unknown"}</td>
//               <td>{appt.email}</td>
//               <td>{appt.date}</td>
//               <td>{appt.time}</td>
//               <td>{appt.status}</td>
//               <td>
//                 <button onClick={() => updateStatus(appt.id, "Approved")}>
//                   Approve
//                 </button>
//                 <button onClick={() => updateStatus(appt.id, "Cancelled")}>
//                   Cancel
//                 </button>
//                 <button onClick={() => sendReminder(appt.id)}>Send Reminder</button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// };
