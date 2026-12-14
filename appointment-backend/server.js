const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const config = require("./config/env");
const { pool, query, testConnection } = require("./config/database");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");
const { startReminderCron, stopReminderCron } = require("./cronJobs/reminderCron");

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const adminAppointmentRoutes = require("./routes/adminAppointmentRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const paymentController = require("./controllers/paymentController");
const faqRoutes = require("./routes/faqRoutes");
const reminderRoutes = require("./routes/reminderRoutes");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: config.frontendUrl,
    credentials: true,
  })
);

// Stripe webhook requires the raw request body before express.json() parses it
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  paymentController.handleWebhook
);

app.use(express.json({ limit: "100kb" }));

app.get("/api/health", async (req, res) => {
  try {
    await query("SELECT 1");
    return res.status(200).json({ status: "ok", db: "connected", env: config.nodeEnv });
  } catch (err) {
    return res.status(503).json({ status: "unhealthy", db: "disconnected", env: config.nodeEnv });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/admin", adminAppointmentRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/faq", faqRoutes);
app.use("/api", reminderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const startServer = (port = config.port) => {
  testConnection().then((connected) => {
    if (connected) {
      startReminderCron();
    } else {
      console.warn("Reminder cron not started until PostgreSQL connection is available.");
    }
  });

  const server = app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
  });

  let shuttingDown = false;
  const shutdown = (signal) => {
    if (shuttingDown) return;
    shuttingDown = true;
    console.log(`Received ${signal}. Starting graceful shutdown...`);

    stopReminderCron();

    const forceTimer = setTimeout(() => {
      console.error("Forced shutdown after timeout.");
      process.exit(1);
    }, 10000);
    forceTimer.unref();

    server.close(async () => {
      try {
        await pool.end();
        console.log("HTTP server and PostgreSQL pool closed cleanly.");
        process.exit(0);
      } catch (err) {
        console.error("Error closing PostgreSQL pool:", err.message);
        process.exit(1);
      }
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  return server;
};

if (require.main === module) {
  startServer();
}

module.exports = app;
module.exports.startServer = startServer;
