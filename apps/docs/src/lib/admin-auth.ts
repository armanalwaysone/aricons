import { createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_COOKIE = "aricons_admin_session";

function sign(value: string) {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters.");
  }

  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function createAdminSession() {
  const payload = Buffer.from(
    JSON.stringify({
      role: "admin",
      exp: Date.now() + 8 * 60 * 60 * 1000
    })
  ).toString("base64url");

  return `${payload}.${sign(payload)}`;
}

export function verifyAdminSession(token?: string) {
  if (!token) return false;

  try {
    const [payload, signature] = token.split(".");

    if (!payload || !signature) return false;

    const expected = sign(payload);
    const actualBuffer = Buffer.from(signature);
    const expectedBuffer = Buffer.from(expected);

    if (
      actualBuffer.length !== expectedBuffer.length ||
      !timingSafeEqual(actualBuffer, expectedBuffer)
    ) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    return session.role === "admin" && session.exp > Date.now();
  } catch {
    return false;
  }
}

export function verifyAdminPassword(password: string) {
  const savedPassword = process.env.ADMIN_PASSWORD;

  if (!savedPassword) return false;

  const submitted = createHmac("sha256", "aricons-password-check")
    .update(password)
    .digest();

  const saved = createHmac("sha256", "aricons-password-check")
    .update(savedPassword)
    .digest();

  return timingSafeEqual(submitted, saved);
}