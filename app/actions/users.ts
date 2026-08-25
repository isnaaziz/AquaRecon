"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Role } from "@/types/database";

export async function createUser(formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();

  const email = String(formData.get("email"));
  const password = String(formData.get("password"));
  const fullName = String(formData.get("full_name"));
  const role = String(formData.get("role")) as Role;

  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });

  if (error || !data.user) {
    redirect(`/master/users?error=${encodeURIComponent(error?.message ?? "Gagal membuat user")}`);
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ full_name: fullName, role })
    .eq("id", data.user!.id);

  if (profileError) {
    redirect(`/master/users?error=${encodeURIComponent(profileError.message)}`);
  }

  revalidatePath("/master/users");
  redirect("/master/users");
}

export async function updateUser(userId: string, formData: FormData) {
  await requireAdmin();
  const admin = createAdminClient();

  const fullName = String(formData.get("full_name"));
  const role = String(formData.get("role")) as Role;
  const password = String(formData.get("password") || "");

  const { error } = await admin.from("profiles").update({ full_name: fullName, role }).eq("id", userId);

  if (error) {
    redirect(`/master/users/${userId}?error=${encodeURIComponent(error.message)}`);
  }

  if (password) {
    const { error: passwordError } = await admin.auth.admin.updateUserById(userId, { password });
    if (passwordError) {
      redirect(`/master/users/${userId}?error=${encodeURIComponent(passwordError.message)}`);
    }
  }

  revalidatePath("/master/users");
  redirect("/master/users");
}

export async function deleteUser(userId: string) {
  const actor = await requireAdmin();

  if (actor.id === userId) {
    redirect(`/master/users/${userId}?error=${encodeURIComponent("Tidak bisa menghapus akun sendiri")}`);
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) {
    redirect(`/master/users/${userId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/master/users");
  redirect("/master/users");
}
