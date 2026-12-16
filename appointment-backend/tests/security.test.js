process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_at_least_32_characters_long";
process.env.ADMIN_SECRET_KEY = process.env.ADMIN_SECRET_KEY || "test_admin_secret";
process.env.DOCTOR_INVITE_SECRET = process.env.DOCTOR_INVITE_SECRET || "test_doctor_invite";

const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

const { safeCompare } = require("../utils/crypto");
const verifyToken = require("../middleware/verifyToken");
const requireRole = require("../middleware/requireRole");
const { AppError, errorHandler } = require("../middleware/errorHandler");
const {
  isPositiveInt,
  validateIntParam,
  validateSignup,
  validateCreateAppointment,
  validateStatusUpdate,
} = require("../validators/validateRequest");

const createMockRes = () => {
  const res = { statusCode: 200, body: null };
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (data) => {
    res.body = data;
    return res;
  };
  return res;
};

test("safeCompare validates matching strings in constant time and rejects mismatches", () => {
  assert.equal(safeCompare("secret_123", "secret_123"), true);
  assert.equal(safeCompare("secret_123", "secret_124"), false);
  assert.equal(safeCompare("short", "much_longer_secret"), false);
  assert.equal(safeCompare("", ""), false);
  assert.equal(safeCompare(null, "abc"), false);
});

test("validateIntParam accepts positive integers and rejects non-numeric/zero/negative ids", () => {
  const mw = validateIntParam("id");

  let nextCalled = false;
  mw({ params: { id: "42" } }, createMockRes(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);

  for (const invalid of ["abc", "0", "-5", "1.5", ""]) {
    const res = createMockRes();
    let called = false;
    mw({ params: { id: invalid } }, res, () => {
      called = true;
    });
    assert.equal(called, false);
    assert.equal(res.statusCode, 400);
    assert.match(res.body.error, /Invalid numeric parameter/);
  }

  assert.equal(isPositiveInt("10"), true);
  assert.equal(isPositiveInt("xyz"), false);
});

test("verifyToken attaches req.user on valid Bearer JWT and returns 401 otherwise", () => {
  const token = jwt.sign(
    { id: 7, role: "user", email: "alice@example.com" },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const reqValid = { headers: { authorization: `Bearer ${token}` } };
  let nextCalled = false;
  verifyToken(reqValid, createMockRes(), () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.deepEqual(reqValid.user, { id: 7, role: "user", email: "alice@example.com" });

  const resMissing = createMockRes();
  verifyToken({ headers: {} }, resMissing, () => {});
  assert.equal(resMissing.statusCode, 401);

  const resBad = createMockRes();
  verifyToken({ headers: { authorization: "Bearer invalid.jwt.token" } }, resBad, () => {});
  assert.equal(resBad.statusCode, 401);
});

test("requireRole enforces allowed roles", () => {
  const adminOnly = requireRole("admin");

  let allowed = false;
  adminOnly({ user: { id: 1, role: "admin" } }, createMockRes(), () => {
    allowed = true;
  });
  assert.equal(allowed, true);

  const resForbidden = createMockRes();
  adminOnly({ user: { id: 2, role: "user" } }, resForbidden, () => {});
  assert.equal(resForbidden.statusCode, 403);
});

test("errorHandler maps PostgreSQL 22P02, 23505, and 413 entity.too.large cleanly", () => {
  const req = { method: "POST", originalUrl: "/api/test" };

  const res413 = createMockRes();
  errorHandler({ type: "entity.too.large" }, req, res413, () => {});
  assert.equal(res413.statusCode, 413);

  const res22p02 = createMockRes();
  errorHandler({ code: "22P02" }, req, res22p02, () => {});
  assert.equal(res22p02.statusCode, 400);

  const res23505 = createMockRes();
  errorHandler({ code: "23505" }, req, res23505, () => {});
  assert.equal(res23505.statusCode, 409);

  const resAppErr = createMockRes();
  errorHandler(new AppError("Conflict detected", 409), req, resAppErr, () => {});
  assert.equal(resAppErr.statusCode, 409);
  assert.equal(resAppErr.body.error, "Conflict detected");
});

test("validators reject invalid signup, appointment, and status payloads", () => {
  const badSignup = createMockRes();
  validateSignup({ body: { name: "A", email: "bad", password: "123", role: "user" } }, badSignup, () => {});
  assert.equal(badSignup.statusCode, 400);

  const badAppt = createMockRes();
  validateCreateAppointment(
    { body: { date: "2026-12-25", time: "09:00", doctor_id: "not-a-number" } },
    badAppt,
    () => {}
  );
  assert.equal(badAppt.statusCode, 400);

  const badStatus = createMockRes();
  validateStatusUpdate({ body: { status: "Deleted" } }, badStatus, () => {});
  assert.equal(badStatus.statusCode, 400);
});
