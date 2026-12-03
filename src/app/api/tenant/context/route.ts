import { NextResponse } from "next/server";
import { AuthError, resolveTenantContext } from "@/lib/auth/tenant";
import { isSupabaseConfigured } from "@/lib/env";
import { logger } from "@/lib/logger";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured in this environment." },
      { status: 503 }
    );
  }

  try {
    const context = await resolveTenantContext("tenant:read");
    return NextResponse.json({ data: context });
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    logger.error("Unexpected error in /api/tenant/context", {
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
