import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:4000/api",
});

export const fetchStations = async (query) => {
  const res = await API.get(`/stations?q=${query}`);
  return res.data;
};

export const getTrainRoutes = async (fromId, toId, date) => {
  return API.get(
    `/trains/between?fromId=${fromId}&toId=${toId}&date=${date}`
  );
};
