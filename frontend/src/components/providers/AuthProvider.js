"use client";

import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === "/login";

  // The JWT lives in an httpOnly cookie, so the client asks the backend who is logged in.
  const { data: user = null, isLoading } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const { data } = await api.get("/auth/me");
      return data.data;
    },
    enabled: !isLoginPage,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  // Any protected API call that returns 401 ends the session on the client too.
  useEffect(() => {
    const onUnauthorized = () => {
      queryClient.setQueryData(["auth", "me"], null);
      router.replace("/login");
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [queryClient, router]);

  const login = useCallback(
    async (credentials) => {
      const { data } = await api.post("/auth/login", credentials);
      queryClient.setQueryData(["auth", "me"], data.data);
      return data.data;
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // The cookie may already be gone. Clear the client state anyway.
    }
    queryClient.clear();
    router.replace("/login");
  }, [queryClient, router]);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      logout,
    }),
    [user, isLoading, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
