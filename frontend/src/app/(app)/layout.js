import AuthGate from "@/components/auth/AuthGate";
import AppShell from "@/components/layout/AppShell";

export default function AppLayout({ children }) {
  return (
    <AuthGate>
      <AppShell>{children}</AppShell>
    </AuthGate>
  );
}
