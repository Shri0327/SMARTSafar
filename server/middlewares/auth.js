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
 * TICKET COLLECTOR AUTH
 */
export function ticketCollectorAuth(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res
      .status(401)
      .json({ message: "Ticket Collector token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);

    // 🔒 HARD CHECK: ensure this token belongs to a Ticket Collector
    if (!decoded.tcId) {
      return res
        .status(403)
        .json({ message: "Invalid Ticket Collector token" });
    }

    req.ticketCollector = {
      tcId: decoded.tcId,
    };

    next();
  } catch (err) {
    return res
      .status(403)
      .json({ message: "Invalid Ticket Collector token" });
  }
}
