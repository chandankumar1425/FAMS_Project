import api from "./axios";
import type { Asset } from "../types";

export interface AssetInput {
  assetCode: string;
  name: string;
  categoryId: string;
  purchaseDate: string;
  purchaseCost: number;
  capitalizationDate: string;
  residualValue: number;
  usefulLife: number;
  depreciationMethod: string;
}

export const assetApi = {
  getAll: async (): Promise<Asset[]> => {
    const response = await api.get("/assets");
    return response.data.data;
  },

  getById: async (id: string) => {
    const response = await api.get(`/assets/${id}`);
    return response.data.data;
  },

  create: async (data: AssetInput) => {
    const response = await api.post("/assets", data);
    return response.data;
  },

  update: async (id: string, data: AssetInput) => {
    const response = await api.put(`/assets/${id}`, data);
    return response.data;
  },

  approve: async (id: string, remarks: string) => {
    const response = await api.patch(
      `/assets/${id}/approve`,
      { remarks }
    );

    return response.data;
  },

  reject: async (id: string, remarks: string) => {
    const response = await api.patch(
      `/assets/${id}/reject`,
      { remarks }
    );

    return response.data;
  },

  getDepreciation: async (id: string) => {
    const response = await api.get(
      `/assets/${id}/depreciation`
    );

    return response.data.data;
  },

  dispose: async (
    id: string,
    data: {
      disposalDate: string;
      saleValue: number;
      remarks: string;
    }
  ) => {
    const response = await api.post(
      `/assets/${id}/dispose`,
      data
    );

    return response.data;
  },
};