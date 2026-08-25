import { NextRequest, NextResponse } from "next/server";
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";
import { parseReportFilters, fetchReportShipments, computeReportTotals } from "@/lib/report";
import { formatNumber } from "@/lib/calc";
import type { ShipmentWithRelations } from "@/types/database";

export const runtime = "nodejs";

const styles = StyleSheet.create({
  page: { padding: 28, fontSize: 8, fontFamily: "Helvetica" },
  title: { fontSize: 16, marginBottom: 4 },
  subtitle: { fontSize: 9, color: "#4A4A4A", marginBottom: 10 },
  summary: { fontSize: 9, marginBottom: 12, color: "#1A1A1A" },
  table: { display: "flex", width: "100%" },
  row: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#E5DDD1", paddingVertical: 3 },
  headerRow: { flexDirection: "row", backgroundColor: "#2C4A6B", paddingVertical: 4 },
  headerCell: { color: "#F5F1EB", fontSize: 7, paddingHorizontal: 2, fontWeight: 700 },
  cell: { fontSize: 7.5, paddingHorizontal: 2 },
});

const COLUMNS: { label: string; width: string; get: (s: ShipmentWithRelations, i: number) => string }[] = [
  { label: "Rit", width: "5%", get: (_s, i) => String(i + 1) },
  { label: "Kode", width: "8%", get: (s) => s.vehicle.code },
  { label: "Surat Jalan", width: "12%", get: (s) => s.surat_jalan },
  { label: "Farm · Petak", width: "14%", get: (s) => `${s.cage.farm.code} · ${s.cage.code}` },
  { label: "Cold Storage", width: "10%", get: (s) => s.destination_cold_storage.code },
  { label: "Dikirim", width: "9%", get: (s) => formatNumber(s.sent_count) },
  { label: "Diterima", width: "9%", get: (s) => (s.received_count !== null ? formatNumber(s.received_count) : "—") },
  { label: "Selisih", width: "8%", get: (s) => (s.diff_count !== null ? formatNumber(s.diff_count) : "—") },
  { label: "Rata-rata", width: "8%", get: (s) => (s.avg_weight_gr !== null ? formatNumber(s.avg_weight_gr, 0) : "—") },
  { label: "Mati", width: "7%", get: (s) => (s.dead_count !== null ? formatNumber(s.dead_count) : "—") },
  { label: "Status", width: "10%", get: (s) => s.status },
];

export async function GET(request: NextRequest) {
  const filters = parseReportFilters(Object.fromEntries(request.nextUrl.searchParams));
  const shipments = await fetchReportShipments(filters);
  const totals = computeReportTotals(shipments);
  const rangeLabel = filters.from === filters.to ? `Tanggal ${filters.from}` : `${filters.from} sampai ${filters.to}`;

  const buffer = await renderToBuffer(
    <Document>
      <Page size="A4" orientation="landscape" style={styles.page}>
        <Text style={styles.title}>Laporan Rekonsiliasi Muatan Ikan Hidup</Text>
        <Text style={styles.subtitle}>{rangeLabel}</Text>
        <Text style={styles.summary}>
          Total {shipments.length} rit · dikirim {formatNumber(totals.sent)} ekor · diterima{" "}
          {formatNumber(totals.received)} ekor · selisih {formatNumber(totals.diff)} ekor · mortalitas{" "}
          {totals.mortalityPct.toFixed(2)}%
        </Text>

        <View style={styles.table}>
          <View style={styles.headerRow}>
            {COLUMNS.map((col) => (
              <Text key={col.label} style={[styles.headerCell, { width: col.width }]}>
                {col.label}
              </Text>
            ))}
          </View>
          {shipments.map((s, i) => (
            <View key={s.id} style={styles.row}>
              {COLUMNS.map((col) => (
                <Text key={col.label} style={[styles.cell, { width: col.width }]}>
                  {col.get(s, i)}
                </Text>
              ))}
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="laporan-${filters.from}-${filters.to}.pdf"`,
    },
  });
}
