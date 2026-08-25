"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createFarm(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("farms").insert({
    code: String(formData.get("code")),
    name: String(formData.get("name")),
  });
  if (error) redirect(`/master/farms?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/farms");
  redirect("/master/farms");
}

export async function updateFarm(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("farms")
    .update({ code: String(formData.get("code")), name: String(formData.get("name")) })
    .eq("id", id);
  if (error) redirect(`/master/farms/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/farms");
  redirect("/master/farms");
}

export async function deleteFarm(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("farms").delete().eq("id", id);
  if (error) redirect(`/master/farms/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/farms");
  redirect("/master/farms");
}

export async function createCage(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("cages").insert({
    farm_id: String(formData.get("farm_id")),
    code: String(formData.get("code")),
  });
  if (error) redirect(`/master/cages?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cages");
  redirect("/master/cages");
}

export async function updateCage(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cages")
    .update({ farm_id: String(formData.get("farm_id")), code: String(formData.get("code")) })
    .eq("id", id);
  if (error) redirect(`/master/cages/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cages");
  redirect("/master/cages");
}

export async function deleteCage(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("cages").delete().eq("id", id);
  if (error) redirect(`/master/cages/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cages");
  redirect("/master/cages");
}

export async function createVehicle(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").insert({
    code: String(formData.get("code")),
    plate_number: String(formData.get("plate_number")),
  });
  if (error) redirect(`/master/vehicles?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/vehicles");
  redirect("/master/vehicles");
}

export async function updateVehicle(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("vehicles")
    .update({ code: String(formData.get("code")), plate_number: String(formData.get("plate_number")) })
    .eq("id", id);
  if (error) redirect(`/master/vehicles/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/vehicles");
  redirect("/master/vehicles");
}

export async function deleteVehicle(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("vehicles").delete().eq("id", id);
  if (error) redirect(`/master/vehicles/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/vehicles");
  redirect("/master/vehicles");
}

export async function createColdStorage(formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("cold_storages").insert({
    code: String(formData.get("code")),
    name: String(formData.get("name")),
  });
  if (error) redirect(`/master/cold-storages?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cold-storages");
  redirect("/master/cold-storages");
}

export async function updateColdStorage(id: string, formData: FormData) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("cold_storages")
    .update({ code: String(formData.get("code")), name: String(formData.get("name")) })
    .eq("id", id);
  if (error) redirect(`/master/cold-storages/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cold-storages");
  redirect("/master/cold-storages");
}

export async function deleteColdStorage(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("cold_storages").delete().eq("id", id);
  if (error) redirect(`/master/cold-storages/${id}?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/master/cold-storages");
  redirect("/master/cold-storages");
}
