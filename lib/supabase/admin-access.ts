import { getAllowedAdminEmails } from "./env";

export interface AdminAuthUser {
  email?: string | null;
  app_metadata?: Record<string, unknown> | null;
}

export function isAuthorizedAdminUser(
  user: AdminAuthUser | null | undefined
): boolean {
  if (!user?.email || user.app_metadata?.role !== "admin") return false;

  const allowlist = getAllowedAdminEmails();
  return (
    allowlist.length === 0 ||
    allowlist.includes(user.email.trim().toLowerCase())
  );
}
