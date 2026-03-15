import axios from "axios";

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL as string | undefined;

export const apiBaseUrl = (rawApiBaseUrl?.trim() || "http://localhost:8081").replace(/\/+$/, "");

const api = axios.create({
  baseURL: apiBaseUrl,
});

// Attach JWT token automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
