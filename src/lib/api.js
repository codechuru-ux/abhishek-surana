import axios from "axios";
import { getToken, clearToken } from "./auth";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL, // A sleeping free-tier server needs about a minute to wake up.
  timeout: 75000,
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/* Every error becomes an Error with a readable message and field errors. */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401 && getToken() && window.location.pathname.startsWith("/admin")) {
      clearToken();
      window.location.assign("/admin/login");
    }
    const body = error.response?.data;
    const wrapped = new Error(
      body?.message ||
        (error.code === "ECONNABORTED"
          ? "The server took too long to respond."
          : "Could not reach the server.")
    );
    wrapped.status = status;
    wrapped.fields = Array.isArray(body?.errors) ? body.errors : [];
    return Promise.reject(wrapped);
  }
);

export const unwrap = (response) => response.data?.data;

export default api;
