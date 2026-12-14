const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const { getSlotsForDoctorAndDate } = require("../services/slotService");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;

const resolveLoggedInDoctor = async (reqUser) => {
  let doctor = await Doctor.findByUserId(reqUser.id);
  if (!doctor) {
    const user = await User.findById(reqUser.id);
    if (!user) throw new AppError("User account not found", 404);
    doctor = await Doctor.create({
      userId: user.id,
      name: user.name,
      specialty: "General Physician",
      experience: "5+ years",
      consultationFee: 2000,
    });
  }
  return doctor;
};

const getDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.findAll();
  res.json(doctors);
});

const getDoctorSlots = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!date || !DATE_REGEX.test(date)) {
    throw new AppError("Valid date query param (YYYY-MM-DD) is required", 400);
  }

  const slotInfo = await getSlotsForDoctorAndDate(Number(id), date);
  res.json(slotInfo);
});

const getMyDoctorProfile = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const schedules = await Doctor.getSchedules(doctor.id);
  const leaves = await Doctor.getLeaves(doctor.id);
  res.json({ doctor, schedules, leaves });
});

const updateMySchedules = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const { schedules } = req.body;

  if (!Array.isArray(schedules) || schedules.length === 0) {
    throw new AppError("schedules array is required", 400);
  }

  for (const item of schedules) {
    if (typeof item.day_of_week !== "number" || item.day_of_week < 0 || item.day_of_week > 6) {
      throw new AppError("day_of_week must be between 0 and 6", 400);
    }
    if (!TIME_REGEX.test(item.start_time) || !TIME_REGEX.test(item.end_time)) {
      throw new AppError("start_time and end_time must be valid HH:MM times", 400);
    }
    if (item.is_available && item.start_time >= item.end_time) {
      throw new AppError("end_time must be after start_time for available days", 400);
    }
  }

  const updated = await Doctor.upsertSchedules(doctor.id, schedules);
  res.json({ message: "Weekly schedule updated", schedules: updated });
});

const addMyLeave = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const { leave_date, reason } = req.body;

  if (!leave_date || !DATE_REGEX.test(leave_date)) {
    throw new AppError("Valid leave_date (YYYY-MM-DD) is required", 400);
  }

  const created = await Doctor.addLeave(doctor.id, leave_date, reason || "");
  res.status(201).json({ message: "Leave date added", leave: created });
});

const removeMyLeave = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const deleted = await Doctor.removeLeave(doctor.id, Number(req.params.leaveId));
  if (!deleted) {
    throw new AppError("Leave record not found", 404);
  }
  res.json({ message: "Leave date removed" });
});

const getMyDoctorAppointments = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const appointments = await Appointment.findAll({ doctorId: doctor.id, sort: "recent" });
  res.json(appointments);
});

const updateDoctorAppointment = asyncHandler(async (req, res) => {
  const doctor = await resolveLoggedInDoctor(req.user);
  const { id } = req.params;
  const { status, consultation_notes, prescription } = req.body;

  const existing = await Appointment.findById(Number(id));
  if (!existing) {
    throw new AppError("Appointment not found", 404);
  }
  if (existing.doctor_id !== doctor.id) {
    throw new AppError("Forbidden: appointment belongs to another doctor", 403);
  }

  if (status && !["Pending", "Approved", "Completed", "Cancelled"].includes(status)) {
    throw new AppError("Invalid appointment status", 400);
  }

  const updated = await Appointment.updateClinicalDetails(existing.id, {
    status,
    consultationNotes: consultation_notes,
    prescription,
  });

  res.json({ message: "Appointment updated", appointment: updated });
});

module.exports = {
  getDoctors,
  getDoctorSlots,
  getMyDoctorProfile,
  updateMySchedules,
  addMyLeave,
  removeMyLeave,
  getMyDoctorAppointments,
  updateDoctorAppointment,
};
