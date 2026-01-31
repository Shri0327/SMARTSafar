import axios from "axios";

const AUTH_BASE_URL = import.meta.env.VITE_AUTH_API;

export const registerUser = (data) => {
  return axios.post(`${AUTH_BASE_URL}/auth/register`, data);
};

export const loginUser = (data) => {
  return axios.post(`${AUTH_BASE_URL}/auth/login`, data);
};

export const loginTC = (credentials) => {
  return axios.post(`${AUTH_BASE_URL}/auth/tc/login`, credentials);
};