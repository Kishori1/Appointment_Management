const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const {
  validateIntParam,
  validateCreateAppointment,
  validateRescheduleAppointment,
  validateStatusUpdate,
} = require("../validators/validateRequest");
const {
  getAllAppointments,
  updateAppointmentStatus,
  getAppointments,
  getMyAppointments,
  createAppointment,
  rescheduleAppointment,
  cancelAppointment,
} = require("../controllers/appointmentController");

const router = express.Router();

router.use(verifyToken);

router.get("/", getAppointments);
router.get("/my", getMyAppointments);
router.get("/filtered", getAppointments);
router.get("/all", requireRole("admin"), getAllAppointments);

router.post("/", validateCreateAppointment, createAppointment);
router.put("/:id/status", validateIntParam("id"), requireRole("admin"), validateStatusUpdate, updateAppointmentStatus);
router.put("/:id/reschedule", validateIntParam("id"), validateRescheduleAppointment, rescheduleAppointment);
router.put("/:id/cancel", validateIntParam("id"), cancelAppointment);

module.exports = router;
