export type Role =
  | "ADMIN"
  | "FINANCE_MANAGER"
  | "ACCOUNTANT";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}