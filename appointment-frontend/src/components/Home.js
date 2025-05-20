// import React, { useState, useEffect } from 'react';
// // import { Link } from 'react-router-dom';
// import axios from 'axios';
// import '../App.css';

// const Home = () => {
//   const [doctors, setDoctors] = useState([
//     { name: 'Dr. John Doe', specialty: 'Cardiologist', experience: '16 years - Heart Surgeon' },
//     { name: 'Dr. Jane Smith', specialty: 'Neurologist', experience: '12 years - Brain Specialist' },
//     { name: 'Dr. Emily Johnson', specialty: 'Orthopedic', experience: '10 years - Bone & Joint Specialist' },
//     { name: 'Dr. Michael Brown', specialty: 'Dermatologist', experience: '8 years - Skin Specialist' }
//   ]);
//   const [showDoctors, setShowDoctors] = useState(false);
//   const [showBranches, setShowBranches] = useState(false);

//   useEffect(() => {
//     axios.get('http://localhost:5000/api/doctors')
//       .then(response => setDoctors(response.data))
//       .catch(error => console.error('Error fetching doctors:', error));
//   }, []);

//   return (
//     <div className="home-container">
//       <h1>Welcome to Our Healthcare System</h1>

   
//       <div className="grid-container">
        
//         <div className="grid-item">
//           <h2 onClick={() => setShowDoctors(!showDoctors)}>👨‍⚕️ <br />Our Specialist Doctors</h2>
//           {showDoctors && (
//             <div className="doctor-grid">
//               {doctors.map((doctor, index) => (
//                 <div key={index} className="doctor-card">
//                   <h3>{doctor.name}</h3>
//                   <p><strong>Specialty:</strong> {doctor.specialty}</p>
//                   <p><strong>Experience:</strong> {doctor.experience}</p>
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

         
//          <div className="grid-item">
//           <h2>Buy Medicines</h2>
//           <button 
//             className="store-button"
//             onClick={() => window.open('https://www.netmeds.com/order-medicine-online-in-pune', '_blank')}
//           >
//             Visit Store
//           </button>
//         </div>
       
//         <div className="grid-item">
//           <h2>Our Services</h2>
//           <ul>
//             <li>🚑 <strong>Ambulance Availability:</strong> Available 24/7</li>
//             <li>📞 <strong>Emergency Helpline:</strong> +91-1234567890</li>
//           </ul>
//         </div>
//       </div>

//       {/* Footer Section */}
//       <footer className="footer">
//         <div className="footer-container">
//           {/* Contact Us */}
//           <div className="footer-item">
//             <h3>Contact Us</h3>
//             <p>📍 Address: 123 Healthcare Street, India</p>
//             <p>📞 Phone: <a href="tel:+919876543210">+91-9876543210</a></p>
//             <p>✉️ Email: <a href="mailto:support@healthcare.com">support@healthcare.com</a></p>

//           </div>

//           {/* Our Branches */}
//           <div className="footer-item">
//             <h3 onClick={() => setShowBranches(!showBranches)}>Our Branches ⬇</h3>
//             {showBranches && (
//               <ul className="branches-list">
//                 <li>📍 Pune</li>
//                 <li>📍 Mumbai</li>
//                 <li>📍 Dhule</li>
//                 <li>📍 Nashik</li>
//                 <li>📍 Chennai</li>
//               </ul>
//             )}
//           </div>
//         </div>
//       </footer>
//     </div>
//   );
// };

// export default Home;




import React, { useState, useEffect } from 'react';
import axios from 'axios';
import '../App.css';

const Home = () => {
  const [doctors, setDoctors] = useState([
    { name: 'Dr. John Doe', specialty: 'Cardiologist', experience: '16 years - Heart Surgeon' },
    { name: 'Dr. Jane Smith', specialty: 'Neurologist', experience: '12 years - Brain Specialist' },
    { name: 'Dr. Emily Johnson', specialty: 'Orthopedic', experience: '10 years - Bone & Joint Specialist' },
    { name: 'Dr. Michael Brown', specialty: 'Dermatologist', experience: '8 years - Skin Specialist' }
  ]);
  const [showBranches, setShowBranches] = useState(false);

  useEffect(() => {
    axios.get('http://localhost:5000/api/doctors')
      .then(response => setDoctors(response.data))
      .catch(error => console.error('Error fetching doctors:', error));
  }, []);

  return (
    <div className="home-container">

      {/* Hero Section */}
      <section className="hero">
        <h1>Welcome to Our Healthcare System</h1>
        <p>Compassionate care from experienced professionals.
         Your health and well-being are our top priorities. 
          At our facility, we combine modern medical practices with a personal touch to ensure you receive the highest quality of care.
           Whether you're booking an appointment, consulting with a specialist, or simply seeking guidance, our dedicated team is here to support you every step of the way. 
           Experience healthcare that puts you first — accessible, respectful, and always compassionate.</p>
      </section>

      {/* Doctors Section */}
      <section className="doctors-section">
        <h2>Meet Our Specialists 👨‍⚕️</h2>
        <div className="doctors-list">
          {doctors.map((doctor, index) => (
            <div key={index} className="doctor-profile">
              <h3>{doctor.name}</h3>
              <p><strong>Specialty:</strong> {doctor.specialty}</p>
              <p><strong>Experience:</strong> {doctor.experience}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Medicine Banner Section */}
      <section className="medicine-banner">
        <h2>Need Medicines?</h2>
        <p>Shop online and get your medicines delivered to your doorstep!</p>
        <button
          className="store-button"
          onClick={() => window.open('https://www.netmeds.com/order-medicine-online-in-pune', '_blank')}
        >
          Visit Online Pharmacy
        </button>
      </section>

      {/* Services Section */}
      <section className="services-section">
        <h2>Our Services</h2>
        <div className="services-list">
          <div className="service-item">
            <span role="img" aria-label="ambulance">🚑</span>
            <strong>24/7 Ambulance</strong>
            <p>Emergency transport at your service</p>
          </div>
          <div className="service-item">
            <span role="img" aria-label="helpline">📞</span>
            <strong>Emergency Helpline</strong>
            <p>+91-1234567890</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-container">
          {/* Contact Us */}
          <div className="footer-item">
            <h3>Contact Us</h3>
            <p>📍 123 Healthcare Street, India</p>
            <p>📞 <a href="tel:+919876543210">+91-9876543210</a></p>
            <p>✉️ <a href="mailto:support@healthcare.com">support@healthcare.com</a></p>
          </div>

          {/* Branches */}
          <div className="footer-item">
            <h3 onClick={() => setShowBranches(!showBranches)} style={{ cursor: 'pointer' }}>
              Our Branches ⬇
            </h3>
            {showBranches && (
              <ul className="branches-list">
                <li>📍 Pune</li>
                <li>📍 Mumbai</li>
                <li>📍 Dhule</li>
                <li>📍 Nashik</li>
                <li>📍 Chennai</li>
              </ul>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
export default Home;

















