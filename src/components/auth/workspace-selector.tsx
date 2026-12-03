"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface WorkspaceOption {
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  role: string;
}

export function WorkspaceSelector({ workspaces }: { workspaces: WorkspaceOption[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSelect(tenantId: string) {
    setLoadingId(tenantId);
    setError(null);
    try {
      const res = await fetch("/api/tenant/select", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tenantId }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.error ?? "Failed to select workspace");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while selecting workspace");
    } finally {
      setLoadingId(null);
    }
  }

  return (
    <Card className="w-full max-w-lg">
      <CardHeader>
        <CardTitle>Select Workspace</CardTitle>
        <CardDescription>
          You belong to multiple active EcomPulse workspaces. Choose one to continue.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}
        {workspaces.map((ws) => (
          <div
            key={ws.tenantId}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-3">
              <Building2 className="h-5 w-5 text-slate-500" />
              <div>
                <p className="text-sm font-medium text-slate-900">{ws.tenantName}</p>
                <p className="text-xs text-slate-500">
                  {ws.tenantSlug} · <Badge variant="outline">{ws.role}</Badge>
                </p>
              </div>
            </div>
            <Button
              size="sm"
              disabled={loadingId !== null}
              onClick={() => handleSelect(ws.tenantId)}
            >
              <CheckCircle2 className="h-4 w-4" />
              {loadingId === ws.tenantId ? "Opening..." : "Open"}
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
