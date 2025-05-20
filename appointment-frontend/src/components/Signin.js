import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Signin = ({ setToken, setRole }) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setSelectedRole] = useState("user");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/signin", {
        email,
        password,
        role,
      });

      console.log("Login Response:", response.data);

      const { token, role: userRole, name, email: userEmail,id:userId} = response.data;

      // Store everything in localStorage
      localStorage.setItem("token", token);
      localStorage.setItem("role", userRole);
      localStorage.setItem("userName", name);
      localStorage.setItem("email", userEmail);
      localStorage.setItem("id", userId);

      // Set token and role to state
      setToken(token);
      setRole(userRole);

      setMessage("Login Successful!");

      // Check if the email is correctly stored in localStorage
      const storedEmail = localStorage.getItem("email");
      console.log("Retrieved email from localStorage:", storedEmail);

      // Navigate immediately after localStorage is set
      navigate(userRole === "admin" ? "/admin-dashboard" : "/appointments");

    } catch (error) {
      console.error("Signin Error:", error.response?.data);
      alert(error.response?.data?.error || "Error signing in!");
    }
  };

  return (
    <div>
      <h2>Sign In</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <select value={role} onChange={(e) => setSelectedRole(e.target.value)}>
          <option value="user">User</option>
          <option value="admin">Admin</option>
        </select>
        <button type="submit">Sign In</button>
      </form>
      <p>{message}</p>
    </div>
  );
};

export default Signin;




// import React, { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// const Signin = ({ setToken }) => {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [role, setRole] = useState("user"); 
//   const [message, setMessage] = useState("");
//   const [isSignedIn, setIsSignedIn] = useState(false); 
//   const navigate = useNavigate();

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const response = await axios.post("http://localhost:5000/api/auth/signin", {
//         email,
//         password,
//         role, 
//       });

//       console.log("Login Response:", response.data); 
//       const { token, role: userRole } = response.data; 
//       localStorage.setItem("token", token);
//       localStorage.setItem("role", userRole);
//       setToken(token);
//       setMessage("Login Successful!");
//       setIsSignedIn(true);

     
//       setTimeout(() => {
//         if (userRole === "admin") {
//           navigate("/admin-dashboard");
//         } else {
//           navigate("/appointments");
//         }
//       }, 100); 
//     } catch (error) {
//       console.error("Signin Error:", error.response?.data);
//       alert(error.response?.data?.error || "Error signing in!");
//     }
//   };

//   return (
//     <div>
//       {isSignedIn ? (
//         <h2>{message}</h2>
//       ) : (
//         <div>
//           <h2>Sign In</h2>
//           <form onSubmit={handleSubmit}>
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="Email"
//               required
//             />
//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="Password"
//               required
//             />

//             {/* Role Selection Dropdown */}
//             <select value={role} onChange={(e) => setRole(e.target.value)}>
//               <option value="user">User</option>
//               <option value="admin">Admin</option>
//             </select>

//             <button type="submit">Sign In</button>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Signin;


























































// import React, { useState } from 'react';
// import axios from 'axios';


// const Signin = ({ setToken }) => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [message, setMessage] = useState('');
//   const [isSignedIn, setIsSignedIn] = useState(false); // Track login state


//   const handleSubmit = (e) => {
//     e.preventDefault();


//     axios.post('http://localhost:5000/api/auth/signin', { email, password })
//       .then(response => {
//         localStorage.setItem('token', response.data.token);
//         setToken(response.data.token);
//         setMessage(response.data.message); // Display success message
//         setIsSignedIn(true); // Hide form after login
//       })
//       .catch(error => {
//         alert(error.response?.data?.error || 'Error signing in!');
//       });
//   };


//   return (
//     <div>
//       {isSignedIn ? (
//         <h2>{message}</h2>
//       ) : (
//         <div>
//           <h2>Sign In</h2>
//           <form onSubmit={handleSubmit}>
//             <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" required />
//             <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" required />
//             <button type="submit">Sign In</button>
//           </form>
//         </div>
//       )}
//     </div>
//   );
// };


// export default Signin;