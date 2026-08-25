import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";
import { canEdit, isAdmin } from "@/lib/roles";

export async function requireProfile(): Promise<Profile> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    redirect("/login");
  }

  return profile;
}

export async function requireEditor(): Promise<Profile> {
  const profile = await requireProfile();
  if (!canEdit(profile.role)) {
    redirect(defaultPathForRole(profile.role));
  }
  return profile;
}

export async function requireAdmin(): Promise<Profile> {
  const profile = await requireProfile();
  if (!isAdmin(profile.role)) {
    redirect(defaultPathForRole(profile.role));
  }
  return profile;
}

export function defaultPathForRole(_role: Profile["role"]): string {
  return "/dashboard";
}
