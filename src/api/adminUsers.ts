import api from "./api";

export type AdminUser = {
  id: number;
  email: string;
  role: "USER" | "POLICE" | "ADMIN";
  active: boolean;
};

export type CreateAdminUserPayload = {
  email: string;
  password: string;
  role: "USER" | "POLICE" | "ADMIN";
};

export type UpdateAdminUserPayload = {
  password?: string;
  role?: "USER" | "POLICE" | "ADMIN";
  active?: boolean;
};

export async function fetchAdminUsers() {
  const response = await api.get<AdminUser[]>("/api/admin/users");
  return response.data;
}

export async function createAdminUser(payload: CreateAdminUserPayload) {
  const response = await api.post<AdminUser>("/api/admin/users", payload);
  return response.data;
}

export async function updateAdminUser(userId: number, payload: UpdateAdminUserPayload) {
  const response = await api.put<AdminUser>(`/api/admin/users/${userId}`, payload);
  return response.data;
}

export async function deleteAdminUser(userId: number) {
  await api.delete(`/api/admin/users/${userId}`);
}
