const express = require("express");
const {
  getAllAppointments,
  updateAppointmentStatus,
  getAppointments,
  createAppointment,
  rescheduleAppointment,
  // getUserAppointments,
  cancelAppointment
} = require("../controllers/appointmentController");

const router = express.Router();

// Appointment Routes
router.get("/", getAppointments); 
router.get("/all", getAllAppointments); 
router.post("/", createAppointment); 
router.put("/:id/status", updateAppointmentStatus); 


router.put("/:id/reschedule", rescheduleAppointment);
router.put("/:id/cancel", cancelAppointment);
//router.get("/history/:userId", getUserAppointments); // ✅ New route
// router.get('/', getUserAppointments);
router.get("/filtered", getAppointments);

module.exports = router;
















































// const express = require("express");
// const {
//   getAllAppointments,
//   updateAppointmentStatus,
//   getAppointments,
//   createAppointment,
//   rescheduleAppointment,
//   getUserAppointments,
//   cancelAppointment
// } = require("../controllers/appointmentController");

// const router = express.Router();

// // Route to get all appointments (admin)
// router.get("/all", getAllAppointments);
// router.get("/", getAppointments); 
// // Route to get appointments for logged-in user
// router.get('/appointments/user', getUserAppointments); // ✅ Changed from '/' to '/user'

// // Route to get filtered appointments
// router.get("/filtered", getAppointments);  // ✅ Already distinct

// // Create appointment
// router.post("/", createAppointment);

// // Update appointment status
// router.put("/:id/status", updateAppointmentStatus);

// // Reschedule appointment
// router.put("/:id/reschedule", rescheduleAppointment);

// // Cancel appointment
// router.put("/:id/cancel", cancelAppointment);

// module.exports = router;
