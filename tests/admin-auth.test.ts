import { afterEach, describe, expect, it, vi } from "vitest";
import {
  computeAdminSessionToken,
  getAdminConfig,
  isAuthorizedAdminRequest,
} from "../lib/admin-auth";

describe("admin auth helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("fails closed in production when ADMIN_USERNAME or ADMIN_PASSWORD are unset", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_USERNAME", "");
    vi.stubEnv("ADMIN_PASSWORD", "");

    const config = getAdminConfig();
    expect(config.configured).toBe(false);
    expect(await isAuthorizedAdminRequest(undefined, null)).toBe(false);
    expect(
      await isAuthorizedAdminRequest(
        undefined,
        `Basic ${btoa("admin:password123")}`
      )
    ).toBe(false);
  });

  it("authorizes valid session cookies and rejects tampered ones", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("ADMIN_USERNAME", "baker");
    vi.stubEnv("ADMIN_PASSWORD", "supersecret");
    vi.stubEnv("ADMIN_SESSION_SECRET", "hmac-secret-key");

    const config = getAdminConfig();
    expect(config.configured).toBe(true);

    const token = await computeAdminSessionToken(config);
    expect(token.length).toBe(64);
    expect(await isAuthorizedAdminRequest(token, null)).toBe(true);
    expect(await isAuthorizedAdminRequest("tampered-token", null)).toBe(false);
  });
});
