"use client";

import { useMemo, useState } from "react";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
  type SortingState,
} from "@tanstack/react-table";
import type { ShipmentWithRelations } from "@/types/database";
import { formatNumber, diffPct, TOLERANCE_PCT } from "@/lib/calc";
import { DeviationBar } from "@/components/DeviationBar";

const columnHelper = createColumnHelper<ShipmentWithRelations>();
const UNITS = ["", "", "", "", "", "ekor", "", "ekor", "kg", "ekor", "− / +", "gr", "ekor · %"];

export function ShipmentTable({ shipments }: { shipments: ShipmentWithRelations[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const maxAbsDiff = useMemo(() => {
    const diffs = shipments.filter((s) => s.diff_count !== null).map((s) => Math.abs(s.diff_count!));
    return diffs.length ? Math.max(...diffs) : 0;
  }, [shipments]);

  const totals = useMemo(() => {
    const t = shipments.reduce(
      (acc, s) => ({
        sent: acc.sent + s.sent_count,
        received: acc.received + (s.received_count ?? 0),
        weight: acc.weight + (s.received_weight_kg ?? 0),
        dead: acc.dead + (s.dead_count ?? 0),
      }),
      { sent: 0, received: 0, weight: 0, dead: 0 }
    );
    const diff = t.received - t.sent;
    const avg = t.received === 0 ? 0 : (t.weight * 1000) / t.received;
    const mortality = t.received === 0 ? 0 : (t.dead / t.received) * 100;
    return { ...t, diff, avg, mortality };
  }, [shipments]);

  const columns = useMemo(
    () => [
      columnHelper.group({
        id: "sending",
        header: "Sending by farm",
        columns: [
          columnHelper.display({
            id: "rit",
            header: "Rit",
            cell: (info) => <span className="text-text-2 font-mono">{info.row.index + 1}</span>,
          }),
          columnHelper.accessor((s) => s.vehicle.code, {
            id: "kode",
            header: "Kode",
            cell: (info) => (
              <span className="font-mono text-[13px] border border-border rounded px-1.5 py-px text-text-2">
                {info.getValue()}
              </span>
            ),
          }),
          columnHelper.accessor((s) => s.vehicle.plate_number, {
            id: "plate",
            header: "No. polisi",
            cell: (info) => <span className="text-text-2">{info.getValue()}</span>,
          }),
          columnHelper.display({
            id: "driver",
            header: "Sopir / kernet",
            enableSorting: false,
            cell: (info) =>
              `${info.row.original.driver_name}${info.row.original.kenek_name ? ` / ${info.row.original.kenek_name}` : " / –"}`,
          }),
          columnHelper.accessor("surat_jalan", {
            header: "Surat jalan",
            cell: (info) => <span className="font-mono">{info.getValue()}</span>,
          }),
          columnHelper.accessor("sent_count", {
            header: "Dikirim",
            cell: (info) => <span className="font-mono tabular">{formatNumber(info.getValue())}</span>,
          }),
        ],
      }),
      columnHelper.group({
        id: "receiving",
        header: "Receiving by cold storage",
        columns: [
          columnHelper.accessor((s) => s.cage.code, {
            id: "petak",
            header: "Petak",
            cell: (info) => <span className="font-mono">{info.getValue()}</span>,
          }),
          columnHelper.accessor("received_count", {
            header: "Diterima",
            cell: (info) => (
              <span className="font-mono tabular">
                {info.getValue() !== null ? formatNumber(info.getValue()!) : "—"}
              </span>
            ),
          }),
          columnHelper.accessor("received_weight_kg", {
            header: "Bobot",
            cell: (info) => (
              <span className="font-mono tabular">
                {info.getValue() !== null ? formatNumber(info.getValue()!, 1) : "—"}
              </span>
            ),
          }),
          columnHelper.accessor("diff_count", {
            header: "Selisih",
            cell: (info) => {
              const s = info.row.original;
              const diff = info.getValue();
              if (diff === null) return "—";
              const pct = diffPct(s.sent_count, diff);
              return (
                <span className="font-mono tabular">
                  {diff > 0 ? "+" : ""}
                  {formatNumber(diff)}
                  {diff > 0 ? (
                    <span className="inline-block font-mono text-[13px] px-1.5 rounded ml-2 bg-terracotta-soft text-terracotta border border-terracotta">
                      cek
                    </span>
                  ) : pct > TOLERANCE_PCT ? (
                    <span className="inline-block font-mono text-[13px] px-1.5 rounded ml-2 bg-gold-soft text-[#7A5F1E] border border-accent">
                      {pct.toFixed(1)}%
                    </span>
                  ) : null}
                </span>
              );
            },
          }),
          columnHelper.display({
            id: "deviasi",
            header: "Deviasi",
            enableSorting: false,
            cell: (info) =>
              info.row.original.diff_count !== null ? (
                <DeviationBar diff={info.row.original.diff_count} maxAbsDiff={maxAbsDiff} />
              ) : null,
          }),
          columnHelper.accessor("avg_weight_gr", {
            header: "Rata-rata",
            cell: (info) => (
              <span className="font-mono tabular">
                {info.getValue() !== null ? formatNumber(info.getValue()!, 0) : "—"}
              </span>
            ),
          }),
          columnHelper.accessor("dead_count", {
            header: "Mati",
            cell: (info) => {
              const s = info.row.original;
              return info.getValue() !== null ? (
                <span className="font-mono tabular">
                  {formatNumber(info.getValue()!)} <span className="text-text-2">{(s.mortality_pct ?? 0).toFixed(2)}%</span>
                </span>
              ) : (
                "—"
              );
            },
          }),
        ],
      }),
    ],
    [maxAbsDiff]
  );

  const table = useReactTable({
    data: shipments,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const leafColumns = table.getAllLeafColumns();

  return (
    <div className="bg-surface border border-border rounded-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="border-collapse w-full min-w-[1000px]">
          <thead>
            {table.getHeaderGroups().map((headerGroup, groupIndex) => (
              <tr key={headerGroup.id} className={groupIndex === 0 ? "" : "bg-primary"}>
                {headerGroup.headers.map((header) => {
                  const sortDirection = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      colSpan={header.colSpan}
                      onClick={header.column.getToggleSortingHandler()}
                      className={`px-3 text-left whitespace-nowrap text-[13px] font-medium uppercase text-bg ${
                        groupIndex === 0
                          ? "bg-[#22394F] tracking-[.14em] py-2.5"
                          : "bg-primary tracking-[.08em] py-2.5"
                      } ${header.column.getCanSort() ? "cursor-pointer select-none" : ""} ${
                        groupIndex === 0 && header.index > 0 ? "border-l border-bg" : ""
                      }`}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      {sortDirection === "asc" ? " ↑" : sortDirection === "desc" ? " ↓" : ""}
                    </th>
                  );
                })}
              </tr>
            ))}
            <tr className="bg-[#3B5C7E] text-[#D8DFE7] font-mono text-[13px]">
              {leafColumns.map((col, i) => (
                <th key={col.id} className="px-3 py-1 font-normal">{UNITS[i] ?? ""}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row) => {
              const s = row.original;
              const flagged =
                s.diff_count !== null && (s.diff_count > 0 || diffPct(s.sent_count, s.diff_count) > TOLERANCE_PCT);
              return (
                <tr key={row.id} className={flagged ? "bg-gold-soft" : ""}>
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-3 py-2 border-b border-border text-[13px] whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={5} className="bg-bg border-t border-primary px-3 py-3 font-medium text-[13px] tracking-[.1em] uppercase">
                Total {shipments.length} rit
              </td>
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">{formatNumber(totals.sent)}</td>
              <td className="bg-bg border-t border-primary px-3 py-3" />
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">{formatNumber(totals.received)}</td>
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">{formatNumber(totals.weight, 1)}</td>
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">{formatNumber(totals.diff)}</td>
              <td className="bg-bg border-t border-primary px-3 py-3" />
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">{formatNumber(totals.avg, 0)}</td>
              <td className="bg-bg border-t border-primary px-3 py-3 text-right font-mono tabular">
                {formatNumber(totals.dead)} · {totals.mortality.toFixed(2)}%
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
