export type Role =
  | "ADMIN"
  | "FINANCE_MANAGER"
  | "ACCOUNTANT";

export type AssetStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "DISPOSED";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  defaultUsefulLife: number;
}

export interface Asset {
  id: string;
  assetCode: string;
  name: string;
  categoryId: string;
  category?: Category;
  purchaseDate: string;
  purchaseCost: number | string;
  capitalizationDate: string;
  residualValue: number | string;
  usefulLife: number;
  depreciationMethod: string;
  status: AssetStatus;
  createdAt: string;
}

export interface Depreciation {
  annualDepreciation: number;
  monthlyDepreciation: number;
  accumulatedDepreciation: number;
  netBookValue: number;
}

export interface DashboardData {
  totalAssets: number;
  totalPurchaseValue: number;
  totalAccumulatedDepreciation: number;
  totalNetBookValue: number;
  pendingApprovals: number;

  categorySummary: {
    name: string;
    purchaseValue: number;
    netBookValue: number;
  }[];

  recentAssets: Asset[];
}