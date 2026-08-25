"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function createShipment(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("shipments").insert({
    surat_jalan: String(formData.get("surat_jalan")),
    cage_id: String(formData.get("cage_id")),
    vehicle_id: String(formData.get("vehicle_id")),
    driver_name: String(formData.get("driver_name")),
    kenek_name: String(formData.get("kenek_name") || "") || null,
    sent_count: Number(formData.get("sent_count")),
    sent_weight_kg: Number(formData.get("sent_weight_kg")),
    departed_at: String(formData.get("departed_at")),
    destination_cold_storage_id: String(formData.get("destination_cold_storage_id")),
    created_by: user!.id,
  });

  if (error) {
    redirect(`/kirim?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/kirim");
  revalidatePath("/report");
  revalidatePath("/dashboard");
  redirect("/kirim");
}

export async function updateShipment(shipmentId: string, formData: FormData) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("shipments")
    .update({
      surat_jalan: String(formData.get("surat_jalan")),
      cage_id: String(formData.get("cage_id")),
      vehicle_id: String(formData.get("vehicle_id")),
      driver_name: String(formData.get("driver_name")),
      kenek_name: String(formData.get("kenek_name") || "") || null,
      sent_count: Number(formData.get("sent_count")),
      sent_weight_kg: Number(formData.get("sent_weight_kg")),
      departed_at: String(formData.get("departed_at")),
      destination_cold_storage_id: String(formData.get("destination_cold_storage_id")),
    })
    .eq("id", shipmentId);

  if (error) {
    redirect(`/kirim/${shipmentId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/kirim");
  revalidatePath("/report");
  revalidatePath("/dashboard");
  redirect("/kirim");
}

export async function saveReceipt(shipmentId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: current } = await supabase
    .from("shipments")
    .select("status")
    .eq("id", shipmentId)
    .single();

  const fields = {
    received_count: Number(formData.get("received_count")),
    received_weight_kg: Number(formData.get("received_weight_kg")),
    dead_count: Number(formData.get("dead_count")),
    dead_weight_kg: Number(formData.get("dead_weight_kg")),
    reason: String(formData.get("reason") || "") || null,
  };

  const { error } = await supabase
    .from("shipments")
    .update(
      current?.status === "sent"
        ? { ...fields, received_at: new Date().toISOString(), received_by: user?.id ?? null }
        : fields
    )
    .eq("id", shipmentId);

  if (error) {
    redirect(`/terima/${shipmentId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/terima");
  revalidatePath("/report");
  revalidatePath("/dashboard");
  redirect("/terima");
}

export async function verifyShipment(shipmentId: string, formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase
    .from("shipments")
    .update({
      received_count: Number(formData.get("received_count")),
      received_weight_kg: Number(formData.get("received_weight_kg")),
      dead_count: Number(formData.get("dead_count")),
      dead_weight_kg: Number(formData.get("dead_weight_kg")),
      reason: String(formData.get("reason") || "") || null,
      status: "verified",
      verified_by: user?.id ?? null,
      verified_at: new Date().toISOString(),
    })
    .eq("id", shipmentId);

  if (error) {
    redirect(`/terima/${shipmentId}?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/terima");
  revalidatePath("/report");
  revalidatePath("/dashboard");
  redirect("/terima");
}
