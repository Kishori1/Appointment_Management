const Doctor = require("../models/Doctor");
const Appointment = require("../models/Appointment");
const { AppError } = require("../middleware/errorHandler");

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const toHHMM = (minutes) => {
  const h = String(Math.floor(minutes / 60)).padStart(2, "0");
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
};

const getDayOfWeek = (dateStr) => {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).getDay();
};

const getTodayLocalDateStr = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

/**
 * Generates available & booked slots for a doctor on a given `YYYY-MM-DD` date.
 */
const getSlotsForDoctorAndDate = async (doctorId, dateStr, excludeAppointmentId = null) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor) {
    throw new AppError("Doctor not found", 404);
  }

  const leave = await Doctor.findLeaveByDate(doctorId, dateStr);
  if (leave) {
    return {
      doctor,
      date: dateStr,
      available: false,
      reason: leave.reason ? `Doctor is on leave: ${leave.reason}` : "Doctor is on leave on this date",
      slots: [],
    };
  }

  const dayOfWeek = getDayOfWeek(dateStr);
  const schedule = await Doctor.getScheduleForDay(doctorId, dayOfWeek);

  if (schedule && !schedule.is_available) {
    return {
      doctor,
      date: dateStr,
      available: false,
      reason: "Doctor is not available on this day of the week",
      slots: [],
    };
  }

  const startTime = schedule ? schedule.start_time : "09:00";
  const endTime = schedule ? schedule.end_time : "17:00";
  const step = schedule ? schedule.slot_duration_minutes : doctor.slot_duration_minutes || 30;

  const startMin = toMinutes(startTime);
  const endMin = toMinutes(endTime);
  const bookedSet = new Set(await Doctor.getBookedTimesForDate(doctorId, dateStr, excludeAppointmentId));

  const isToday = dateStr === getTodayLocalDateStr();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const slots = [];
  for (let t = startMin; t + step <= endMin; t += step) {
    const hhmm = toHHMM(t);
    const isPast = isToday && t <= nowMinutes;
    const isBooked = bookedSet.has(hhmm);
    slots.push({
      time: hhmm,
      booked: isBooked,
      past: isPast,
      available: !isBooked && !isPast,
    });
  }

  return {
    doctor,
    date: dateStr,
    available: slots.some((s) => s.available),
    reason: slots.length === 0 ? "No slots configured for this day" : null,
    slots,
  };
};

/**
 * Validates that a specific `(doctorId, date, time)` slot is open for booking.
 */
const assertSlotAvailable = async (doctorId, dateStr, timeStr, excludeAppointmentId = null) => {
  const normalizedTime = timeStr.slice(0, 5);
  const result = await getSlotsForDoctorAndDate(doctorId, dateStr, excludeAppointmentId);

  if (!result.available && result.slots.length === 0) {
    throw new AppError(result.reason || "Doctor is unavailable on this date", 400);
  }

  const matchingSlot = result.slots.find((s) => s.time === normalizedTime);
  if (result.slots.length > 0 && !matchingSlot) {
    throw new AppError(
      `Selected time (${normalizedTime}) does not match the doctor's scheduled slots`,
      400
    );
  }

  const conflict = await Appointment.findActiveSlotConflict(
    doctorId,
    dateStr,
    normalizedTime,
    excludeAppointmentId
  );
  if (conflict || (matchingSlot && matchingSlot.booked)) {
    throw new AppError("This time slot is already booked for the selected doctor", 409);
  }
};

module.exports = {
  getSlotsForDoctorAndDate,
  assertSlotAvailable,
};
