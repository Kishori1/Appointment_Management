const express = require("express");
const { rateLimit } = require("express-rate-limit");
const config = require("../config/env");
const { signup, signin, getMe } = require("../controllers/authController");
const verifyToken = require("../middleware/verifyToken");
const { validateSignup, validateSignin } = require("../validators/validateRequest");

const router = express.Router();

const createAuthLimiter = () =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: config.authRateLimitMax,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many authentication attempts, please try again later" },
  });

const signupLimiter = createAuthLimiter();
const signinLimiter = createAuthLimiter();

router.post("/signup", signupLimiter, validateSignup, signup);
router.post("/signin", signinLimiter, validateSignin, signin);
router.get("/me", verifyToken, getMe);

module.exports = router;
