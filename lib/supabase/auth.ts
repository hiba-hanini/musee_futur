import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "./server";
import { isSupabaseConfigured } from "./env";
import { isAuthorizedAdminUser } from "./admin-access";

export interface AdminUser {
  id: string;
  email: string;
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

  if (!isAuthorizedAdminUser(user)) {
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
