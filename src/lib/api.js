import axios from "axios";
import { getCsrfToken, SESSION_ENDED } from "./auth";
import { apiBase } from "../config/backend";

/* https://abhishek-surana-backend-rg6l.onrender.com/api (see src/config/backend.js). */
export const API_URL = apiBase(import.meta.env.VITE_API_URL_OVERRIDE);

const api = axios.create({
  baseURL: API_URL, // A sleeping free-tier server needs about a minute to wake up.
  timeout: 75000,
  // Sends the HttpOnly admin session cookie.
  withCredentials: true,
});

const SAFE_METHODS = ["get", "head", "options"];

api.interceptors.request.use((config) => {
  const token = getCsrfToken();
  if (token && !SAFE_METHODS.includes((config.method || "get").toLowerCase())) {
    config.headers["X-CSRF-Token"] = token;
  }
  return config;
});

/* Requests whose 401 is an answer, not a sign that the session ended. */
const AUTH_ENDPOINTS = ["/admin/login", "/admin/me", "/admin/logout"];

/* Every error becomes an Error with a readable message and field errors. */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    if (status === 401 && url.startsWith("/admin/") && !AUTH_ENDPOINTS.includes(url)) {
      window.dispatchEvent(new Event(SESSION_ENDED));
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

/* A paginated list: the items and { page, limit, total, totalPages }. */
export const unwrapList = (response) => ({
  items: response.data?.data ?? [],
  meta: response.data?.meta ?? { page: 1, limit: 0, total: 0, totalPages: 1 },
});

export default api;
