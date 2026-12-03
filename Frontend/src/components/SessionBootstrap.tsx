// src/components/SessionBootstrap.tsx
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import apiClient from "../lib/apiClient";

export function SessionBootstrap({ children }: { children: React.ReactNode }) {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);
  // const logout = useAuthStore((s) => s.logout);

  const { isLoading } = useQuery({
    queryKey: ["session-bootstrap"],
    enabled: hasHydrated && isAuthenticated,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    retry: false,
    queryFn: async () => {
      const res = await apiClient.post("/api/auth/refresh", {});
      const token = res.data?.data?.accessToken;
      if (token) setAccessToken(token);
      return token;
    },
  });

  // If we weren't authenticated, no need to wait
  if (!hasHydrated) return <div>Loading...</div>;
  if (!isAuthenticated) return <>{children}</>;
  if (isLoading) return <div>Loading...</div>;
  return <>{children}</>;
}