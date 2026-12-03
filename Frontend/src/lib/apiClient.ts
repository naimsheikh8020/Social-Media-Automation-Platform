// // src/lib/apiClient.ts (updated response interceptor)
// import axios, { AxiosError, type InternalAxiosRequestConfig, type AxiosResponse } from "axios";
// import { useAuthStore } from "../stores/authStore";

// const apiClient = axios.create({
//   baseURL: import.meta.env.VITE_API_URL || "",
//   withCredentials: true,
//   timeout: 15_000,
// });

// apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
//   const { accessToken } = useAuthStore.getState();
//   if (accessToken && config.headers) {
//     config.headers.Authorization = `Bearer ${accessToken}`;
//   }
//   return config;
// });

// interface RetryConfig extends InternalAxiosRequestConfig {
//   _retry?: boolean;
// }

// // 🚨 Auth endpoints must NEVER trigger a refresh attempt
// const AUTH_PATHS = ["/api/auth/login", "/api/auth/register", "/api/auth/refresh"];

// function isAuthEndpoint(url?: string) {
//   if (!url) return false;
//   return AUTH_PATHS.some((p) => url.includes(p));
// }

// let refreshPromise: Promise<string> | null = null;

// async function refreshAccessToken(): Promise<string> {
//   if (refreshPromise) return refreshPromise;

//   refreshPromise = (async () => {
//     try {
//       const { data } = await axios.post(
//         "/api/auth/refresh",
//         {},
//         { withCredentials: true }
//       );
//       const newToken: string = data.data.accessToken;
//       useAuthStore.getState().setAccessToken(newToken);
//       return newToken;
//     } finally {
//       refreshPromise = null;
//     }
//   })();

//   return refreshPromise;
// }

// apiClient.interceptors.response.use(
//   (response: AxiosResponse) => response,
//   async (error: AxiosError) => {
//     const originalRequest = error.config as RetryConfig | undefined;

//     // ⛔ Don't refresh for auth endpoints — let the error bubble to the caller
//     if (isAuthEndpoint(originalRequest?.url)) {
//       return Promise.reject(error);
//     }

//     if (
//       error.response?.status === 401 &&
//       originalRequest &&
//       !originalRequest._retry
//     ) {
//       originalRequest._retry = true;

//       try {
//         const newToken = await refreshAccessToken();
//         if (originalRequest.headers) {
//           originalRequest.headers.Authorization = `Bearer ${newToken}`;
//         }
//         return apiClient(originalRequest);
//       } catch (refreshError) {
//         useAuthStore.getState().logout();
//         if (typeof window !== "undefined") {
//           window.location.href = "/login";
//         }
//         return Promise.reject(refreshError);
//       }
//     }

//     return Promise.reject(error);
//   }
// );

// export default apiClient;


// src/lib/apiClient.ts
import axios, {
  AxiosError,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from "axios";
import { useAuthStore } from "../stores/authStore";

const BASE_URL = import.meta.env.VITE_API_URL || "";

const apiClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15_000,
});

// A bare client used ONLY for refreshing the token so we never
// recurse through the response interceptor below.
const refreshClient = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  timeout: 15_000,
});

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const { accessToken } = useAuthStore.getState();
  if (accessToken && config.headers) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

// 🚨 Auth endpoints must NEVER trigger a refresh attempt
const AUTH_PATHS = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/refresh",
];

function isAuthEndpoint(url?: string) {
  if (!url) return false;
  return AUTH_PATHS.some((p) => url.includes(p));
}

let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const { data } = await refreshClient.post("/api/auth/refresh", {});
      const newToken: string = data.data.accessToken;
      useAuthStore.getState().setAccessToken(newToken);
      return newToken;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined;

    // ⛔ Don't refresh for auth endpoints — let the error bubble to the caller
    if (isAuthEndpoint(originalRequest?.url)) {
      return Promise.reject(error);
    }

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      try {
        const newToken = await refreshAccessToken();
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return apiClient(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        if (typeof window !== "undefined") {
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;