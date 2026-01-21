import dotenv from "dotenv";
import UserModel from "../models/userModel.js";

dotenv.config();

const uM = new UserModel();

class UserController {
  constructor() {}

  getAllUsers = async (req, res) => {
    try {
      const users = await uM.findAllUsers();
      res.status(200).json(users);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  };
}

export default UserController;
