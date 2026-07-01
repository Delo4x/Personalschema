"use server";

import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { WorkRole } from "@/lib/types";

export async function createEmployeeAction(formData: FormData) {
  await requireAdmin();

  const full_name = (formData.get("full_name") as string)?.trim();
  const username = (formData.get("username") as string)?.trim().toLowerCase();
  const password = formData.get("password") as string;
  const work_role = formData.get("work_role") as WorkRole;

  if (!full_name || !username || !password || !work_role) {
    return { error: "Alla fält krävs." };
  }

  if (password.length < 6) {
    return { error: "Lösenordet måste vara minst 6 tecken." };
  }

  const adminClient = createAdminClient();
  const email = `${username}@personalschema.se`;

  const { data: authData, error: authError } =
    await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

  if (authError || !authData.user) {
    if (authError?.message.includes("already")) {
      return { error: "Användarnamnet är redan taget." };
    }
    return { error: "Kunde inte skapa konto: " + authError?.message };
  }

  const { error: profileError } = await adminClient.from("profiles").insert({
    id: authData.user.id,
    username,
    full_name,
    work_role,
    is_admin: false,
    email,
  });

  if (profileError) {
    await adminClient.auth.admin.deleteUser(authData.user.id);
    return { error: "Kunde inte spara profil: " + profileError.message };
  }

  revalidatePath("/admin");
  return { success: true };
}

export async function deleteEmployeeAction(
  userId: string
): Promise<{ success: boolean; error?: string }> {
  await requireAdmin();

  const adminClient = createAdminClient();

  try {
    await adminClient.from("shifts").delete().eq("user_id", userId);
    await adminClient.from("profiles").delete().eq("id", userId);
    await adminClient.auth.admin.deleteUser(userId);
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

export async function updateEmployeeRoleAction(
  userId: string,
  work_role: WorkRole
) {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ work_role })
    .eq("id", userId);

  if (error) return { error: error.message };

  revalidatePath("/admin");
  revalidatePath(`/admin/personal/${userId}`);
  return { success: true };
}

export async function addShiftAction(userId: string, formData: FormData) {
  await requireAdmin();

  const date = formData.get("date") as string;
  const start_time = formData.get("start_time") as string;
  const end_time = formData.get("end_time") as string;
  const work_role = formData.get("work_role") as WorkRole;
  const notes = (formData.get("notes") as string) || null;

  if (!date || !start_time || !end_time || !work_role) {
    return { error: "Fyll i alla obligatoriska fält." };
  }

  if (start_time >= end_time) {
    return { error: "Sluttid måste vara efter starttid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("shifts").insert({
    user_id: userId,
    date,
    start_time,
    end_time,
    work_role,
    notes,
  });

  if (error) return { error: error.message };

  revalidatePath(`/admin/personal/${userId}`);
  revalidatePath("/schema");
  return { success: true };
}

export async function updateShiftAction(shiftId: string, formData: FormData) {
  await requireAdmin();

  const date = formData.get("date") as string;
  const start_time = formData.get("start_time") as string;
  const end_time = formData.get("end_time") as string;
  const work_role = formData.get("work_role") as WorkRole;
  const notes = (formData.get("notes") as string) || null;

  if (start_time >= end_time) {
    return { error: "Sluttid måste vara efter starttid." };
  }

  const supabase = await createClient();
  const { data: shift } = await supabase
    .from("shifts")
    .select("user_id")
    .eq("id", shiftId)
    .single();

  const { error } = await supabase
    .from("shifts")
    .update({ date, start_time, end_time, work_role, notes })
    .eq("id", shiftId);

  if (error) return { error: error.message };

  revalidatePath(`/admin/personal/${shift?.user_id}`);
  revalidatePath("/schema");
  return { success: true };
}

export async function deleteShiftAction(shiftId: string, userId: string) {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase.from("shifts").delete().eq("id", shiftId);

  if (error) return { error: error.message };

  revalidatePath(`/admin/personal/${userId}`);
  revalidatePath("/schema");
  return { success: true };
}

export async function updatePasswordAction(
  userId: string,
  newPassword: string
) {
  await requireAdmin();

  if (newPassword.length < 6) {
    return { error: "Lösenordet måste vara minst 6 tecken." };
  }

  const adminClient = createAdminClient();
  const { error } = await adminClient.auth.admin.updateUserById(userId, {
    password: newPassword,
  });

  if (error) return { error: error.message };
  return { success: true };
}
