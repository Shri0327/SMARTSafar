import db from "../db/config.js";

class UserModel {
  constructor() {}

  findAllUsers() {
    return new Promise((resolve, reject) => {
      const query = "SELECT username, role FROM users";

      db.query(query, (err, result) => {
        if (err) {
          console.error(err);
          return reject(err);
        }
        resolve(result);
      });
    });
  }
}

export default UserModel;
