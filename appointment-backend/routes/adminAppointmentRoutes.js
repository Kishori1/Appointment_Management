const express = require("express");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const { validateIntParam, validateStatusUpdate } = require("../validators/validateRequest");
const adminController = require("../controllers/adminController");
const adminAppointmentController = require("../controllers/adminAppointmentController");

const router = express.Router();

router.use(verifyToken, requireRole("admin"));

router.get("/users", adminController.getAllUsers);
router.post("/doctors", adminController.createDoctor);
router.get("/appointments", adminAppointmentController.getAllAppointments);
router.put("/appointments/:id", validateIntParam("id"), validateStatusUpdate, adminAppointmentController.updateAppointmentStatus);

// Legacy admin paths kept for backwards compatibility
router.get("/", adminAppointmentController.getAllAppointments);
router.put("/:id", validateIntParam("id"), validateStatusUpdate, adminAppointmentController.updateAppointmentStatus);

module.exports = router;
