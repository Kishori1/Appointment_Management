const jwt = require("jsonwebtoken");
const config = require("../config/env");

/**
 * Verifies the Bearer JWT from the Authorization header and attaches `req.user`.
 */
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication token is required" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.user = {
      id: decoded.id,
      role: decoded.role,
      email: decoded.email,
    };
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid or expired authentication token" });
  }
};

module.exports = verifyToken;
