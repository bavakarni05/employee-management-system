import axiosInstance from "./axiosInstance";

export async function getAllEmployees() {
  const response = await axiosInstance.get("/api/employee/getting");
  return response.data;
}

export async function getEmployeeById(id) {
  const response = await axiosInstance.get(`/api/employee/get/${id}`);
  return response.data;
}

export async function getEmployeesByPage(page = 0, size = 10) {
  const response = await axiosInstance.get("/api/employee/page", {
    params: { page, size },
  });
  return response.data;
}

export async function getEmployeesByDepartment(deptName) {
  const response = await axiosInstance.get(
    `/api/employee/get/department/${encodeURIComponent(deptName)}`
  );
  return response.data;
}

export async function addEmployee(payload) {
  const response = await axiosInstance.post("/api/employee/add", payload);
  return response.data;
}

export async function updateEmployee(id, payload, departmentId) {
  const response = await axiosInstance.put(`/api/employee/update/${id}`, payload, {
    params: { departmentId },
  });
  return response.data;
}

export async function deleteEmployee(id) {
  const response = await axiosInstance.delete(`/api/employee/delete/${id}`);
  return response.data;
}

export async function updateEmployeeAllocation(employeeId, payload) {
  const response = await axiosInstance.put(
    `/api/employee/allocation/${employeeId}`,
    payload
  );
  return response.data;
}

export async function getMyProfile() {
  const response = await axiosInstance.get("/api/employee/my-profile");
  return response.data;
}

export async function changePassword(payload) {
  const response = await axiosInstance.post("/api/employee/change-password", payload);
  return response.data;
}
