process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_at_least_32_characters_long";
process.env.ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || "test_admin_secret";
process.env.DOCTOR_INVITE_SECRET = process.env.DOCTOR_INVITE_SECRET || "test_doctor_invite";

const test = require("node:test");
const assert = require("node:assert/strict");

const User = require("../models/User");
const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const { signup } = require("../controllers/authController");
const { updateUserProfile } = require("../controllers/userController");
const { createAppointment } = require("../controllers/appointmentController");

const runHandler = (handler, req) =>
  new Promise((resolve) => {
    const res = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(data) {
        this.body = data;
        resolve({ res, err: null });
        return this;
      },
    };
    handler(req, res, (err) => resolve({ res, err }));
  });

test("signup rejects anonymous doctor registration with 403 and duplicate emails with 409", async () => {
  const origFindByEmail = User.findByEmail;

  try {
    User.findByEmail = async () => null;
    const { err: docErr } = await runHandler(signup, {
      body: {
        name: "Dr. Uninvited",
        email: "uninvited@example.com",
        password: "password123",
        role: "doctor",
      },
    });
    assert.equal(docErr.statusCode, 403);

    User.findByEmail = async () => ({ id: 1, email: "dup@example.com" });
    const { err: dupErr } = await runHandler(signup, {
      body: {
        name: "Duplicate",
        email: "dup@example.com",
        password: "password123",
        role: "user",
      },
    });
    assert.equal(dupErr.statusCode, 409);
  } finally {
    User.findByEmail = origFindByEmail;
  }
});

test("updateUserProfile returns 409 when changing email to an existing account's email", async () => {
  const origFindByEmail = User.findByEmail;
  try {
    User.findByEmail = async () => ({ id: 99, email: "taken@example.com" });
    const { err } = await runHandler(updateUserProfile, {
      user: { id: 1, role: "user", email: "user1@example.com" },
      body: {
        name: "User One",
        email: "taken@example.com",
        phone: "1234567890",
        dob: "1995-05-05",
        gender: "Female",
        address: "123 Main St",
      },
    });
    assert.equal(err.statusCode, 409);
  } finally {
    User.findByEmail = origFindByEmail;
  }
});

test("createAppointment uses authenticated user.email rather than spoofed req.body.email", async () => {
  const origUserFindById = User.findById;
  const origDoctorFindByName = Doctor.findByName;
  const origApptCreate = Appointment.create;

  try {
    const futureDate = new Date(Date.now() + 10 * 86400000).toISOString().split("T")[0];
    let recordedEmail = null;

    User.findById = async () => ({ id: 5, name: "Real User", email: "real@example.com" });
    Doctor.findByName = async () => null;
    Appointment.create = async (payload) => {
      recordedEmail = payload.email;
      return { id: 101, ...payload };
    };

    const { res, err } = await runHandler(createAppointment, {
      user: { id: 5, role: "user", email: "real@example.com" },
      body: {
        name: "Real User",
        email: "spoofed@victim.com",
        date: futureDate,
        time: "10:00",
        doctor_name: "Dr. Someone",
      },
    });

    assert.equal(err, null);
    assert.equal(res.statusCode, 201);
    assert.equal(recordedEmail, "real@example.com");
    assert.equal(res.body.email, "real@example.com");
  } finally {
    User.findById = origUserFindById;
    Doctor.findByName = origDoctorFindByName;
    Appointment.create = origApptCreate;
  }
});
