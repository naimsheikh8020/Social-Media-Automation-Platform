// src/components/AuthGate.tsx
import { useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { ZapIcon } from "lucide-react";
import { useAuthStore } from "../stores/authStore";

function AuthLoading() {
  // Hydration from localStorage is usually instant. Wait a moment before
  // showing anything so fast loads don't flash a loading screen.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 150);
    return () => clearTimeout(t);
  }, []);

  if (!visible) return <div className="min-h-screen" />;

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-white"
    >
      <div className="relative">
        <span className="absolute inset-0 animate-ping rounded-full bg-red-200 opacity-60" />
        <div className="relative flex size-14 items-center justify-center rounded-full bg-red-500 text-white">
          <ZapIcon className="size-7" />
        </div>
      </div>

      <div className="text-center">
        <p className="text-base font-medium text-slate-800">Scheduler</p>
        <p className="mt-0.5 text-sm text-slate-400">
          Loading your workspace...
        </p>
      </div>
    </div>
  );
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const hasHydrated = useAuthStore((s) => s._hasHydrated);

  // Wait for Zustand to load from localStorage before deciding
  if (!hasHydrated) {
    return <AuthLoading />;
  }

  // Not logged in → redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}