// src/lib/getErrorMessage.ts
import { AxiosError } from "axios";

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as any;
    const msg = data?.message ?? data?.error?.message ?? data?.error ?? data?.msg;
    if (typeof msg === "string" && msg.trim()) return msg;
    if (Array.isArray(msg) && msg.length) return msg.join(", ");
    if (!error.response) return "Network error. Please check your connection.";
    if (error.response.status === 401) return "Invalid email or password.";
    if (error.response.status === 403) return "You don't have access to this feature.";
    if (error.response.status >= 500) return "Server error. Try again later.";
  }
  return "Something went wrong. Please try again.";
}

export function isSubscriptionError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    const data = error.response?.data as any;
    return data?.code === "SUBSCRIPTION_REQUIRED";
  }
  return false;
}