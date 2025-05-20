// // src/components/Profile.js
// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import profileIcon from "../image.png"; // update your path if needed

// const Profile = () => {
//   const [userData, setUserData] = useState({
//     name: "",
//     email: "",
//     phone: "",
//     dob: "",
//     gender: "",
//     address: "",
//   });

//   const [editing, setEditing] = useState(false);
//   const userId = localStorage.getItem("id"); // ✅ Make sure you store this on login
//   console.log("User ID from localStorage:", userId);
//   useEffect(() => {
//     const fetchProfile = async () => {
//       try {
//         const res = await axios.get(`http://localhost:5000/api/user/profile?id=${userId}`);
//         setUserData(res.data);
//       } catch (err) {
//         console.error("Failed to fetch profile:", err);
//       }
//     };

//     fetchProfile();
//   }, [userId]);

//   const handleChange = (e) => {
//     setUserData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value
//     }));
//   };

//   // const handleSave = async () => {
//   //   try {
//   //     await axios.put("http://localhost:5000/api/user/profile", {
//   //       ...userData,
//   //       userId
//   //     });
//   //     setEditing(false);
//   //     alert("Profile updated!");
//   //   } catch (err) {
//   //     console.error("Failed to update profile:", err);
//   //   }
//   // };
//   const handleSave = async () => {
//     try {
//       const token = localStorage.getItem("token");
//       await axios.put("http://localhost:5000/api/user/profile", userData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//         },
//       });
//       setEditing(false);
//       alert("Profile updated successfully!");
//     } catch (error) {
//       console.error("Error updating profile:", error);
//       alert("Error saving changes.");
//     }
//   };

//   return (
//     <div className="profile-container" style={{ maxWidth: "600px", margin: "auto" }}>
//       <h2>My Profile</h2>
//       <div className="profile-card" style={{ padding: "20px", border: "1px solid #ccc", borderRadius: "10px" }}>
//         <img src={profileIcon} alt="Profile" style={{ width: "100px", borderRadius: "50%" }} />

//         {["name", "email", "phone", "dob", "gender", "address"].map((field) => (
//           <div key={field} style={{ marginTop: "10px" }}>
//             <label><strong>{field.charAt(0).toUpperCase() + field.slice(1)}:</strong></label>
//             {editing ? (
//               <input
//                 type="text"
//                 name={field}
//                 value={userData[field] || ""}
//                 onChange={handleChange}
//                 style={{ width: "100%", padding: "6px", marginTop: "4px" }}
//               />
//             ) : (
//               <p>{userData[field] || "—"}</p>
//             )}
//           </div>
//         ))}

//         {editing ? (
//           <button onClick={handleSave} style={{ marginTop: "15px" }}>Save</button>
//         ) : (
//           <button onClick={() => setEditing(true)} style={{ marginTop: "15px" }}>Edit</button>
//         )}
//       </div>
//     </div>
//   );
// };

// export default Profile;
// src/components/Profile.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import profileIcon from "../image.png"; // update your path if needed

const Profile = () => {
  const [userData, setUserData] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
  });

  const [editing, setEditing] = useState(false);
  const userId = localStorage.getItem("id"); // ✅ Make sure you store this on login
  console.log("User ID from localStorage:", userId);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/user/profile?id=${userId}`);
        setUserData(res.data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      }
    };

    fetchProfile();
  }, [userId]);

  const handleChange = (e) => {
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSave = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.put(
        `http://localhost:5000/api/user/profile?id=${userId}`,
        userData,{
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Error saving changes.");
    }
  };

  return (
    <div className="profile-container" style={{ maxWidth: "600px", margin: "auto" }}>
      <h2>My Profile</h2>
      <div className="profile-card" style={{ padding: "20px", border: "1px solid #ccc", borderRadius: "10px" }}>
        <img src={profileIcon} alt="Profile" style={{ width: "100px", borderRadius: "50%" }} />

        {["name", "email", "phone", "dob", "gender", "address"].map((field) => (
          <div key={field} style={{ marginTop: "10px" }}>
            <label><strong>{field.charAt(0).toUpperCase() + field.slice(1)}:</strong></label>
            {editing ? (
              <input
                type="text"
                name={field}
                value={userData[field] || ""}
                onChange={handleChange}
                style={{ width: "100%", padding: "6px", marginTop: "4px" }}
              />
            ) : (
              <p>{userData[field] || "—"}</p>
            )}
          </div>
        ))}

        {editing ? (
          <button onClick={handleSave} style={{ marginTop: "15px" }}>Save</button>
        ) : (
          <button onClick={() => setEditing(true)} style={{ marginTop: "15px" }}>Edit</button>
        )}
      </div>
    </div>
  );
};

export default Profile;
