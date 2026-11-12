import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (typeof authHeader !== "string" || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return res.status(401).json({ error: "Authentication required." });
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    return res.status(500).json({ error: "Server authentication is not configured." });
  }

  try {
    const decoded = jwt.verify(token, jwtSecret);
    if (!decoded || typeof decoded.userId !== "string" || !decoded.userId) {
      return res.status(401).json({ error: "Invalid or expired token." });
    }

    req.user = { userId: decoded.userId };
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

