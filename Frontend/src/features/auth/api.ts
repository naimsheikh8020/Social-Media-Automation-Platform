// src/features/auth/api.ts

import apiClient from "../../lib/apiClient";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface AuthResponseData {
  user: { id: string; name: string; email: string };
  accessToken: string;
}


export interface User {
  id: string;
  name: string;
  email: string;
  subscriptionPlan: string;
  subscriptionStatus: string;
  usage: {
    postsThisMonth: number;
    aiGenerationsThisMonth: number;
    connectedAccounts: number;
  };
}

export interface MeResponse {
  success: boolean;
  status: string;
  data: {
    user: User;
  };
}


export const authApi = {
  login: (payload: LoginPayload) =>
    apiClient.post<{ data: AuthResponseData }>("/api/auth/login", payload),

  register: (payload: RegisterPayload) =>
    apiClient.post<{ data: AuthResponseData }>("/api/auth/register", payload),

  logout: () => apiClient.post("/api/auth/logout"),

  getMe: () => apiClient.get<{ data: AuthResponseData["user"] }>("/api/auth/me"),
};

export const getMe = async (): Promise<User> => {
  const response = await apiClient.get<MeResponse>("/api/auth/me");

  return response.data.data.user;
};