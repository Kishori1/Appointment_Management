const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const config = require("../config/env");
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const { safeCompare } = require("../utils/crypto");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const signup = asyncHandler(async (req, res) => {
  const {
    name,
    email,
    password,
    role,
    adminSecret,
    doctorInviteSecret,
    specialty,
    experience,
    consultationFee,
  } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  if (role === "admin") {
    if (!config.adminSecretKey || !safeCompare(adminSecret, config.adminSecretKey)) {
      throw new AppError("Unauthorized to create an admin account", 403);
    }
  }

  if (role === "doctor") {
    if (!config.doctorInviteSecret || !safeCompare(doctorInviteSecret, config.doctorInviteSecret)) {
      throw new AppError(
        "Doctor registration requires a valid invitation key or admin creation",
        403
      );
    }
  }

  const existing = await User.findByEmail(normalizedEmail);
  if (existing) {
    throw new AppError("Email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role,
  });

  let doctorProfile = null;
  if (role === "doctor") {
    doctorProfile = await Doctor.create({
      userId: user.id,
      name: user.name,
      specialty: specialty?.trim() || "General Physician",
      experience: experience?.trim() || "5+ years",
      consultationFee: Number(consultationFee) > 0 ? Number(consultationFee) : 2000,
    });
  }

  res.status(201).json({
    message: "User created successfully",
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
    doctor: doctorProfile,
  });
});

const signin = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findByEmail(normalizedEmail);
  if (!user) {
    throw new AppError("User not found", 400);
  }

  if (user.role.toLowerCase() !== role.toLowerCase()) {
    throw new AppError(`Unauthorized! You are registered as ${user.role}`, 403);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError("Invalid password", 400);
  }

  const token = jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );

  res.status(200).json({
    message: "Sign-in successful!",
    token,
    id: user.id,
    role: user.role,
    name: user.name,
    email: user.email,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  res.json(user);
});

module.exports = { signup, signin, getMe };
