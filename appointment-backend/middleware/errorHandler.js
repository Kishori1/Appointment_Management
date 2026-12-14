class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

/**
 * Wraps async Express route handlers so thrown/rejected errors reach `errorHandler`.
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

const notFoundHandler = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, _next) => {
  let statusCode = err.statusCode || err.status || 500;
  let message =
    err.isOperational || statusCode < 500 ? err.message : "Internal server error";

  if (err.type === "entity.too.large" || statusCode === 413) {
    statusCode = 413;
    message = "Payload too large";
  } else if (err.code === "22P02") {
    statusCode = 400;
    message = "Invalid input format";
  } else if (err.code === "23505") {
    statusCode = 409;
    if (!err.isOperational) {
      message = "Resource already exists";
    }
  }

  if (statusCode >= 500) {
    console.error(`[ERROR] ${req.method} ${req.originalUrl}:`, err);
  }

  res.status(statusCode).json({ error: message });
};

module.exports = {
  AppError,
  asyncHandler,
  notFoundHandler,
  errorHandler,
};
