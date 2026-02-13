import db from "../config/db.js";

class UserModel {
  async findAllUsers() {
    const sql = "SELECT * FROM users";
    const [rows] = await db.query(sql);
    return rows;
  }
}

export default UserModel;
