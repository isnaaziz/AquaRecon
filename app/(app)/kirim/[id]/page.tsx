import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { updateShipment } from "@/app/actions/shipments";
import { ShipmentForm } from "@/components/ShipmentForm";
import type { Cage, Farm, ShipmentWithRelations } from "@/types/database";

export default async function EditShipmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  await requireEditor();
  const supabase = await createClient();

  const [{ data: shipmentData }, { data: allCages }, { data: vehicles }, { data: coldStorages }] = await Promise.all([
    supabase
      .from("shipments")
      .select("*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
      .eq("id", id)
      .single(),
    supabase.from("cages").select("*, farm:farms(*)").order("code"),
    supabase.from("vehicles").select("*").order("code"),
    supabase.from("cold_storages").select("*").order("code"),
  ]);

  if (!shipmentData) notFound();
  const shipment = shipmentData as unknown as ShipmentWithRelations;
  const cages = (allCages ?? []) as unknown as (Cage & { farm: Farm })[];
  const updateShipmentWithId = updateShipment.bind(null, shipment.id);

  return (
    <div className="max-w-xl">
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Ubah surat jalan</h2>
        <p className="text-[13px] text-text-2 mt-2">{shipment.surat_jalan}</p>
      </div>

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="bg-surface border border-border rounded-card p-6">
        <ShipmentForm
          action={updateShipmentWithId}
          cages={cages}
          vehicles={vehicles ?? []}
          coldStorages={coldStorages ?? []}
          defaultValues={shipment}
          submitLabel="Simpan perubahan"
        />
      </div>
    </div>
  );
}
