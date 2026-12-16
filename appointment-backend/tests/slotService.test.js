process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_at_least_32_characters_long";

const test = require("node:test");
const assert = require("node:assert/strict");

const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const { getSlotsForDoctorAndDate, assertSlotAvailable } = require("../services/slotService");

const futureWeekday = () => {
  const d = new Date(Date.now() + 14 * 86400000);
  while (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return d.toISOString().split("T")[0];
};

test("getSlotsForDoctorAndDate marks booked slots and blocks leave dates", async () => {
  const origFindById = Doctor.findById;
  const origFindLeave = Doctor.findLeaveByDate;
  const origGetSchedule = Doctor.getScheduleForDay;
  const origBookedTimes = Doctor.getBookedTimesForDate;

  try {
    const dateStr = futureWeekday();
    Doctor.findById = async () => ({ id: 1, name: "Dr. Test", slot_duration_minutes: 30 });
    Doctor.findLeaveByDate = async () => null;
    Doctor.getScheduleForDay = async () => ({
      start_time: "09:00",
      end_time: "11:00",
      slot_duration_minutes: 30,
      is_available: true,
    });
    Doctor.getBookedTimesForDate = async () => ["09:30"];

    const res = await getSlotsForDoctorAndDate(1, dateStr);
    assert.equal(res.available, true);
    assert.equal(res.slots.length, 4);
    assert.deepEqual(
      res.slots.map((s) => ({ time: s.time, available: s.available })),
      [
        { time: "09:00", available: true },
        { time: "09:30", available: false },
        { time: "10:00", available: true },
        { time: "10:30", available: true },
      ]
    );

    Doctor.findLeaveByDate = async () => ({ leave_date: dateStr, reason: "Conference" });
    const leaveRes = await getSlotsForDoctorAndDate(1, dateStr);
    assert.equal(leaveRes.available, false);
    assert.equal(leaveRes.slots.length, 0);
    assert.match(leaveRes.reason, /Conference/);
  } finally {
    Doctor.findById = origFindById;
    Doctor.findLeaveByDate = origFindLeave;
    Doctor.getScheduleForDay = origGetSchedule;
    Doctor.getBookedTimesForDate = origBookedTimes;
  }
});

test("assertSlotAvailable throws 409 on double-booking conflict and 400 on unscheduled time", async () => {
  const origFindById = Doctor.findById;
  const origFindLeave = Doctor.findLeaveByDate;
  const origGetSchedule = Doctor.getScheduleForDay;
  const origBookedTimes = Doctor.getBookedTimesForDate;
  const origFindConflict = Appointment.findActiveSlotConflict;

  try {
    const dateStr = futureWeekday();
    Doctor.findById = async () => ({ id: 1, name: "Dr. Test", slot_duration_minutes: 30 });
    Doctor.findLeaveByDate = async () => null;
    Doctor.getScheduleForDay = async () => ({
      start_time: "09:00",
      end_time: "11:00",
      slot_duration_minutes: 30,
      is_available: true,
    });
    Doctor.getBookedTimesForDate = async () => ["09:30"];
    Appointment.findActiveSlotConflict = async (_docId, _d, time) =>
      time === "09:30" ? { id: 99 } : null;

    await assert.rejects(
      () => assertSlotAvailable(1, dateStr, "09:30"),
      (err) => err.statusCode === 409
    );

    await assert.rejects(
      () => assertSlotAvailable(1, dateStr, "14:00"),
      (err) => err.statusCode === 400
    );

    await assertSlotAvailable(1, dateStr, "10:00");
  } finally {
    Doctor.findById = origFindById;
    Doctor.findLeaveByDate = origFindLeave;
    Doctor.getScheduleForDay = origGetSchedule;
    Doctor.getBookedTimesForDate = origBookedTimes;
    Appointment.findActiveSlotConflict = origFindConflict;
  }
});
