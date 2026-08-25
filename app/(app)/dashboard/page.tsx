import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canEdit } from "@/lib/roles";
import { KpiCard } from "@/components/KpiCard";
import { QuickAction } from "@/components/QuickAction";
import {
  TruckIcon,
  ArrowDownRightIcon,
  ArrowDownLeftIcon,
  ScaleIcon,
  AlertTriangleIcon,
  ClipboardCheckIcon,
} from "@/components/icons";
import { formatNumber, diffPct, TOLERANCE_PCT } from "@/lib/calc";
import type { ShipmentWithRelations } from "@/types/database";

function isFlagged(s: ShipmentWithRelations) {
  return s.diff_count !== null && (s.diff_count > 0 || diffPct(s.sent_count, s.diff_count) > TOLERANCE_PCT);
}

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const todayStart = `${today}T00:00:00`;
  const todayEnd = `${today}T23:59:59`;

  const selectWithRelations =
    "*, cage:cages(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)";

  const [{ data: todayData }, { data: verifyData }, { data: recentData }] = await Promise.all([
    supabase.from("shipments").select(selectWithRelations).gte("departed_at", todayStart).lte("departed_at", todayEnd),
    supabase.from("shipments").select(selectWithRelations).eq("status", "received").order("received_at", { ascending: false }),
    supabase.from("shipments").select(selectWithRelations).order("departed_at", { ascending: false }).limit(8),
  ]);

  const todayShipments = (todayData ?? []) as unknown as ShipmentWithRelations[];
  const awaitingVerify = (verifyData ?? []) as unknown as ShipmentWithRelations[];
  const recent = (recentData ?? []) as unknown as ShipmentWithRelations[];

  const totalSent = todayShipments.reduce((sum, s) => sum + s.sent_count, 0);
  const totalReceived = todayShipments.reduce((sum, s) => sum + (s.received_count ?? 0), 0);
  const totalDead = todayShipments.reduce((sum, s) => sum + (s.dead_count ?? 0), 0);
  const diff = totalReceived - totalSent;
  const mortalityPct = totalReceived === 0 ? 0 : (totalDead / totalReceived) * 100;
  const flaggedToday = todayShipments.filter(isFlagged).length;
  const needsAttention = awaitingVerify.filter(isFlagged);

  const isEditor = canEdit(profile.role);

  if (!isEditor) {
    return (
      <div>
        <Header title={`Selamat datang, ${profile.full_name}`} subtitle="Ringkasan operasional rekonsiliasi muatan hari ini." />

        <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <KpiCard label="Rit hari ini" value={String(todayShipments.length)} sub="Total surat jalan" icon={<TruckIcon />} />
          <KpiCard label="Dikirim" value={formatNumber(totalSent)} sub="ekor" icon={<ArrowDownRightIcon />} />
          <KpiCard label="Diterima" value={formatNumber(totalReceived)} sub="ekor" icon={<ArrowDownLeftIcon />} />
          <KpiCard label="Selisih" value={formatNumber(diff)} sub="ekor" tone={diff !== 0 ? "bad" : "default"} icon={<ScaleIcon />} />
          <KpiCard label="Mortalitas" value={`${mortalityPct.toFixed(2)}%`} sub={`${formatNumber(totalDead)} ekor`} tone={mortalityPct > 3 ? "bad" : "default"} icon={<AlertTriangleIcon />} />
          <KpiCard label="Perlu verifikasi" value={String(awaitingVerify.length)} sub={`${flaggedToday} lewat toleransi`} tone={awaitingVerify.length > 0 ? "warn" : "default"} icon={<ClipboardCheckIcon />} />
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-10">
          <QuickAction href="/report" title="Report" description="Filter, lihat, dan unduh laporan lengkap." />
          <QuickAction href="/analitik" title="Analitik petak" description="Kinerja per petak jaring dan armada." />
        </div>

        <ActivityList title="Aktivitas terbaru" shipments={recent} readOnly />
      </div>
    );
  }

  const byFarm = new Map<string, { sent: number; received: number }>();
  todayShipments.forEach((s) => {
    const entry = byFarm.get(s.cage.farm.code) ?? { sent: 0, received: 0 };
    entry.sent += s.sent_count;
    entry.received += s.received_count ?? 0;
    byFarm.set(s.cage.farm.code, entry);
  });

  return (
    <div>
      <Header title={`Selamat datang, ${profile.full_name}`} subtitle="Ringkasan operasional rekonsiliasi muatan hari ini." />

      <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <KpiCard label="Rit hari ini" value={String(todayShipments.length)} sub="Total surat jalan" icon={<TruckIcon />} />
        <KpiCard label="Dikirim" value={formatNumber(totalSent)} sub="ekor" icon={<ArrowDownRightIcon />} />
        <KpiCard label="Diterima" value={formatNumber(totalReceived)} sub="ekor" icon={<ArrowDownLeftIcon />} />
        <KpiCard label="Selisih" value={formatNumber(diff)} sub="ekor" tone={diff !== 0 ? "bad" : "default"} icon={<ScaleIcon />} />
        <KpiCard label="Mortalitas" value={`${mortalityPct.toFixed(2)}%`} sub={`${formatNumber(totalDead)} ekor`} tone={mortalityPct > 3 ? "bad" : "default"} icon={<AlertTriangleIcon />} />
        <KpiCard label="Perlu verifikasi" value={String(awaitingVerify.length)} sub={`${flaggedToday} lewat toleransi`} tone={awaitingVerify.length > 0 ? "warn" : "default"} icon={<ClipboardCheckIcon />} />
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
        <QuickAction href="/kirim" title="Input kirim" description="Buat atau ubah surat jalan farm." />
        <QuickAction href="/terima" title="Input terima" description="Proses dan verifikasi penerimaan." badge={awaitingVerify.length || undefined} />
        <QuickAction href="/report" title="Report" description="Filter, lihat, dan unduh laporan." />
        <QuickAction href="/analitik" title="Analitik petak" description="Kinerja per petak jaring dan armada." />
        <QuickAction href="/master" title="Master data" description="Kelola farm, kendaraan, cold storage." />
      </div>

      <div className="grid lg:grid-cols-[7fr_5fr] gap-8 items-start">
        <div>
          <h3 className="font-display text-xl font-semibold mb-4">Perlu tindakan</h3>
          {needsAttention.length === 0 ? (
            <p className="text-[13px] text-text-2 bg-surface border border-border rounded-card p-5">
              Tidak ada surat jalan yang menunggu verifikasi saat ini.
            </p>
          ) : (
            <div className="bg-surface border border-border rounded-card overflow-hidden divide-y divide-border">
              {needsAttention.map((s) => (
                <Link key={s.id} href={`/terima/${s.id}`} className="flex items-center justify-between px-5 py-3 text-[13px] bg-gold-soft">
                  <div>
                    <span className="font-mono">{s.surat_jalan}</span>
                    <span className="text-text-2 ml-3">{s.cage.farm.code} · {s.cage.code} → {s.destination_cold_storage.code}</span>
                  </div>
                  <span className="font-mono">{s.diff_count! > 0 ? "+" : ""}{formatNumber(s.diff_count ?? 0)} ekor</span>
                </Link>
              ))}
            </div>
          )}

          <h3 className="font-display text-xl font-semibold mt-10 mb-4">Ringkasan per farm hari ini</h3>
          <div className="bg-surface border border-border rounded-card overflow-hidden divide-y divide-border">
            {Array.from(byFarm.entries()).map(([code, v]) => (
              <div key={code} className="flex items-center justify-between px-5 py-3 text-[13px]">
                <span className="font-mono border border-border rounded px-1.5 py-px text-text-2">{code}</span>
                <span className="font-mono">{formatNumber(v.sent)} dikirim · {formatNumber(v.received)} diterima</span>
              </div>
            ))}
            {byFarm.size === 0 ? <p className="px-5 py-6 text-[13px] text-text-2">Belum ada pengiriman hari ini.</p> : null}
          </div>
        </div>

        <ActivityList title="Aktivitas terbaru" shipments={recent} />
      </div>
    </div>
  );
}

