import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "foodiehub_secret_key_2024";

export const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : null;

  if (!token) return res.status(401).json({ message: "Sign-in is required" });

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: "Your session is invalid or expired. Please sign in again." });
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user?.role)) {
    return res.status(403).json({ message: "You do not have permission to perform this action." });
  }
  next();
};