const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/;
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

const isNonEmptyString = (val) => typeof val === "string" && val.trim().length > 0;
const isPositiveInt = (val) => POSITIVE_INT_REGEX.test(String(val ?? "").trim());

const sendValidationError = (res, message) => res.status(400).json({ error: message });

const validateIntParam = (...paramNames) => (req, res, next) => {
  for (const name of paramNames) {
    const raw = req.params[name];
    if (!isPositiveInt(raw)) {
      return sendValidationError(res, `Invalid numeric parameter: ${name}`);
    }
  }
  return next();
};

const validateSignup = (req, res, next) => {
  const { name, email, password, role } = req.body;
  if (!isNonEmptyString(name)) return sendValidationError(res, "Name is required");
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return sendValidationError(res, "Valid email is required");
  }
  if (typeof password !== "string" || password.length < 6) {
    return sendValidationError(res, "Password must be at least 6 characters");
  }
  if (!["user", "admin", "doctor"].includes(role)) {
    return sendValidationError(res, "Invalid role selected");
  }
  return next();
};

const validateSignin = (req, res, next) => {
  const { email, password, role } = req.body;
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return sendValidationError(res, "Valid email is required");
  }
  if (!isNonEmptyString(password)) {
    return sendValidationError(res, "Password is required");
  }
  if (!isNonEmptyString(role)) {
    return sendValidationError(res, "Role is required");
  }
  return next();
};

const validateProfileUpdate = (req, res, next) => {
  const { name, email, phone, dob, gender, address } = req.body;
  if (!isNonEmptyString(name)) return sendValidationError(res, "Name is required");
  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    return sendValidationError(res, "Valid email is required");
  }
  if (!isNonEmptyString(phone)) return sendValidationError(res, "Phone is required");
  if (!isNonEmptyString(dob) || Number.isNaN(new Date(dob).getTime())) {
    return sendValidationError(res, "Valid date of birth is required");
  }
  if (!isNonEmptyString(gender)) return sendValidationError(res, "Gender is required");
  if (!isNonEmptyString(address)) return sendValidationError(res, "Address is required");
  return next();
};

const validateCreateAppointment = (req, res, next) => {
  const { date, time, doctor_name, doctor_id } = req.body;
  if (!isNonEmptyString(date) || !DATE_REGEX.test(date)) {
    return sendValidationError(res, "Valid date (YYYY-MM-DD) is required");
  }
  if (!isNonEmptyString(time) || !TIME_REGEX.test(time)) {
    return sendValidationError(res, "Valid time (HH:MM) is required");
  }
  if (doctor_id !== undefined && doctor_id !== null && doctor_id !== "" && !isPositiveInt(doctor_id)) {
    return sendValidationError(res, "Invalid doctor_id");
  }
  if (!isNonEmptyString(doctor_name) && !doctor_id) {
    return sendValidationError(res, "Doctor selection is required");
  }
  return next();
};

const validateRescheduleAppointment = (req, res, next) => {
  const { date, time } = req.body;
  if (!isNonEmptyString(date) || !DATE_REGEX.test(date)) {
    return sendValidationError(res, "Valid date (YYYY-MM-DD) is required");
  }
  if (!isNonEmptyString(time) || !TIME_REGEX.test(time)) {
    return sendValidationError(res, "Valid time (HH:MM) is required");
  }
  return next();
};

const validateStatusUpdate = (req, res, next) => {
  const { status } = req.body;
  const allowed = ["Pending", "Approved", "Cancelled", "Completed"];
  if (!allowed.includes(status)) {
    return sendValidationError(res, `Status must be one of: ${allowed.join(", ")}`);
  }
  return next();
};

module.exports = {
  isPositiveInt,
  validateIntParam,
  validateSignup,
  validateSignin,
  validateProfileUpdate,
  validateCreateAppointment,
  validateRescheduleAppointment,
  validateStatusUpdate,
};
