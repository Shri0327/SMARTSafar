import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const SECRET = process.env.JWT_SECRET;

/**
 * USER AUTH (existing behavior)
 */
export default function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);
    req.user = decoded; // user context
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid token" });
  }
}

/**
 * TC ONLY AUTH
 */
export const protectTC = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);

    // STRICT ROLE CHECK
    if (decoded.role !== "tc") {
      return res.status(403).json({ message: "Access denied. Ticket Collectors only." });
    }

    req.user = decoded; // { id, role, name }
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
