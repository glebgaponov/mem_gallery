import axios from "axios";

const apiClient = axios.create({
  baseURL: "http://localhost:3000/api",
  headers: { "Content-Type": "application/json" },
});

export const api = {
  // CREATE
  createMeme: async (meme) => {
    const response = await apiClient.post("/memes", meme);
    return response.data;
  },
  // READ ALL
  getMemes: async () => {
    const response = await apiClient.get("/memes");
    return response.data;
  },
  // READ ONE (если понадобится)
  getMemeById: async (id) => {
    const response = await apiClient.get(`/memes/${id}`);
    return response.data;
  },
  // UPDATE (PATCH)
  updateMeme: async (id, meme) => {
    const response = await apiClient.patch(`/memes/${id}`, meme);
    return response.data;
  },
  // DELETE
  deleteMeme: async (id) => {
    await apiClient.delete(`/memes/${id}`);
  },
};