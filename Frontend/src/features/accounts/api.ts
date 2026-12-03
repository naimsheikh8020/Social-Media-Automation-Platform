import apiClient from "../../lib/apiClient";

export interface ConnectedAccount {
  _id: string;
  platform: string;
  handle?: string;
  username?: string;
  displayName?: string;
  avatar?: string;
  status?: "connected" | "error" | "pending";
  connectedAt?: string;
}

export const accountsApi = {
  list: () =>
    apiClient.get<{ data: { accounts: ConnectedAccount[] } }>("/api/accounts"),

  connect: (platform: string) =>
    apiClient.post<{ url: string }>("/api/accounts", { platform }),

  disconnect: (accountId: string) =>
    apiClient.delete(`/api/accounts/${accountId}`),

  // ❌ sync: () => apiClient.post("/api/oauth/sync/accounts"),  — removed
};