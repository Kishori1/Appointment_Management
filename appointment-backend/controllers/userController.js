const User = require("../models/User");
const { AppError, asyncHandler } = require("../middleware/errorHandler");

const getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || "",
    dob: user.dob ? new Date(user.dob).toISOString().split("T")[0] : "",
    gender: user.gender || "",
    address: user.address || "",
    role: user.role,
  });
});

const updateUserProfile = asyncHandler(async (req, res) => {
  const { name, email, phone, dob, gender, address } = req.body;
  const formattedDOB = new Date(dob).toISOString().split("T")[0];
  const normalizedEmail = email.trim().toLowerCase();

  const existingWithEmail = await User.findByEmail(normalizedEmail);
  if (existingWithEmail && existingWithEmail.id !== req.user.id) {
    throw new AppError("Email already exists", 409);
  }

  const updated = await User.updateProfile(req.user.id, {
    name: name.trim(),
    email: normalizedEmail,
    phone: phone.trim(),
    dob: formattedDOB,
    gender: gender.trim(),
    address: address.trim(),
  });

  if (!updated) {
    throw new AppError("User not found", 404);
  }

  res.json({ message: "Profile updated successfully" });
});

module.exports = {
  getUserProfile,
  updateUserProfile,
};
