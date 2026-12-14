const path = require("path");
const dotenv = require("dotenv");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const config = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || "development",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  db: {
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD ?? "",
    database: process.env.DB_NAME || "appointment_db",
  },
  jwt: {
    secret: process.env.JWT_SECRET || "",
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
  },
  adminSecretKey: process.env.ADMIN_SECRET_KEY || "",
  doctorInviteSecret: process.env.DOCTOR_INVITE_SECRET || "",
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 15,
  email: {
    user: process.env.EMAIL_USER || "",
    pass: process.env.EMAIL_PASS || "",
  },
  stripe: {
    secretKey: process.env.STRIPE_SECRET_KEY || "",
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
  },
};

if (!config.jwt.secret) {
  throw new Error("FATAL: JWT_SECRET environment variable is required.");
}

if (
  config.nodeEnv === "production" &&
  (config.jwt.secret.length < 32 || config.jwt.secret.startsWith("dev_"))
) {
  throw new Error("FATAL: Production JWT_SECRET must be a strong secret (at least 32 chars).");
}

if (!config.adminSecretKey) {
  console.warn("WARNING: ADMIN_SECRET_KEY is not set; admin signup is disabled.");
}

if (!config.doctorInviteSecret) {
  console.warn("WARNING: DOCTOR_INVITE_SECRET is not set; public doctor signup is disabled.");
}

module.exports = config;
