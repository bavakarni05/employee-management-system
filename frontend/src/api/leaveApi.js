import axiosInstance from "./axiosInstance";

export async function applyLeave(payload) {
  const response = await axiosInstance.post("/api/leave/apply", payload);
  return response.data;
}

export async function getMyLeaves() {
  const response = await axiosInstance.get("/api/leave/my-requests");
  return response.data;
}

export async function cancelLeave(id) {
  const response = await axiosInstance.put(`/api/leave/cancel/${id}`);
  return response.data;
}

export async function getAllLeaves() {
  const response = await axiosInstance.get("/api/leave/all");
  return response.data;
}

export async function getPendingLeaves() {
  const response = await axiosInstance.get("/api/leave/pending");
  return response.data;
}

export async function approveLeave(id, remark) {
  const response = await axiosInstance.put(`/api/leave/approve/${id}`, null, {
    params: remark ? { remark } : {},
  });
  return response.data;
}

export async function rejectLeave(id, remark) {
  const response = await axiosInstance.put(`/api/leave/reject/${id}`, null, {
    params: { remark },
  });
  return response.data;
}
