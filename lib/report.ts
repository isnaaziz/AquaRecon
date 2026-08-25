import { createClient } from "@/lib/supabase/server";
import type { ShipmentStatus, ShipmentWithRelations } from "@/types/database";

export interface ReportFilters {
  from: string;
  to: string;
  farmId: string;
  coldStorageId: string;
  status: string;
}

export function parseReportFilters(raw: Record<string, string | undefined>): ReportFilters {
  const today = new Date().toISOString().slice(0, 10);
  return {
    from: raw.from || today,
    to: raw.to || today,
    farmId: raw.farm_id || "",
    coldStorageId: raw.cold_storage_id || "",
    status: raw.status || "all",
  };
}

export function reportFiltersToQueryString(filters: ReportFilters): string {
  const params = new URLSearchParams();
  params.set("from", filters.from);
  params.set("to", filters.to);
  if (filters.farmId) params.set("farm_id", filters.farmId);
  if (filters.coldStorageId) params.set("cold_storage_id", filters.coldStorageId);
  if (filters.status !== "all") params.set("status", filters.status);
  return params.toString();
}

export async function fetchReportShipments(filters: ReportFilters): Promise<ShipmentWithRelations[]> {
  const supabase = await createClient();

  let query = supabase
    .from("shipments")
    .select("*, cage:cages!inner(*, farm:farms(*)), vehicle:vehicles(*), destination_cold_storage:cold_storages(*)")
    .gte("departed_at", `${filters.from}T00:00:00`)
    .lte("departed_at", `${filters.to}T23:59:59`)
    .order("departed_at", { ascending: true });

  if (filters.farmId) query = query.eq("cage.farm_id", filters.farmId);
  if (filters.coldStorageId) query = query.eq("destination_cold_storage_id", filters.coldStorageId);
  if (filters.status !== "all") query = query.eq("status", filters.status as ShipmentStatus);

  const { data } = await query;
  return (data ?? []) as unknown as ShipmentWithRelations[];
}

export interface ReportTotals {
  sent: number;
  received: number;
  weight: number;
  dead: number;
  diff: number;
  avgWeight: number;
  mortalityPct: number;
  flaggedCount: number;
}

export function computeReportTotals(shipments: ShipmentWithRelations[]): ReportTotals {
  const sent = shipments.reduce((sum, s) => sum + s.sent_count, 0);
  const received = shipments.reduce((sum, s) => sum + (s.received_count ?? 0), 0);
  const weight = shipments.reduce((sum, s) => sum + (s.received_weight_kg ?? 0), 0);
  const dead = shipments.reduce((sum, s) => sum + (s.dead_count ?? 0), 0);
  const diff = received - sent;
  const avgWeight = received === 0 ? 0 : (weight * 1000) / received;
  const mortalityPct = received === 0 ? 0 : (dead / received) * 100;
  const flaggedCount = shipments.filter((s) => {
    if (s.diff_count === null) return false;
    const pct = s.sent_count === 0 ? 0 : (Math.abs(s.diff_count) / s.sent_count) * 100;
    return s.diff_count > 0 || pct > 5;
  }).length;

  return { sent, received, weight, dead, diff, avgWeight, mortalityPct, flaggedCount };
}
