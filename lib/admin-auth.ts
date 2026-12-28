export const ADMIN_SESSION_COOKIE = "sweetspot_admin_session";
const SESSION_PAYLOAD = "sweetspot-admin-authenticated";

export interface AdminConfig {
  configured: boolean;
  user: string;
  pwd: string;
  sessionSecret: string;
}

/**
 * Resolve admin credentials from environment variables.
 * Fails closed in production if ADMIN_USERNAME or ADMIN_PASSWORD are not set.
 */
export function getAdminConfig(): AdminConfig {
  const envUser = process.env.ADMIN_USERNAME?.trim() || "";
  const envPwd = process.env.ADMIN_PASSWORD?.trim() || "";
  const isProd = process.env.NODE_ENV === "production";

  if (isProd && (!envUser || !envPwd)) {
    return {
      configured: false,
      user: "",
      pwd: "",
      sessionSecret: "",
    };
  }

  const user = envUser || "admin";
  const pwd = envPwd || "password123";
  const sessionSecret = process.env.ADMIN_SESSION_SECRET?.trim() || `${user}:${pwd}`;

  return {
    configured: true,
    user,
    pwd,
    sessionSecret,
  };
}

/**
 * Constant-time string comparison to avoid timing side channels.
 */
export function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Derive an HMAC-SHA256 session token bound to the current admin credentials.
 */
export async function computeAdminSessionToken(config: AdminConfig): Promise<string> {
  if (!config.configured) return "";
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(config.sessionSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(`${SESSION_PAYLOAD}:${config.user}`)
  );
  return Array.from(new Uint8Array(signature))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function parseBasicAuthHeader(headerValue: string | null): { user: string; pwd: string } | null {
  if (!headerValue || !headerValue.startsWith("Basic ")) return null;
  const authValue = headerValue.slice(6).trim();
  if (!authValue) return null;

  try {
    const decoded = atob(authValue);
    const colonIndex = decoded.indexOf(":");
    if (colonIndex === -1) return null;
    return {
      user: decoded.slice(0, colonIndex),
      pwd: decoded.slice(colonIndex + 1),
    };
  } catch {
    return null;
  }
}

export async function isAuthorizedAdminRequest(
  sessionCookieValue: string | undefined,
  authorizationHeader: string | null
): Promise<boolean> {
  const config = getAdminConfig();
  if (!config.configured) return false;

  const expectedToken = await computeAdminSessionToken(config);
  if (sessionCookieValue && timingSafeEqualString(sessionCookieValue, expectedToken)) {
    return true;
  }

  const basic = parseBasicAuthHeader(authorizationHeader);
  if (
    basic &&
    timingSafeEqualString(basic.user, config.user) &&
    timingSafeEqualString(basic.pwd, config.pwd)
  ) {
    return true;
  }

  return false;
}
