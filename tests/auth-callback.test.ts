import { describe, it, expect } from "vitest";
import { sanitizeRedirectPath } from "@/app/auth/callback/route";

describe("Auth callback redirect sanitization", () => {
  it("allows valid relative paths", () => {
    expect(sanitizeRedirectPath("/dashboard")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/dashboard/orders")).toBe("/dashboard/orders");
  });

  it("blocks protocol-relative and external redirects", () => {
    expect(sanitizeRedirectPath("//evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath("https://evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath("/\\evil.com")).toBe("/dashboard");
    expect(sanitizeRedirectPath(null)).toBe("/dashboard");
  });
});
