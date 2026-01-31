import express from "express";
import UserController from "../controllers/userController.js";
import { authenticate } from "../middlewares/auth.js";

const router = express.Router();
const userController = new UserController();

router.get("/", authenticate, userController.getAllUsers);

export default router;