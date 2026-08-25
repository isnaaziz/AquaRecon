import { createClient } from "@/lib/supabase/server";
import { ShipmentTable } from "@/components/ShipmentTable";
import { StatFigure } from "@/components/StatFigure";
import { ReportFilters } from "@/components/ReportFilters";
import { formatNumber } from "@/lib/calc";
import { parseReportFilters, reportFiltersToQueryString, fetchReportShipments, computeReportTotals } from "@/lib/report";

export default async function ReportPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string;
    to?: string;
    farm_id?: string;
    cold_storage_id?: string;
    status?: string;
  }>;
}) {
  const raw = await searchParams;
  const filters = parseReportFilters({
    from: raw.from,
    to: raw.to,
    farm_id: raw.farm_id,
    cold_storage_id: raw.cold_storage_id,
    status: raw.status,
  });
  const queryString = reportFiltersToQueryString(filters);

  const supabase = await createClient();
  const [{ data: farms }, { data: coldStorages }] = await Promise.all([
    supabase.from("farms").select("*").order("code"),
    supabase.from("cold_storages").select("*").order("code"),
  ]);

  const shipments = await fetchReportShipments(filters);
  const totals = computeReportTotals(shipments);

  const rangeLabel = filters.from === filters.to ? `tanggal ${filters.from}` : `${filters.from} sampai ${filters.to}`;

  return (
    <>
      <div className="grid md:grid-cols-[7fr_5fr] gap-6 items-end pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">
          {shipments.length} rit {rangeLabel}
        </h2>
        <p className="text-[13px] text-text-2 md:text-right">
          Bar deviasi berpusat di nol. Yang menyimpang menonjol sendiri — tidak perlu membaca
          setiap angka satu per satu.
        </p>
      </div>

      <ReportFilters
        from={filters.from}
        to={filters.to}
        farmId={filters.farmId}
        coldStorageId={filters.coldStorageId}
        status={filters.status}
        farms={farms ?? []}
        coldStorages={coldStorages ?? []}
      />

      <div className="flex flex-wrap items-center gap-3 mb-8 -mt-4">
        <span className="text-[13px] font-medium tracking-[.1em] uppercase text-text-2 mr-1">Unduh</span>
        <a
          href={`/api/report/export/excel?${queryString}`}
          className="text-[13px] font-medium tracking-[.08em] uppercase px-4 py-2 rounded border border-primary text-primary"
        >
          Excel
        </a>
        <a
          href={`/api/report/export/pdf?${queryString}`}
          className="text-[13px] font-medium tracking-[.08em] uppercase px-4 py-2 rounded border border-primary text-primary"
        >
          PDF
        </a>
        <a
          href={`/api/report/export/word?${queryString}`}
          className="text-[13px] font-medium tracking-[.08em] uppercase px-4 py-2 rounded border border-primary text-primary"
        >
          Word
        </a>
      </div>

      <div className="grid md:grid-cols-[3fr_9fr] gap-12 items-start">
        <aside className="md:sticky md:top-6">
          <p className="text-[13px] font-medium tracking-[.12em] uppercase text-text-2 mb-4">
            Ringkasan
          </p>
          <StatFigure label="Rit" value={String(shipments.length)} sub="Total pengiriman" />
          <StatFigure label="Ekor dikirim" value={formatNumber(totals.sent)} sub="Sisi farm" />
          <StatFigure label="Ekor diterima" value={formatNumber(totals.received)} sub="Sisi cold storage" />
          <StatFigure
            label="Selisih"
            value={formatNumber(totals.diff)}
            sub={`${totals.sent === 0 ? "0.00" : ((totals.diff / totals.sent) * 100).toFixed(2)} persen dari kiriman`}
            flagged={totals.diff !== 0}
          />
          <StatFigure label="Bobot terima" value={formatNumber(totals.weight, 1)} sub="kilogram" />
          <StatFigure label="Rata-rata" value={formatNumber(totals.avgWeight, 0)} sub="gram, tertimbang" />
          <StatFigure label="Mortalitas" value={formatNumber(totals.dead)} sub={`${totals.mortalityPct.toFixed(2)} persen`} />
          <StatFigure
            label="Perlu alasan"
            value={String(totals.flaggedCount)}
            sub="Lewat toleransi 5 persen"
            flagged={totals.flaggedCount > 0}
          />
        </aside>

        <div>
          <ShipmentTable shipments={shipments} />
          <p className="mt-4 text-[13px] leading-relaxed text-text-2 max-w-[64ch]">
            Baris bertanda emas melewati toleransi selisih 5 persen atau mencatat diterima lebih
            banyak daripada dikirim. Surat jalan itu tertahan sampai supervisor mengisi alasan.
            Kolom selisih, rata-rata bobot, dan persen mortalitas tidak pernah diinput — database
            menghitungnya sebagai generated column.
          </p>
        </div>
      </div>
    </>
  );
}
