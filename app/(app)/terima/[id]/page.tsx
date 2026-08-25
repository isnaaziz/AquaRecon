import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { saveReceipt, verifyShipment } from "@/app/actions/shipments";
import { ReceiveForm } from "@/components/ReceiveForm";
import { EditLink } from "@/components/EditLink";
import { formatNumber } from "@/lib/calc";
import type { ShipmentWithRelations } from "@/types/database";

export default async function TerimaDetailPage({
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

  const { data } = await supabase
    .from("shipments")
    .select("*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
    .eq("id", id)
    .single();

  if (!data) notFound();
  const shipment = data as unknown as ShipmentWithRelations;

  const saveReceiptWithId = saveReceipt.bind(null, shipment.id);
  const verifyShipmentWithId = verifyShipment.bind(null, shipment.id);

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Input terima muatan</h2>
        <p className="text-[13px] text-text-2 mt-2">
          Surat jalan {shipment.surat_jalan} · berangkat {new Date(shipment.departed_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
        </p>
      </div>

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="grid md:grid-cols-[5fr_7fr] gap-8 items-start">
        <div className="bg-[#FBF9F5] border border-border rounded-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-display text-xl font-semibold mb-1">Sisi farm</h3>
              <p className="text-[13px] font-medium tracking-[.12em] uppercase text-text-2">Terkunci</p>
            </div>
            <EditLink href={`/kirim/${shipment.id}`} />
          </div>

          <LockedField label="Surat jalan" value={shipment.surat_jalan} />
          <LockedField label="Farm dan petak" value={`${shipment.cage.farm.code} · ${shipment.cage.code}`} />
          <LockedField label="Kendaraan" value={`${shipment.vehicle.code} · ${shipment.vehicle.plate_number}`} />
          <LockedField label="Sopir / kernet" value={`${shipment.driver_name} / ${shipment.kenek_name ?? "–"}`} />
          <LockedField label="Dimuat" value={`${formatNumber(shipment.sent_count)} ekor`} />
          <LockedField label="Bobot muat" value={`${formatNumber(shipment.sent_weight_kg, 1)} kg`} />
          <LockedField
            label="Berangkat"
            value={new Date(shipment.departed_at).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })}
          />
        </div>

        <div className="bg-surface border border-border rounded-card p-6">
          <h3 className="font-display text-xl font-semibold mb-1">Sisi cold storage</h3>
          <p className="text-[13px] font-medium tracking-[.12em] uppercase text-text-2 mb-4">
            {shipment.status === "sent" ? "Input" : shipment.status === "received" ? "Menunggu verifikasi" : "Terverifikasi"}
          </p>

          {shipment.status === "sent" ? (
            <ReceiveForm
              action={saveReceiptWithId}
              sentCount={shipment.sent_count}
              sentWeightKg={shipment.sent_weight_kg}
              submitLabel="Simpan penerimaan"
            />
          ) : (
            <ReceiveForm
              action={verifyShipmentWithId}
              sentCount={shipment.sent_count}
              sentWeightKg={shipment.sent_weight_kg}
              initialReceivedCount={shipment.received_count ?? undefined}
              initialReceivedWeightKg={shipment.received_weight_kg ?? undefined}
              initialDeadCount={shipment.dead_count ?? 0}
              initialDeadWeightKg={shipment.dead_weight_kg ?? 0}
              initialReason={shipment.reason ?? ""}
              submitLabel={shipment.status === "verified" ? "Simpan perubahan" : "Verifikasi"}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline gap-4 py-3 border-b border-border last:border-b-0">
      <label className="text-[13px] font-medium text-text-2">{label}</label>
      <span className="font-mono text-base">{value}</span>
    </div>
  );
}
