import React, { useState } from "react";
import axios from "axios";

const Signup = ({ setToken }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user"); // Default role: user
  const [adminSecret, setAdminSecret] = useState(""); // Secret key for admin signup
  const [isSignedUp, setIsSignedUp] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    axios
      .post("http://localhost:5000/api/auth/signup", { name, email, password, role, adminSecret })
      .then((response) => {
        console.log(response.data);
        setIsSignedUp(true);
        alert("Signup Successful!");
      })
      .catch((error) => {
        console.error("Signup request failed:", error);
        alert("Signup failed. Please try again.");
      });
  };

  return (
    <div>
      {isSignedUp ? (
        <h2>Signup Successful!</h2>
      ) : (
        <>
          <h2>Signup</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              required
            />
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
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>

            {role === "admin" && (
              <input
                type="password"
                value={adminSecret}
                onChange={(e) => setAdminSecret(e.target.value)}
                placeholder="Admin Secret Key"
                required
              />
            )}

            <button type="submit">Sign Up</button>
          </form>
        </>
      )}
    </div>
  );
};

export default Signup;
