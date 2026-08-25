import { createClient } from "@/lib/supabase/server";
import { aggregateByGroup, formatNumber, MORTALITY_WARN_PCT, TOLERANCE_PCT } from "@/lib/calc";
import { BarRow } from "@/components/BarRow";
import type { ShipmentWithRelations } from "@/types/database";

export default async function AnalitikPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const { from, to } = await searchParams;
  const today = new Date().toISOString().slice(0, 10);
  const rangeFrom = from ?? today;
  const rangeTo = to ?? today;

  const supabase = await createClient();
  const { data } = await supabase
    .from("shipments")
    .select("*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
    .gte("departed_at", `${rangeFrom}T00:00:00`)
    .lte("departed_at", `${rangeTo}T23:59:59`)
    .not("received_count", "is", null);

  const shipments = (data ?? []) as unknown as ShipmentWithRelations[];

  const byCage = aggregateByGroup(
    shipments,
    (s) => s.cage.code,
    (s) => s.received_count ?? 0,
    (s) => s.received_weight_kg ?? 0,
    (s) => s.dead_count ?? 0,
    (s) => s.sent_count
  );

  const byVehicle = aggregateByGroup(
    shipments,
    (s) => s.vehicle.code,
    (s) => s.received_count ?? 0,
    (s) => s.received_weight_kg ?? 0,
    (s) => s.dead_count ?? 0,
    (s) => s.sent_count
  ).sort((a, b) => a.shrinkagePct - b.shrinkagePct).slice(0, 10);

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Kinerja per petak jaring</h2>
        <p className="text-[13px] text-text-2 mt-2">
          Periode {rangeFrom} sampai {rangeTo}
        </p>
      </div>

      <div className="grid md:grid-cols-[7fr_5fr] gap-8 items-start">
        <div className="bg-surface border border-border rounded-card p-6">
          <h3 className="font-display text-xl font-semibold mb-1">Rata-rata bobot panen</h3>
          <p className="text-[13px] text-text-2 mb-4">
            Ukuran ikan per petak. Yang di bawah 950 gram belum siap panen penuh.
          </p>
          {byCage.map((row) => (
            <BarRow
              key={row.key}
              label={row.key}
              value={row.weightGr}
              formatted={`${formatNumber(row.weightGr, 0)} gr`}
              max={1300}
              tone={row.weightGr < 950 ? "warn" : "default"}
            />
          ))}
        </div>

        <div>
          <div className="bg-surface border border-border rounded-card p-6">
            <h3 className="font-display text-xl font-semibold mb-1">Mortalitas per petak</h3>
            <p className="text-[13px] text-text-2 mb-4">
              Ambang peringatan {MORTALITY_WARN_PCT} persen. Angka tinggi yang berulang menandakan
              masalah penanganan.
            </p>
            {byCage.map((row) => (
              <BarRow
                key={row.key}
                label={row.key}
                value={row.mortalityPct}
                formatted={`${row.mortalityPct.toFixed(2)}%`}
                max={5}
                tone={row.mortalityPct > MORTALITY_WARN_PCT ? "bad" : row.mortalityPct > 2 ? "warn" : "default"}
              />
            ))}
          </div>

          <div className="bg-surface border border-border rounded-card p-6 mt-6">
            <h3 className="font-display text-xl font-semibold mb-1">Susut ekor per armada</h3>
            <p className="text-[13px] text-text-2 mb-4">
              Nilai positif berarti salah hitung, bukan ikan bertambah.
            </p>
            {byVehicle.map((row) => (
              <BarRow
                key={row.key}
                label={row.key}
                value={row.shrinkagePct}
                formatted={`${row.shrinkagePct > 0 ? "+" : ""}${row.shrinkagePct.toFixed(1)}%`}
                max={12}
                tone={row.shrinkagePct > 0 ? "bad" : Math.abs(row.shrinkagePct) > TOLERANCE_PCT ? "warn" : "default"}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
