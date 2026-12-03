import { NextResponse } from "next/server";
import { z } from "zod";
import { AuthError, resolveTenantContext, TENANT_COOKIE_NAME } from "@/lib/auth/tenant";
import { isSupabaseConfigured } from "@/lib/env";

const selectTenantSchema = z.object({
  tenantId: z.string().uuid("tenantId must be a valid UUID"),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured in this environment." },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = selectTenantSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid request", details: parsed.error.issues },
      { status: 400 }
    );
  }

  try {
    const context = await resolveTenantContext("tenant:read", parsed.data.tenantId);
    const response = NextResponse.json({ data: context });
    response.cookies.set(TENANT_COOKIE_NAME, context.tenantId, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
    return response;
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: error.message }, { status: error.statusCode });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
