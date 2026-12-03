import { describe, it, expect } from "vitest";
import { redactSensitiveData } from "@/lib/logger";

describe("Secure logger redaction", () => {
  it("redacts sensitive keys recursively", () => {
    const input = {
      tenantId: "123",
      token: "secret-token",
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
    expect(redacted.supabase_service_role_key).toBe("[REDACTED]");
    const nested = redacted.nested as Record<string, unknown>;
    expect(nested.password).toBe("[REDACTED]");
    expect(nested.encrypted_credentials).toBe("[REDACTED]");
    expect(nested.safeField).toBe("ok");
  });
});
