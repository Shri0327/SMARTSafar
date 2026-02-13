import api from "./index";

export const fetchTrainStatus = (trainNo) => {
  return api.get(`/scrape/train/${trainNo}`);
};

export const fetchTrainByNumber = async (trainNumber) => {
  const res = await api.get(`/trains/classes/by-number/${trainNumber}`);
  return res.data.data;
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


// =========================
// Booking / Seat APIs
// =========================

export const fetchTrainClasses = async (trainId) => {
  const res = await api.get(`/trains/${trainId}/classes`);
  return res.data.data; // returns ["1A","2A","3A"]
};

export const fetchAvailableSeats = async ({
  trainId,
  journeyDate,
  fromStationId,
  toStationId,
  classCode,
}) => {
  const res = await api.get(`/trains/${trainId}/seats/available`, {
    params: {
      journeyDate,
      fromStationId,
      toStationId,
      classCode,
    },
  });

  return res.data.data; // returns array of seats
};

export const fetchFare = async (trainId, params) => {
  const res = await api.get(`/trains/${trainId}/fare`, { params });
  return res.data.data;
};

