import api from "./index";

export const fetchTrainSeatsForTC = (trainId, journeyDate) => {
  return api.get(
    `/ticket-collectors/train-seats?trainId=${trainId}&journeyDate=${journeyDate}`
  );
};

export const fetchSeatsForVerification = (trainId, journeyDate) => {
  return api.get(
    `/ticket-collectors/seats?trainId=${trainId}&journeyDate=${journeyDate}`
  );
};

export const markSeatVacant = (data) => {
  return api.post("/ticket-collectors/vacant-seat", data);
};
