import api from "./index";

export const fetchAllUsers = () => {
  return api.get("/users");
};
