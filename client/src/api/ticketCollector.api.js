import api from "./index";

/* ================= DASHBOARD ================= */

export const fetchAssignedTrains = () => {
  return api.get("/ticket-collectors/assignments");
};

/* ================= SEARCH ================= */

export const searchTcTrains = (query) => {
  return api.get("/ticket-collectors/search", {
    params: { q: query }
  });
};

/* ================= COACHES ================= */

export const getTcCoaches = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/coaches", {
    params: { trainQuery, journeyDate }
  });
};

export const getCoachSeats = (coachId, journeyDate) => {
  return api.get(`/ticket-collectors/coaches/${coachId}/seats`, {
    params: { journeyDate }
  });
};

/* ================= SEATS ================= */

export const fetchTrainSeatsForTC = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/train-seats", {
    params: { trainQuery, journeyDate }
  });
};

export const fetchSeatsForVerification = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/seats", {
    params: { trainQuery, journeyDate }
  });
};

export const markSeatVacant = (data) => {
  return api.post("/ticket-collectors/vacant-seat", data);
};

/* ================= ACTIONS ================= */

export const verifyTcPassenger = (seatId, journeyDate) => {
  return api.post("/ticket-collectors/verify-passenger", {
    seatId,
    journeyDate
  });
};

export const markTcAbsent = (seatId, journeyDate) => {
  return api.post("/ticket-collectors/mark-absent", {
    seatId,
    journeyDate
  });
};

export const allocateTcSeat = (payload) => {
  return api.post("/ticket-collectors/allocate-seat", payload);
};

export const getTcChart = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/chart", {
    params: { trainQuery, journeyDate }
  });
};

export const fetchTcPNRStatus = (pnr) =>
  api.get(`/ticket-collectors/pnr/${pnr}`);