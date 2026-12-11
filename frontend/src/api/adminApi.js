import axiosInstance from "./axiosInstance";

export async function createAdmin(payload) {
  const response = await axiosInstance.post("/api/admin/create", payload);
  return response.data;
}

export async function deleteAdmin(username) {
  const response = await axiosInstance.post("/api/admin/delete", null, {
    params: { username },
  });
  return response.data;
}
