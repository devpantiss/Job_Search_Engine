import api from "./api";

export const getAdminStats = async () => {
  const response = await api.get("/admin/stats");
  return response.data;
};

export const getVerificationQueueList = async () => {
  const response = await api.get("/admin/verifications");
  return response.data;
};

export const verifyWorkerProfile = async (id: string, status: "verified" | "rejected") => {
  const response = await api.patch(`/admin/verify/employee/${id}`, { status });
  return response.data;
};

export const verifyEmployerProfile = async (id: string, status: "approved" | "rejected") => {
  const response = await api.patch(`/admin/verify/employer/${id}`, { status });
  return response.data;
};

export const toggleUserSuspension = async (userId: string, isSuspended: boolean) => {
  const response = await api.patch(`/admin/users/${userId}/status`, { isSuspended });
  return response.data;
};

export const getAdminEmployersList = async () => {
  const response = await api.get("/admin/employers");
  return response.data;
};

export const getAdminWorkersList = async () => {
  const response = await api.get("/admin/users");
  return response.data;
};

export const getAdminJobsList = async () => {
  const response = await api.get("/admin/jobs");
  return response.data;
};

export const getAuditLog = async (page: number = 1, limit: number = 20) => {
  const response = await api.get("/admin/audit-log", { params: { page, limit } });
  return response.data;
};

