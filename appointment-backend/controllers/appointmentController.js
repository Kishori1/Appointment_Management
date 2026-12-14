const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const User = require("../models/User");
const { assertSlotAvailable } = require("../services/slotService");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const ensureOwnershipOrAdmin = (appointment, reqUser) => {
  if (reqUser.role === "admin") return;

  const matchesUserId = appointment.user_id != null && appointment.user_id === reqUser.id;
  const matchesLegacyEmail =
    appointment.user_id == null &&
    appointment.email?.toLowerCase() === reqUser.email?.toLowerCase();

  if (!matchesUserId && !matchesLegacyEmail) {
    throw new AppError("Forbidden: you do not own this appointment", 403);
  }
};

const getAppointments = asyncHandler(async (req, res) => {
  const { date, status, name, sort } = req.query;
  const filters = { date, status, name, sort };

  if (req.user.role === "doctor") {
    const doctor = await Doctor.findByUserId(req.user.id);
    if (!doctor) return res.json([]);
    filters.doctorId = doctor.id;
  } else if (req.user.role !== "admin") {
    filters.userId = req.user.id;
    filters.email = req.user.email;
  }

  const appointments = await Appointment.findAll(filters);
  res.json(appointments);
});

const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.findAll({
    userId: req.user.id,
    email: req.user.email,
    sort: "recent",
  });
  res.json(appointments);
});

const getAllAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.findAll(req.query);
  res.json(appointments);
});

const createAppointment = asyncHandler(async (req, res) => {
  const { name, email, date, time, doctor_name, doctor_id } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError("User account not found", 404);
  }

  let doctor = null;
  if (doctor_id) {
    doctor = await Doctor.findById(doctor_id);
  } else if (doctor_name) {
    doctor = await Doctor.findByName(doctor_name.trim());
  }

  const resolvedDoctorName = doctor ? doctor.name : doctor_name?.trim();
  if (!resolvedDoctorName) {
    throw new AppError("Doctor name is required", 400);
  }

  const appointmentDateTime = new Date(`${date}T${time}`);
  if (Number.isNaN(appointmentDateTime.getTime()) || appointmentDateTime < new Date()) {
    throw new AppError("Appointment date and time must be in the future", 400);
  }

  if (doctor) {
    await assertSlotAvailable(doctor.id, date, time);
  }

  try {
    const created = await Appointment.create({
      userId: req.user.id,
      name: (name || user.name).trim(),
      email: user.email.trim().toLowerCase(),
      date,
      time,
      doctorId: doctor ? doctor.id : null,
      doctorName: resolvedDoctorName,
      amount: doctor ? doctor.consultation_fee : 2000,
    });

    return res.status(201).json(created);
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("This time slot is already booked for the selected doctor", 409);
    }
    throw err;
  }
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const existing = await Appointment.findById(id);
  if (!existing) {
    throw new AppError("Appointment not found", 404);
  }

  await Appointment.updateStatus(id, status);
  res.json({ message: "Appointment status updated successfully" });
});

const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date, time } = req.body;

  const existing = await Appointment.findById(id);
  if (!existing) {
    throw new AppError("Appointment not found", 404);
  }

  ensureOwnershipOrAdmin(existing, req.user);

  if (existing.status === "Cancelled") {
    throw new AppError("Cancelled appointments cannot be rescheduled", 400);
  }

  const newDateTime = new Date(`${date}T${time}`);
  if (Number.isNaN(newDateTime.getTime()) || newDateTime < new Date()) {
    throw new AppError("New appointment date and time must be in the future", 400);
  }

  if (existing.doctor_id) {
    await assertSlotAvailable(existing.doctor_id, date, time, existing.id);
  }

  try {
    await Appointment.reschedule(id, date, time);
    return res.json({ message: "Appointment rescheduled successfully" });
  } catch (err) {
    if (err.code === "23505") {
      throw new AppError("This time slot is already booked for the selected doctor", 409);
    }
    throw err;
  }
});

const cancelAppointment = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const existing = await Appointment.findById(id);
  if (!existing) {
    throw new AppError("Appointment not found", 404);
  }

  ensureOwnershipOrAdmin(existing, req.user);

  if (existing.status === "Cancelled") {
    throw new AppError("Appointment is already cancelled", 400);
  }

  if (req.user.role !== "admin") {
    const appointmentDate = new Date(`${existing.date}T${existing.time || "00:00"}`);
    const hoursUntil = (appointmentDate - new Date()) / (1000 * 60 * 60);
    if (hoursUntil < 24) {
      throw new AppError("Cancellations allowed only 24 hours before", 400);
    }
  }

  await Appointment.cancel(id);
  res.json({ message: "Appointment cancelled successfully" });
});

module.exports = {
  getAppointments,
  getMyAppointments,
  getAllAppointments,
  createAppointment,
  updateAppointmentStatus,
  rescheduleAppointment,
  cancelAppointment,
};
