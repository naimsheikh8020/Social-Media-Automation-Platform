// src/features/auth/hooks.ts
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { authApi, type LoginPayload, type RegisterPayload } from "./api";
import { useAuthStore } from "../../stores/authStore";
import { useQuery } from "@tanstack/react-query";
import { getMe } from "./api";
// ---------- LOGIN ----------
export function useLogin() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (payload: LoginPayload) =>
      authApi.login(payload).then((res) => res.data.data),

    onSuccess: (data) => {
      // 1. Store user + access token in Zustand
      setAuth(data.user, data.accessToken);
      // 2. Navigate to dashboard
      navigate("/dashboard");
    },

    onError: (error) => {
      // Optionally show a toast here
      console.error("Login failed:", error);
    },
  });
}

// ---------- REGISTER ----------
export function useRegister() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (payload: RegisterPayload) =>
      authApi.register(payload).then((res) => res.data.data),

    onSuccess: (data) => {
      setAuth(data.user, data.accessToken);
      navigate("/dashboard");
    },
  });
}

// src/features/auth/hooks.ts (excerpt)
export function useLogout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const logout = useAuthStore((s) => s.logout);

  return useMutation({
    mutationFn: () => authApi.logout(),

    // onSettled = finally — runs whether the API succeeds or fails
    onSettled: () => {
      logout();              // clear user + accessToken from Zustand
      queryClient.clear();   // wipe all cached server data
      navigate("/", { replace: true });
    },
  });
}




export const useMe = () => {
  return useQuery({
    queryKey: ["me"],
    queryFn: getMe,
  });
};
