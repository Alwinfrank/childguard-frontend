import api from "./api";

export type AuditLogItem = {
  id: number;
  action: string;
  actorEmail: string;
  details: string;
  createdAt: string;
};

export async function fetchAdminAuditLogs() {
  const response = await api.get<AuditLogItem[]>("/api/admin/audit");
  return response.data;
}

export async function downloadAdminAuditCsv() {
  const response = await api.get("/api/admin/audit/csv", {
    responseType: "blob",
  });
  return response.data as Blob;
}
