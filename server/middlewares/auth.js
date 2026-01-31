import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import * as ticketCollectorModel from "../models/ticketCollectorModel.js";

dotenv.config();
const SECRET = process.env.JWT_SECRET;

/* ===============================
   VERIFY JWT (USER OR TC)
================================ */
export const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: "Token missing" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, SECRET);

    req.user = decoded;

    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};

/* ===============================
   TC ONLY
================================ */
export const protectTC = async (req, res, next) => {
  try {
    const employeeCode = req.user.sub;

    const tc =
      await ticketCollectorModel.findTicketCollectorByCode(employeeCode);

    if (!tc) {
      return res.status(403).json({ message: "TC access only" });
    }

    req.tc = tc;
    next();
  } catch (err) {
    return res.status(500).json({ message: "TC auth error" });
  }
};
