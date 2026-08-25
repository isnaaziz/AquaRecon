import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { formatNumber, diffPct, TOLERANCE_PCT } from "@/lib/calc";
import type { ShipmentWithRelations } from "@/types/database";

export default async function TerimaListPage() {
  await requireEditor();
  const supabase = await createClient();

  const { data } = await supabase
    .from("shipments")
    .select("*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
    .in("status", ["sent", "received"])
    .order("departed_at", { ascending: false });

  const shipments = (data ?? []) as unknown as ShipmentWithRelations[];

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Surat jalan menunggu tindakan</h2>
      </div>

      <div className="bg-surface border border-border rounded-card overflow-hidden divide-y divide-border">
        {shipments.map((s) => {
          const flagged =
            s.diff_count !== null &&
            (s.diff_count > 0 || diffPct(s.sent_count, s.diff_count) > TOLERANCE_PCT);

          return (
            <Link
              key={s.id}
              href={`/terima/${s.id}`}
              className={`flex items-center justify-between px-6 py-4 text-[13px] hover:bg-bg transition-colors ${flagged ? "bg-gold-soft" : ""}`}
            >
              <div>
                <span className="font-mono">{s.surat_jalan}</span>
                <span className="text-text-2 ml-3">
                  {s.cage.farm.code} · {s.cage.code} → {s.destination_cold_storage.code}
                </span>
              </div>
              <div className="font-mono text-text-2">
                {formatNumber(s.sent_count)} ekor · {s.status === "sent" ? "menunggu terima" : "perlu verifikasi"}
              </div>
            </Link>
          );
        })}
        {shipments.length === 0 ? (
          <p className="px-6 py-6 text-[13px] text-text-2">Tidak ada surat jalan menunggu.</p>
        ) : null}
      </div>
    </div>
  );
}
