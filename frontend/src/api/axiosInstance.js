import axios from "axios";
import {
  clearStoredToken,
  getStoredToken,
  isTokenExpired,
  setStoredToken,
} from "../utils/auth";
import { extractApiErrorMessage } from "../utils/error";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let onSessionExpiredCallback = null;
let refreshPromise = null;

export function setOnSessionExpired(callback) {
  onSessionExpiredCallback = callback;
}

export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = refreshClient
      .post("/api/auth/refresh")
      .then((res) => {
        const newToken = res.data?.token;
        if (!newToken) {
          throw new Error("Refresh response missing access token");
        }
        setStoredToken(newToken);
        return newToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

function isAuthPublicEndpoint(url = "") {
  return url.includes("/api/auth/login") || url.includes("/api/auth/refresh");
}

axiosInstance.interceptors.request.use(
  async (config) => {
    const url = config.url || "";
    if (isAuthPublicEndpoint(url)) {
      return config;
    }

    let token = getStoredToken();
    if (token && isTokenExpired(token, 5)) {
      try {
        token = await refreshAccessToken();
      } catch {
        // Let the response interceptor or caller handle expired session cleanly
      }
    }

    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    const url = originalRequest.url || "";
    const status = error.response?.status;
    const responseData = error.response?.data;

    // Backend globalExceptionalHandler maps RuntimeException to HTTP 401 with a string message.
    // Only treat 401/403 as an expired JWT when the token is actually expired/missing or body is empty.
    const currentToken = getStoredToken();
    const tokenExpired = !currentToken || isTokenExpired(currentToken, 0);
    const isPlainTextBusinessError =
      status === 401 &&
      typeof responseData === "string" &&
      responseData.trim().length > 0 &&
      !tokenExpired;

    const shouldAttemptRefresh =
      !isAuthPublicEndpoint(url) &&
      !originalRequest._retry &&
      !isPlainTextBusinessError &&
      ((status === 401 && (tokenExpired || !responseData)) ||
        (status === 403 && tokenExpired));

    if (shouldAttemptRefresh) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessToken();
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return axiosInstance(originalRequest);
      } catch (refreshError) {
        clearStoredToken();
        if (onSessionExpiredCallback) {
          onSessionExpiredCallback("Your session has expired. Please sign in again.");
        }
        refreshError.userMessage = extractApiErrorMessage(
          refreshError,
          "Session expired. Please sign in again."
        );
        return Promise.reject(refreshError);
      }
    }

    error.userMessage = extractApiErrorMessage(error);
    return Promise.reject(error);
  }
);

export default axiosInstance;
