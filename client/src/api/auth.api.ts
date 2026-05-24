import { apiClient } from "./client";
import type { AuthResponse, User } from "@/types/auth";

export interface RegisterPayload {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  specialization?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authApi = {
  register: (data: RegisterPayload) =>
    apiClient.post<AuthResponse>("/auth/register", data),

  login: (data: LoginPayload) =>
    apiClient.post<AuthResponse>("/auth/login", data),

  logout: () => apiClient.post("/auth/logout"),

  me: () =>
    apiClient.get<{ data: { user: User } }>("/auth/me"),

  verifyEmail: (token: string) =>
    apiClient.post("/auth/verify-email", { token }),

  forgotPassword: (email: string) =>
    apiClient.post("/auth/forgot-password", { email }),

  resetPassword: (token: string, password: string) =>
    apiClient.post("/auth/reset-password", { token, password }),
};
