import { NextRequest, NextResponse } from "next/server";
import {
  Document,
  Packer,
  Paragraph,
  Table,
  TableRow,
  TableCell,
  TextRun,
  HeadingLevel,
  WidthType,
  AlignmentType,
} from "docx";
import { parseReportFilters, fetchReportShipments, computeReportTotals } from "@/lib/report";
import { formatNumber } from "@/lib/calc";

export const runtime = "nodejs";

const HEADERS = [
  "Rit",
  "Kode",
  "Surat Jalan",
  "Farm · Petak",
  "Cold Storage",
  "Dikirim",
  "Diterima",
  "Selisih",
  "Rata-rata",
  "Mati",
  "Status",
];

function headerCell(text: string) {
  return new TableCell({
    width: { size: 100 / HEADERS.length, type: WidthType.PERCENTAGE },
    children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
  });
}

function cell(text: string) {
  return new TableCell({
    children: [new Paragraph(text)],
  });
}

export async function GET(request: NextRequest) {
  const filters = parseReportFilters(Object.fromEntries(request.nextUrl.searchParams));
  const shipments = await fetchReportShipments(filters);
  const totals = computeReportTotals(shipments);

  const rangeLabel = filters.from === filters.to ? `Tanggal ${filters.from}` : `${filters.from} sampai ${filters.to}`;

  const rows = [
    new TableRow({ children: HEADERS.map(headerCell) }),
    ...shipments.map(
      (s, i) =>
        new TableRow({
          children: [
            cell(String(i + 1)),
            cell(s.vehicle.code),
            cell(s.surat_jalan),
            cell(`${s.cage.farm.code} · ${s.cage.code}`),
            cell(s.destination_cold_storage.code),
            cell(`${formatNumber(s.sent_count)} ekor`),
            cell(s.received_count !== null ? `${formatNumber(s.received_count)} ekor` : "—"),
            cell(s.diff_count !== null ? formatNumber(s.diff_count) : "—"),
            cell(s.avg_weight_gr !== null ? `${formatNumber(s.avg_weight_gr, 0)} gr` : "—"),
            cell(s.dead_count !== null ? formatNumber(s.dead_count) : "—"),
            cell(s.status),
          ],
        })
    ),
  ];

  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: "Laporan Rekonsiliasi Muatan Ikan Hidup", heading: HeadingLevel.HEADING_1 }),
          new Paragraph({ text: rangeLabel, spacing: { after: 200 } }),
          new Paragraph({
            children: [
              new TextRun({
                text: `Total ${shipments.length} rit · dikirim ${formatNumber(totals.sent)} ekor · diterima ${formatNumber(totals.received)} ekor · selisih ${formatNumber(totals.diff)} ekor · mortalitas ${totals.mortalityPct.toFixed(2)}%`,
              }),
            ],
            spacing: { after: 300 },
          }),
          new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows }),
          new Paragraph({
            text: "Kolom selisih, rata-rata bobot, dan persen mortalitas dihitung otomatis oleh database.",
            spacing: { before: 300 },
            alignment: AlignmentType.LEFT,
          }),
        ],
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="laporan-${filters.from}-${filters.to}.docx"`,
    },
  });
}
