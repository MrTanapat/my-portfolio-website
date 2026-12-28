import { EncryptJWT, jwtDecrypt } from "jose";

export const SESSION_COOKIE_NAME = "portfolio_admin_session";
export const OAUTH_PKCE_COOKIE_NAME = "portfolio_oauth_pkce";
export const SESSION_DURATION_SEC = 60 * 60 * 24; // 24 hours

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  provider: "password" | "github";
}

const DEV_FALLBACK_SECRET =
  "dev-only-insecure-secret-change-auth-secret-32b";

async function getEncryptionKey(): Promise<Uint8Array> {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "AUTH_SECRET must be set and at least 32 characters in production."
      );
    }
    const fallback = new TextEncoder().encode(DEV_FALLBACK_SECRET);
    const hashBuffer = await crypto.subtle.digest("SHA-256", fallback);
    return new Uint8Array(hashBuffer);
  }
  const encoded = new TextEncoder().encode(secret);
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
  return new Uint8Array(hashBuffer);
}

/**
 * Encrypts session payload using JWE (A256GCM) — payload cannot be decoded without AUTH_SECRET.
 */
export async function encryptSessionToken(
  payload: AdminSessionPayload,
  maxAgeSec = SESSION_DURATION_SEC
): Promise<string> {
  const key = await getEncryptionKey();
  return new EncryptJWT({ ...payload })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime(`${maxAgeSec}s`)
    .encrypt(key);
}

export async function decryptSessionToken(
  token: string | undefined | null
): Promise<AdminSessionPayload | null> {
  if (!token) return null;
  try {
    const key = await getEncryptionKey();
    const { payload } = await jwtDecrypt(token, key, {
      contentEncryptionAlgorithms: ["A256GCM"],
      keyManagementAlgorithms: ["dir"],
    });
    if (
      typeof payload.sub === "string" &&
      typeof payload.email === "string" &&
      typeof payload.name === "string"
    ) {
      return {
        sub: payload.sub,
        email: payload.email,
        name: payload.name,
        provider: payload.provider === "github" ? "github" : "password",
      };
    }
    return null;
  } catch {
    return null;
  }
}

export async function encryptPkceCookie(data: {
  state: string;
  codeVerifier: string;
}): Promise<string> {
  const key = await getEncryptionKey();
  return new EncryptJWT(data)
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setIssuedAt()
    .setExpirationTime("10m")
    .encrypt(key);
}

export async function decryptPkceCookie(
  token: string | undefined
): Promise<{ state: string; codeVerifier: string } | null> {
  if (!token) return null;
  try {
    const key = await getEncryptionKey();
    const { payload } = await jwtDecrypt(token, key, {
      contentEncryptionAlgorithms: ["A256GCM"],
      keyManagementAlgorithms: ["dir"],
    });
    if (
      typeof payload.state === "string" &&
      typeof payload.codeVerifier === "string"
    ) {
      return { state: payload.state, codeVerifier: payload.codeVerifier };
    }
    return null;
  } catch {
    return null;
  }
}
