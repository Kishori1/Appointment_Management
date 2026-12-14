const User = require("../models/User");
const Doctor = require("../models/Doctor");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const getAllUsers = asyncHandler(async (req, res) => {
  const users = await User.findAllPublic();
  res.json(users);
});

const createDoctor = asyncHandler(async (req, res) => {
  const { name, specialty, experience, consultation_fee, slot_duration_minutes } = req.body;
  if (!name || !name.trim()) {
    throw new AppError("Doctor name is required", 400);
  }

  const doctor = await Doctor.create({
    name: name.trim(),
    specialty: specialty?.trim() || "General Physician",
    experience: experience?.trim() || "5+ years",
    consultationFee: Number(consultation_fee) > 0 ? Number(consultation_fee) : 2000,
    slotDurationMinutes: Number(slot_duration_minutes) > 0 ? Number(slot_duration_minutes) : 30,
  });

  res.status(201).json({ message: "Doctor created successfully", doctor });
});

module.exports = { getAllUsers, createDoctor };
