import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";
import { getAllowedAdminEmails, isSupabaseConfigured } from "./env";

export interface AdminUser {
  id: string;
  email: string;
}

export function isAuthorizedAdminEmail(email: string | undefined): boolean {
  if (!email) return false;
  const allowlist = getAllowedAdminEmails();
  if (allowlist.length === 0) return true;
  return allowlist.includes(email.toLowerCase());
}

export async function getCurrentAdminUser(): Promise<AdminUser | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user || !user.email) {
    return null;
  }

  if (!isAuthorizedAdminEmail(user.email)) {
    return null;
  }

  return {
    id: user.id,
    email: user.email,
  };
}

export async function requireAdminUser(): Promise<AdminUser> {
  const admin = await getCurrentAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}

export async function assertAdminSession(): Promise<AdminUser> {
  const admin = await getCurrentAdminUser();
  if (!admin) {
    throw new Error("Accès refusé : authentification administrateur requise.");
  }
  return admin;
}
