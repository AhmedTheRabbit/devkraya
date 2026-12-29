import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "nc_admin_session";

function adminPassword(): string {
  return process.env.ADMIN_PASSWORD ?? "nautilus";
}

export function sessionToken(): string {
  return createHmac("sha256", `nc::${adminPassword()}`).update("carthage").digest("hex");
}

export function checkPassword(candidate: string): boolean {
  const expected = Buffer.from(adminPassword());
  const given = Buffer.from(candidate ?? "");
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

export function validToken(token: string | undefined): boolean {
  if (!token) return false;
  const expected = Buffer.from(sessionToken());
  const given = Buffer.from(token);
  if (expected.length !== given.length) return false;
  return timingSafeEqual(expected, given);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return validToken(store.get(ADMIN_COOKIE)?.value);
}
