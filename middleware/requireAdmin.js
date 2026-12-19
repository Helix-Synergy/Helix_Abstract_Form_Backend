const crypto = require("crypto");
const jwt = require("jsonwebtoken");

function requireAdmin(req, res, next) {
  const authorization = req.get("Authorization") || "";
  const bearer = authorization.match(/^Bearer\s+(.+)$/i);
  if (bearer && process.env.JWT_SECRET && process.env.JWT_SECRET.length >= 32) {
    try {
      const payload = jwt.verify(bearer[1], process.env.JWT_SECRET);
      if (payload.sub === "helix-admin-dashboard" && payload.scope === "admin-dashboard") {
        req.dashboardAdmin = { subject: payload.sub };
        return next();
      }
    } catch (error) {
      // Continue to the legacy server-side API key check below.
    }
  }

  const expected = process.env.ADMIN_API_KEY || "";
  const supplied = req.get("X-Admin-Api-Key") || req.get("x-admin-key") || "";
  if (!expected && !process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Admin access is not configured." });
  }
  if (!expected) {
    return res.status(401).json({ message: "A valid dashboard session is required." });
  }
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(401).json({ message: "Unauthorized." });
  }
  return next();
}

module.exports = requireAdmin;
