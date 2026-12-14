import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname.endsWith("onrender.com") ||
  window.location.hostname.endsWith("vercel.app")
    ? "https://pdews-ai.onrender.com/api/v1"
    : "http://localhost:8000/api/v1");

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("pdews_token");
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("pdews_token");
      localStorage.removeItem("pdews_user");
    }
    return Promise.reject(error);
  }
);

export default api;
