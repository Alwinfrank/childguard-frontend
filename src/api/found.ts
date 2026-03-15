import api from "./api";

export interface FoundChildRequest {
  approxAge: number;
  foundLocation: string;
  photo?: File | null;
}

export const addFoundChild = async (data: FoundChildRequest) => {
  const formData = new FormData();

  formData.append("approxAge", String(data.approxAge));
  formData.append("foundLocation", data.foundLocation);

  if (data.photo) {
    formData.append("photo", data.photo);
  }

  const response = await api.post("/api/found", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};
