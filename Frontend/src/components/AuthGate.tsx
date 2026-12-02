// src/components/AuthGate.tsx
import { Navigate } from "react-router-dom";
import { useAuthStore } from "../stores/authStore";

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);

  // Wait for Zustand to load from localStorage before deciding
  if (!hasHydrated) {
    return <div>Loading...</div>;
  }

  // Not logged in → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}