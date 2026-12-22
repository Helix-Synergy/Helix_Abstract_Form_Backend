const crypto = require("crypto");

function requireAdmin(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    return res.status(401).json({ success: false, message: "Admin authentication required." });
  }

  try {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("Malformed token");

    const signingInput = parts[0] + "." + parts[1];
    const expected = crypto.createHmac("sha256", secret).update(signingInput).digest();
    const supplied = Buffer.from(parts[2], "base64url");

    if (expected.length !== supplied.length || !crypto.timingSafeEqual(expected, supplied)) {
      throw new Error("Invalid signature");
    }

    const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf8"));
    if (payload.role !== "admin" || (payload.exp && payload.exp <= Math.floor(Date.now() / 1000))) {
      throw new Error("Invalid admin claims");
    }

    req.admin = { role: "admin" };
    return next();
  } catch {
    return res.status(401).json({ success: false, message: "Invalid or expired admin session." });
  }
}

module.exports = requireAdmin;
