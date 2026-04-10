import api from "./client";

// Field name must be "document" — matches FastAPI UploadFile param
export const uploadDocument = (file) => {
  const form = new FormData();
  form.append("document", file);
  return api.post("/documents/", form);
};

export const listDocuments = () => api.get("/documents/");

export const deleteDocument = (id) => api.delete(`/documents/${id}`);