function Header({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="pb-4 border-b border-border mb-8">
      <h2 className="font-display text-4xl leading-tight font-bold">{title}</h2>
      <p className="text-[13px] text-text-2 mt-2">{subtitle}</p>
    </div>
  );
}

function ActivityList({
  title,
  shipments,
  readOnly = false,
}: {
  title: string;
  shipments: ShipmentWithRelations[];
  readOnly?: boolean;
}) {
  const Row = ({ s }: { s: ShipmentWithRelations }) => (
    <div className="flex items-center justify-between px-5 py-3 text-[13px]">
      <div>
        <span className="font-mono">{s.surat_jalan}</span>
        <span className="text-text-2 ml-3">{s.cage.farm.code} → {s.destination_cold_storage.code}</span>
      </div>
      <span className="font-mono text-text-2">{formatNumber(s.sent_count)} ekor · {s.status}</span>
    </div>
  );

  return (
    <div>
      <h3 className="font-display text-xl font-semibold mb-4">{title}</h3>
      <div className="bg-surface border border-border rounded-card overflow-hidden divide-y divide-border">
        {shipments.map((s) =>
          readOnly ? (
            <Row key={s.id} s={s} />
          ) : (
            <Link key={s.id} href={`/terima/${s.id}`} className="block hover:bg-bg transition-colors">
              <Row s={s} />
            </Link>
          )
        )}
        {shipments.length === 0 ? <p className="px-5 py-6 text-[13px] text-text-2">Belum ada data.</p> : null}
      </div>
    </div>
  );
}
