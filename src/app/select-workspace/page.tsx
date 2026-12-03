import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { AuthError, listActiveMemberships } from "@/lib/auth/tenant";
import { WorkspaceSelector } from "@/components/auth/workspace-selector";

export default async function SelectWorkspacePage() {
  if (!isSupabaseConfigured()) {
    redirect("/dashboard");
  }

  let workspaces: Awaited<ReturnType<typeof listActiveMemberships>> = [];
  try {
    workspaces = await listActiveMemberships();
  } catch (error) {
    if (error instanceof AuthError && error.statusCode === 401) {
      redirect("/login");
    }
    redirect("/login?error=tenant_access_denied");
  }

  if (workspaces.length === 0) {
    redirect("/login?error=no_active_workspace");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <WorkspaceSelector workspaces={workspaces} />
    </div>
  );
}
