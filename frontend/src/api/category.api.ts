import api from "./axios";
import type { Category } from "../types";

export type CategoryInput = Omit<Category, "id">;

export const categoryApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await api.get("/categories");

    return response.data.data;
  },

  create: async (data: CategoryInput) => {
    const response = await api.post("/categories", data);

    return response.data;
  },

  update: async (
    id: string,
    data: CategoryInput
  ) => {
    const response = await api.put(
      `/categories/${id}`,
      data
    );

    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/categories/${id}`);

    return response.data;
  },
};