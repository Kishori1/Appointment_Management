const crypto = require("crypto");

/**
 * Constant-time string comparison using SHA-256 digests so lengths do not leak.
 */
const safeCompare = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || !a || !b) {
    return false;
  }
  const digestA = crypto.createHash("sha256").update(a, "utf8").digest();
  const digestB = crypto.createHash("sha256").update(b, "utf8").digest();
  return crypto.timingSafeEqual(digestA, digestB);
};

module.exports = { safeCompare };
