const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const { validateIntParam } = require("../validators/validateRequest");
const {
  getDoctors,
  getDoctorSlots,
  getMyDoctorProfile,
  updateMySchedules,
  addMyLeave,
  removeMyLeave,
  getMyDoctorAppointments,
  updateDoctorAppointment,
} = require("../controllers/doctorController");

const router = express.Router();

// Public doctor directory & available slot lookup
router.get("/", getDoctors);
router.get("/:id/slots", validateIntParam("id"), getDoctorSlots);

// Logged-in doctor portal routes
router.get("/me/profile", verifyToken, requireRole("doctor"), getMyDoctorProfile);
router.put("/me/schedules", verifyToken, requireRole("doctor"), updateMySchedules);
router.post("/me/leaves", verifyToken, requireRole("doctor"), addMyLeave);
router.delete("/me/leaves/:leaveId", verifyToken, requireRole("doctor"), validateIntParam("leaveId"), removeMyLeave);
router.get("/me/appointments", verifyToken, requireRole("doctor"), getMyDoctorAppointments);
router.put("/me/appointments/:id", verifyToken, requireRole("doctor"), validateIntParam("id"), updateDoctorAppointment);

module.exports = router;
