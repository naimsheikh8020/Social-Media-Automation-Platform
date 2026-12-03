// src/components/SessionBootstrap.tsx
import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../stores/authStore";
import apiClient from "../lib/apiClient";

export function SessionBootstrap({ children }: { children: React.ReactNode }) {
  const hasHydrated = useAuthStore((s) => s._hasHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const setAccessToken = useAuthStore((s) => s.setAccessToken);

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

  if (!hasHydrated || (isAuthenticated && isLoading)) {
    return <Splash />;
  }

  return <>{children}</>;
}

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50">
      <div className="flex flex-col items-center gap-4">
        {/* Replace with your logo */}
        <div className="flex size-12 items-center justify-center rounded-2xl bg-red-600 text-white">
          <span className="text-lg font-bold">AI</span>
        </div>
        <div className="h-1 w-32 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full w-1/2 animate-[shimmer_1.2s_ease-in-out_infinite] rounded-full bg-red-500" />
        </div>
        <p className="text-xs text-slate-400">Restoring your session…</p>
      </div>
    </div>
  );
}