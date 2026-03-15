import api from "./api";

export async function fetchDashboardStats() {
  const res = await api.get("/api/dashboard/stats");
  return res.data as {
    totalMissing: number;
    foundChildren: number;
    matchedCases: number;
    pendingVerification: number;
  };
}
