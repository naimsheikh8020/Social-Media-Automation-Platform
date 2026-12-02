// src/features/billing/api.ts

import apiClient from "../../lib/apiClient";

export interface Plan {
  id: string;
  name: string;
  price: number; // in cents
  limits: {
    postsPerMonth: number;
    aiGenerationsPerMonth: number;
    connectedAccounts: number;
  };
}

export const billingApi = {
  getPlans: () =>
    apiClient.get<{ data: { plans: Plan[] } }>("/api/payments/plans"),
  checkout: (planTier: string) =>
    apiClient.post<{ data: { url: string } }>("/api/payments/checkout", {
      planTier,
    }),
};
