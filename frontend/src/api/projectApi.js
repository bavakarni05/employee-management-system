import axiosInstance from "./axiosInstance";

export async function getAllProjects() {
  const response = await axiosInstance.get("/api/projects/getting");
  return response.data;
}

export async function getProjectById(id) {
  const response = await axiosInstance.get(`/api/projects/get/${id}`);
  return response.data;
}

export async function createProject(payload) {
  const response = await axiosInstance.post("/api/projects/add", payload);
  return response.data;
}

export async function updateProject(id, payload) {
  const response = await axiosInstance.put(`/api/projects/update/${id}`, payload);
  return response.data;
}

export async function deleteProject(id) {
  const response = await axiosInstance.delete(`/api/projects/delete/${id}`);
  return response.data;
}

export async function getEmployeesByProjectId(id) {
  const response = await axiosInstance.get(`/api/projects/getEmployee/${id}`);
  return response.data;
}
