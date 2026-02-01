import api from "./index";

export const checkoutBooking = async (payload) => {
  const res = await api.post("/bookings/checkout", payload);
  return res.data;
};

export const fetchPNRStatus = async (pnr) => {
  const res = await api.get(`/bookings/pnr/${pnr}`);
  return res.data; // { success, data: { ticket, passengers } }
};

export const cancelBookingByPNR = async (pnr) => {
  const res = await api.post(`/bookings/${pnr}/cancel`, {});
  return res.data;
};

export const reportMissedTrain = async (pnr) => {
  const res = await api.post(`/bookings/${pnr}/missed`, {});
  return res.data;
};

export const gettrainnameById = async (trainId) => {
  const res = await api.get(`/bookings/train-name/${trainId}`);
  return res.data; // { success, data: { trainName } }
};
