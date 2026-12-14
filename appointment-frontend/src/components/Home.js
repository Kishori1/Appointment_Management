import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Ambulance,
  CalendarCheck,
  Clock,
  MapPin,
  PhoneCall,
  Pill,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import api from "../api/client";
import "../App.css";

const FALLBACK_DOCTORS = [
  { id: 1, name: "Dr. John Doe", specialty: "Cardiologist", experience: "16 years - Heart Surgeon", consultation_fee: 2500 },
  { id: 2, name: "Dr. Jane Smith", specialty: "Neurologist", experience: "12 years - Brain Specialist", consultation_fee: 3000 },
  { id: 3, name: "Dr. Emily Johnson", specialty: "Orthopedic", experience: "10 years - Bone & Joint Specialist", consultation_fee: 2000 },
  { id: 4, name: "Dr. Michael Brown", specialty: "Dermatologist", experience: "8 years - Skin Specialist", consultation_fee: 1800 },
];

const Home = ({ token, role }) => {
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState(FALLBACK_DOCTORS);
  const [showBranches, setShowBranches] = useState(false);

  useEffect(() => {
    api
      .get("/doctors")
      .then((response) => {
        if (Array.isArray(response.data) && response.data.length > 0) {
          setDoctors(response.data);
        }
      })
      .catch((error) => console.error("Error fetching doctors:", error));
  }, []);

  const handleBookClick = (doctor) => {
    if (!token) {
      navigate("/signin");
      return;
    }
    if (role === "user") {
      navigate("/appointments", { state: { preselectedDoctorId: doctor.id } });
    }
  };

  return (
    <div>
      <section className="hero-section">
        <div className="hero-inner">
          <div>
            <div className="hero-badge">
              <ShieldCheck size={16} /> Trusted Digital Healthcare Platform
            </div>
            <h1 className="hero-title">Smart, conflict-free medical appointments in seconds.</h1>
            <p className="hero-text">
              Browse verified specialists, check real-time slot availability, manage reschedules,
              and access consultation notes and secure online payments in one place.
            </p>
            <div className="hero-actions">
              <Link to={token ? "/appointments" : "/signup"} className="btn btn-primary">
                <CalendarCheck size={18} /> Book an Appointment
              </Link>
              <a href="#specialists" className="btn btn-secondary">
                <Stethoscope size={18} /> Browse Specialists
              </a>
            </div>
          </div>

          <div className="hero-stats-card">
            <div>
              <div className="hero-stat-num">{doctors.length}+</div>
              <div className="hero-stat-label">Verified Specialists</div>
            </div>
            <div>
              <div className="hero-stat-num">24/7</div>
              <div className="hero-stat-label">Ambulance & Support</div>
            </div>
            <div>
              <div className="hero-stat-num">Real-Time</div>
              <div className="hero-stat-label">Slot Availability</div>
            </div>
            <div>
              <div className="hero-stat-num">5 Cities</div>
              <div className="hero-stat-label">Clinic Branches</div>
            </div>
          </div>
        </div>
      </section>

      <section id="specialists" className="section-block">
        <h2 className="section-heading">Meet Our Specialists</h2>
        <p className="section-sub">
          Experienced physicians across major specialties with transparent consultation fees.
        </p>

        <div className="doctors-grid">
          {doctors.map((doctor) => (
            <div key={doctor.id || doctor.name} className="doctor-card">
              <div>
                <span className="specialty-tag">{doctor.specialty || "Specialist"}</span>
                <h3 style={{ margin: "12px 0 6px" }}>{doctor.name}</h3>
                <p style={{ margin: 0, color: "var(--text-soft)", fontSize: "0.9rem" }}>
                  {doctor.experience || "Experienced Clinician"}
                </p>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  paddingTop: "12px",
                  borderTop: "1px solid var(--border)",
                }}
              >
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-soft)" }}>Consultation</div>
                  <div style={{ fontWeight: 700 }}>
                    ${((doctor.consultation_fee || 2000) / 100).toFixed(2)}
                  </div>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleBookClick(doctor)}
                >
                  Book Slot
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section-block" style={{ paddingTop: 0 }}>
        <h2 className="section-heading">Care Beyond Appointments</h2>
        <p className="section-sub">Fast pharmacy delivery and emergency medical support.</p>

        <div className="services-grid">
          <div className="card">
            <h3 className="card-title">
              <Pill size={20} color="var(--primary)" /> Online Pharmacy
            </h3>
            <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
              Order prescribed medicines online and get doorstep delivery from trusted partners.
            </p>
            <button
              className="btn btn-secondary"
              onClick={() =>
                window.open("https://www.netmeds.com/order-medicine-online-in-pune", "_blank")
              }
            >
              Visit Online Pharmacy
            </button>
          </div>

          <div className="card">
            <h3 className="card-title">
              <Ambulance size={20} color="var(--primary)" /> 24/7 Ambulance
            </h3>
            <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
              Rapid emergency medical transport available round-the-clock across all branches.
            </p>
            <span className="badge badge-approved">
              <Clock size={13} style={{ marginRight: 5 }} /> Always Active
            </span>
          </div>

          <div className="card">
            <h3 className="card-title">
              <PhoneCall size={20} color="var(--primary)" /> Emergency Helpline
            </h3>
            <p style={{ color: "var(--text-muted)", marginTop: 0 }}>
              Speak directly with our triage team for urgent care guidance.
            </p>
            <a href="tel:+911234567890" className="btn btn-secondary">
              +91-1234567890
            </a>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-inner">
          <div>
            <h4>CarePulse Healthcare</h4>
            <p style={{ margin: 0, fontSize: "0.9rem" }}>
              Modern clinical care, transparent scheduling, and digital health records.
            </p>
          </div>
          <div>
            <h4>Contact Us</h4>
            <p style={{ margin: "4px 0" }}>123 Healthcare Street, India</p>
            <p style={{ margin: "4px 0" }}>
              Phone: <a href="tel:+919876543210">+91-9876543210</a>
            </p>
            <p style={{ margin: "4px 0" }}>
              Email: <a href="mailto:support@healthcare.com">support@healthcare.com</a>
            </p>
          </div>
          <div>
            <h4
              onClick={() => setShowBranches((prev) => !prev)}
              style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
            >
              <MapPin size={16} /> Our Branches {showBranches ? "▲" : "▼"}
            </h4>
            {showBranches ? (
              <ul style={{ listStyle: "none", padding: 0, margin: 0, fontSize: "0.9rem" }}>
                <li>Pune</li>
                <li>Mumbai</li>
                <li>Dhule</li>
                <li>Nashik</li>
                <li>Chennai</li>
              </ul>
            ) : (
              <p style={{ margin: 0, fontSize: "0.88rem", color: "#94a3b8" }}>
                Click to view all 5 regional clinic locations.
              </p>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
