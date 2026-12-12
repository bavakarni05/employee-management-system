import axiosInstance, { refreshAccessToken } from "./axiosInstance";

export async function login(credentials) {
  const response = await axiosInstance.post("/api/auth/login", credentials);
  return response.data;
}

export async function refresh() {
  return refreshAccessToken();
}

export async function logout() {
  const response = await axiosInstance.post("/api/auth/logout");
  return response.data;
}
