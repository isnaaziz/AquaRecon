import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { createShipment } from "@/app/actions/shipments";
import { ShipmentForm } from "@/components/ShipmentForm";
import { EditLink } from "@/components/EditLink";
import { formatNumber } from "@/lib/calc";
import type { ShipmentWithRelations } from "@/types/database";

export default async function KirimPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await requireEditor();
  const supabase = await createClient();

  const [{ data: cages }, { data: vehicles }, { data: coldStorages }, { data: shipmentsData }] = await Promise.all([
    supabase.from("cages").select("*, farm:farms(*)").order("code"),
    supabase.from("vehicles").select("*").order("code"),
    supabase.from("cold_storages").select("*").order("code"),
    supabase
      .from("shipments")
      .select("*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
      .order("departed_at", { ascending: false })
      .limit(20),
  ]);

  const rows = (shipmentsData ?? []) as unknown as ShipmentWithRelations[];

  return (
    <div className="grid md:grid-cols-[5fr_7fr] gap-8 items-start">
      <div className="bg-surface border border-border rounded-card p-6">
        <h3 className="font-display text-xl font-semibold mb-1">Buat surat jalan</h3>
        <p className="text-[13px] text-text-2 mb-6">Sisi farm, bisa diubah kapan saja oleh admin, manager, dan supervisor.</p>

        {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

        <ShipmentForm
          action={createShipment}
          cages={cages ?? []}
          vehicles={vehicles ?? []}
          coldStorages={coldStorages ?? []}
          submitLabel="Kirim"
        />
      </div>

      <div className="bg-surface border border-border rounded-card overflow-hidden">
        <div className="px-6 py-4 border-b border-border">
          <h3 className="font-display text-xl font-semibold">Riwayat pengiriman</h3>
        </div>
        <div className="divide-y divide-border">
          {rows.map((s) => (
            <div key={s.id} className="px-6 py-3 flex items-center justify-between text-[13px] hover:bg-bg transition-colors">
              <div>
                <span className="font-mono">{s.surat_jalan}</span>
                <span className="text-text-2 ml-2">{s.cage.code} → {s.destination_cold_storage.code}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-mono">{formatNumber(s.sent_count)} ekor · {s.status}</span>
                <EditLink href={`/kirim/${s.id}`} />
              </div>
            </div>
          ))}
          {rows.length === 0 ? (
            <p className="px-6 py-6 text-[13px] text-text-2">Belum ada pengiriman.</p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
