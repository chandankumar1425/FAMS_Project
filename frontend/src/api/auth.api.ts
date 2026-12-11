import api from "./axios";
import type { User } from "../types";

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post("/auth/login", {
      email,
      password,
    });

    return response.data;
  },

  me: async (): Promise<User> => {
    const response = await api.get("/auth/me");
    return response.data.data;
  },

  logout: async () => {
    await api.post("/auth/logout");
  },
};