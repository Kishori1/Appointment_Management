import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import profileIcon from "../image.png"; // ✅ your profile image path

const Sidebar = ({ onLogout }) => {
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    console.log("🧾 Stored Username:", storedName); // ✅ Add this line
    if (storedName) {
      setUserName(storedName);
    }
  }, []);

  return (
    <div className="sidebar">
      <div className="sidebar-profile">
        <img
          src={profileIcon}
          alt="Profile"
          className="profile-pic"
          style={{ width: "80px", height: "80px", borderRadius: "50%" }}
        />
        <h3>{userName}</h3>
      </div>
      <ul className="sidebar-links">
      <li><Link to="/profile">Profile</Link></li> 

        <li><Link to="/payment">Payment History</Link></li>
        <li><Link to="/appointment-history">Appointment History</Link></li>

        <li><button onClick={onLogout}>Logout</button></li>
      </ul>
    </div>
  );
};


export default Sidebar;




































// import React from "react";
// import { Link } from "react-router-dom";
// import "../App.css";

// const Sidebar = ({ userName, onLogout }) => {
//   return (
//     <div className="sidebar">
//       <div className="sidebar-header">
//         <h3>Welcome</h3>
//         <p>{userName || "User"}</p>
//       </div>
//       <ul className="sidebar-nav">
//         <li><Link to="/appointments">Appointments</Link></li>
//         <li><Link to="/payment">Payments</Link></li>
//         <li><button className="logout-btn" onClick={onLogout}>Logout</button></li>
//       </ul>
//     </div>
//   );
// };

// export default Sidebar;


