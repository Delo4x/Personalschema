import { createClient } from "./supabase/server";
import { createAdminClient } from "./supabase/admin";
import type { User } from "./types";

export async function getSession(): Promise<{
  user: User | null;
  isAdmin: boolean;
}> {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) return { user: null, isAdmin: false };

  // Använd admin-klienten för att kringgå RLS
  const adminClient = createAdminClient();
  const { data: profile } = await adminClient
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .single();

  if (!profile) return { user: null, isAdmin: false };

  return {
    user: profile as User,
    isAdmin: profile.is_admin === true,
  };
}

export async function requireAdmin() {
  const { user, isAdmin } = await getSession();
  if (!user || !isAdmin) {
    throw new Error("Ej behörig");
  }
  return user;
}

export async function requireAuth() {
  const { user } = await getSession();
  if (!user) {
    throw new Error("Ej inloggad");
  }
  return user;
}
