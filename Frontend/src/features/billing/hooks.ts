// src/features/billing/hooks.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { billingApi, type Plan } from "./api";

export function usePlans() {
  return useQuery<Plan[]>({
    queryKey: ["billing", "plans"],
    queryFn: () => billingApi.getPlans().then((res) => res.data.data.plans),
    staleTime: 5 * 60 * 1000,
  });
}

export function useCheckout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planTier: string) =>
      billingApi.checkout(planTier).then((res) => res.data.data.url),

    onSuccess: (url) => {
      queryClient.invalidateQueries({ queryKey: ["billing"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      window.location.href = url;
    },
  });
}