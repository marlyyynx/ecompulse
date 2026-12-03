import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { isSupabaseConfigured } from "@/lib/env";
import { AuthError, resolveTenantContext } from "@/lib/auth/tenant";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (isSupabaseConfigured()) {
    try {
      await resolveTenantContext("tenant:read");
    } catch (error) {
      if (error instanceof AuthError && error.statusCode === 409) {
        redirect("/select-workspace");
      }
      if (error instanceof AuthError && error.statusCode === 401) {
        redirect("/login");
      }
      redirect("/login?error=tenant_access_denied");
    }
  }

  return <DashboardShell>{children}</DashboardShell>;
}
