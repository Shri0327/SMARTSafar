import api from "./index";

export const loginTC = (credentials) => {
  return api.post("/ticket-collectors/login", credentials);
};

export const fetchTrainSeatsForTC = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/train-seats", {
    params: { trainQuery, journeyDate },
  });
};

export const fetchSeatsForVerification = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/seats", {
    params: { trainQuery, journeyDate },
  });
};

export const markSeatVacant = (data) => {
  return api.post("/ticket-collectors/vacant-seat", data);
};

export const getCoaches = (trainQuery, journeyDate) => {
  return api.get("/ticket-collectors/coaches", {
    params: { trainQuery, journeyDate },
  });
};

export const getCoachSeats = (coachId, journeyDate) => {
  return api.get(`/ticket-collectors/coaches/${coachId}/seats`, {
    params: { journeyDate },
  });
};

export const verifyPassenger = (data) => {
  return api.post("/ticket-collectors/verify-passenger", data);
};

export const fetchAssignedTrains = () => {
  return api.get("/ticket-collectors/assignments");
};
