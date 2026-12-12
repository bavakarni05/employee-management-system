import axiosInstance from "./axiosInstance";

export async function getAllBenchEmployees() {
  const response = await axiosInstance.get("/api/bench/all");
  return response.data;
}

export async function getBenchByEmployeeId(employeeId) {
  const response = await axiosInstance.get(`/api/bench/employee/${employeeId}`);
  return response.data;
}
