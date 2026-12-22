"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Stethoscope } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

// Client-side auth guard. The proxy already redirects when the cookie is missing;
// this gate also checks the session with the backend and blocks content until it is valid.
export default function AuthGate({ children }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !user) router.replace("/login");
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50">
        <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-teal-600 text-white shadow-lg shadow-teal-600/25">
          <Stethoscope className="h-6 w-6" />
        </div>
        <p className="text-sm text-slate-500">Checking your session…</p>
      </div>
    );
  }

  return children;
}
