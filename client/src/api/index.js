import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_SERVER_API,
  headers: {
    "Content-Type": "application/json",
  },
});

/* ================================
   ATTACH TOKEN (USER OR TC)
================================ */
api.interceptors.request.use((config) => {
  const userToken = localStorage.getItem("token");
  const tcToken = localStorage.getItem("tcToken");

  if (tcToken) {
    config.headers.Authorization = `Bearer ${tcToken}`;
  } else if (userToken) {
    config.headers.Authorization = `Bearer ${userToken}`;
  }

  return config;
});

/* ================================
   HANDLE AUTH ERRORS
================================ */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      // DO NOT clear everything
      const isTc = window.location.pathname.startsWith("/tc");

      if (isTc) {
        localStorage.removeItem("tcToken");
        window.location.href = "/tc/login";
      } else {
        localStorage.removeItem("token");
        window.location.href = "/auth";
      }
    }

    return Promise.reject(error);
  }
);

export default api;
