import api from "./index";

export const fetchTrainStatus = (trainNo) => {
  return api.get(`/scrape/train/${trainNo}`);
};

export const fetchStations = async (query) => {
  const res = await api.get(`/stations?q=${query}`);
  return res.data;
};

export const getTrainRoutes = (fromId, toId, date) => {
  return api.get(
    `/trains/between?fromId=${fromId}&toId=${toId}&date=${date}`
  );
};

export const fetchAllTrains = async () => {
  const res = await api.get("/scrape/trains");
  return res.data;
};

export const fetchLiveTrainStatus = (trainNo) => {
  return api.get(`/scrape/train/${trainNo}`);
};