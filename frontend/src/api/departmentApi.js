import axiosInstance from "./axiosInstance";

export async function getAllDepartments() {
  const response = await axiosInstance.get("/api/department/get");
  return response.data;
}

export async function getDepartmentById(id) {
  const response = await axiosInstance.get(`/api/department/get/${id}`);
  return response.data;
}

export async function addDepartment(payload) {
  const response = await axiosInstance.post("/api/department/add", payload);
  return response.data;
}

export async function updateDepartment(id, payload) {
  const response = await axiosInstance.put(`/api/department/update/${id}`, payload);
  return response.data;
}

export async function deleteDepartment(id) {
  const response = await axiosInstance.delete(`/api/department/delete/${id}`);
  return response.data;
}
