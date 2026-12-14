/**
 * Restricts route access to users whose role is in `allowedRoles`.
 * Must be placed after `verifyToken`.
 */
const requireRole = (...allowedRoles) => {
  const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());

  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!normalizedAllowed.includes(String(req.user.role).toLowerCase())) {
      return res.status(403).json({ error: "Forbidden: insufficient permissions" });
    }

    return next();
  };
};

module.exports = requireRole;
