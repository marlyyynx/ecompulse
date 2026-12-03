import { describe, it, expect } from "vitest";
import { redactSensitiveData } from "@/lib/logger";

describe("Secure logger redaction", () => {
  it("redacts sensitive keys recursively in nested objects and arrays", () => {
    const input = {
      tenantId: "123",
      token: "secret-token",
      authorization: "Bearer abc.def.ghi",
      items: [
        { api_key: "key-1", safe: "ok" },
        { refresh_token: "rt-1", nested: { clientSecret: "cs-1" } },
      ],
      nested: {
        password: "my-password",
        encrypted_credentials: "ciphertext",
        safeField: "ok",
      },
      supabase_service_role_key: "srv-key",
    };

    const redacted = redactSensitiveData(input) as Record<string, unknown>;
    expect(redacted.tenantId).toBe("123");
    expect(redacted.token).toBe("[REDACTED]");
    expect(redacted.authorization).toBe("[REDACTED]");
    expect(redacted.supabase_service_role_key).toBe("[REDACTED]");

    const items = redacted.items as Array<Record<string, unknown>>;
    expect(items[0].api_key).toBe("[REDACTED]");
    expect(items[0].safe).toBe("ok");
    expect(items[1].refresh_token).toBe("[REDACTED]");
    expect((items[1].nested as Record<string, unknown>).clientSecret).toBe("[REDACTED]");

    const nested = redacted.nested as Record<string, unknown>;
    expect(nested.password).toBe("[REDACTED]");
    expect(nested.encrypted_credentials).toBe("[REDACTED]");
    expect(nested.safeField).toBe("ok");
  });

  it("redacts sensitive keys inside error context objects", () => {
    const errorContext = {
      route: "/api/tenant/context",
      error: "Auth failed",
      headers: {
        cookie: "sb-access-token=xyz",
        "x-api-token": "tok-123",
      },
    };

    const redacted = redactSensitiveData(errorContext) as Record<string, unknown>;
    const headers = redacted.headers as Record<string, unknown>;
    expect(headers.cookie).toBe("[REDACTED]");
    expect(headers["x-api-token"]).toBe("[REDACTED]");
    expect(redacted.route).toBe("/api/tenant/context");
  });
});
