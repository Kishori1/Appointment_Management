const Appointment = require("../models/Appointment");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const getAllAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.findAll(req.query);
  res.json(appointments);
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const existing = await Appointment.findById(id);
  if (!existing) {
    throw new AppError("Appointment not found", 404);
  }

  await Appointment.updateStatus(id, status);
  res.json({ message: "Appointment status updated" });
});

module.exports = {
  getAllAppointments,
  updateAppointmentStatus,
};
