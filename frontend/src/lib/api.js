import axios from "axios";

// NEXT_PUBLIC_API_BASE is set in next.config.mjs:
// - local: http://localhost:5000/api
// - Vercel with BACKEND_URL: /api-proxy (same-origin rewrite to the backend)
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 20000,
  headers: { Accept: "application/json" },
});

// If a protected request comes back 401 mid-session, send the user back to login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthEndpoint = url.includes("/auth/login") || url.includes("/auth/me");
    if (status === 401 && !isAuthEndpoint && typeof window !== "undefined") {
      // AuthProvider listens for this event, clears the session and sends the user to /login.
      window.dispatchEvent(new Event("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error) {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") return "The request timed out. Please try again.";
    if (!error.response) {
      return "Cannot reach the server. Check that the backend is running and the API URL is correct.";
    }
    return error.response.data?.message || `Request failed (${error.response.status})`;
  }
  return error?.message || "Something went wrong";
}

export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, item) => {
    if (item?.field && !acc[item.field]) acc[item.field] = item.message;
    return acc;
  }, {});
}

export default api;
