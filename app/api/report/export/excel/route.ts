import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { parseReportFilters, fetchReportShipments, computeReportTotals } from "@/lib/report";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const filters = parseReportFilters(Object.fromEntries(request.nextUrl.searchParams));
  const shipments = await fetchReportShipments(filters);
  const totals = computeReportTotals(shipments);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Laporan Pengiriman Ikan";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Laporan");
  sheet.columns = [
    { header: "Rit", key: "rit", width: 6 },
    { header: "Kode", key: "kode", width: 10 },
    { header: "No. Polisi", key: "plate", width: 14 },
    { header: "Sopir", key: "driver", width: 18 },
    { header: "Kernet", key: "kenek", width: 16 },
    { header: "Surat Jalan", key: "sj", width: 14 },
    { header: "Farm", key: "farm", width: 10 },
    { header: "Petak", key: "petak", width: 12 },
    { header: "Cold Storage", key: "cs", width: 14 },
    { header: "Dikirim (ekor)", key: "sent", width: 14 },
    { header: "Bobot Muat (kg)", key: "sentKg", width: 15 },
    { header: "Diterima (ekor)", key: "received", width: 15 },
    { header: "Bobot Terima (kg)", key: "receivedKg", width: 17 },
    { header: "Selisih (ekor)", key: "diff", width: 14 },
    { header: "Rata-rata (gr)", key: "avg", width: 14 },
    { header: "Mati (ekor)", key: "dead", width: 12 },
    { header: "Mortalitas (%)", key: "mortalityPct", width: 14 },
    { header: "Status", key: "status", width: 12 },
    { header: "Alasan", key: "reason", width: 30 },
  ];
  sheet.getRow(1).font = { bold: true };

  shipments.forEach((s, i) => {
    sheet.addRow({
      rit: i + 1,
      kode: s.vehicle.code,
      plate: s.vehicle.plate_number,
      driver: s.driver_name,
      kenek: s.kenek_name ?? "",
      sj: s.surat_jalan,
      farm: s.cage.farm.code,
      petak: s.cage.code,
      cs: s.destination_cold_storage.code,
      sent: s.sent_count,
      sentKg: s.sent_weight_kg,
      received: s.received_count ?? "",
      receivedKg: s.received_weight_kg ?? "",
      diff: s.diff_count ?? "",
      avg: s.avg_weight_gr ? Math.round(s.avg_weight_gr) : "",
      dead: s.dead_count ?? "",
      mortalityPct: s.mortality_pct ? Number(s.mortality_pct.toFixed(2)) : "",
      status: s.status,
      reason: s.reason ?? "",
    });
  });

  const totalRow = sheet.addRow({
    rit: "",
    kode: "",
    plate: "",
    driver: "",
    kenek: "",
    sj: "",
    farm: "",
    petak: "Total",
    cs: "",
    sent: totals.sent,
    sentKg: "",
    received: totals.received,
    receivedKg: Number(totals.weight.toFixed(1)),
    diff: totals.diff,
    avg: Math.round(totals.avgWeight),
    dead: totals.dead,
    mortalityPct: Number(totals.mortalityPct.toFixed(2)),
    status: "",
    reason: "",
  });
  totalRow.font = { bold: true };

  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="laporan-${filters.from}-${filters.to}.xlsx"`,
    },
  });
}
