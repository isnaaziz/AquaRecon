import { redirect } from "next/navigation";
import { requireProfile, defaultPathForRole } from "@/lib/auth";

export default async function AppIndexPage() {
  const profile = await requireProfile();
  redirect(defaultPathForRole(profile.role));
}
