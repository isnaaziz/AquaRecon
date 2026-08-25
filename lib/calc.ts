export const TOLERANCE_PCT = 5;
export const MORTALITY_WARN_PCT = 3;

export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function diffPct(sentCount: number, diffCount: number): number {
  return sentCount === 0 ? 0 : (Math.abs(diffCount) / sentCount) * 100;
}

export function isFlagged(sentCount: number, diffCount: number): boolean {
  return diffCount > 0 || diffPct(sentCount, diffCount) > TOLERANCE_PCT;
}

export function requiresVerification(sentCount: number, diffCount: number, mortalityPct: number): boolean {
  return isFlagged(sentCount, diffCount) || mortalityPct > MORTALITY_WARN_PCT;
}

export interface ReceiveWarning {
  title: string;
  body: string;
  stop: boolean;
}

export function receiveWarning(
  sentCount: number,
  receivedCount: number,
  mortalityPct: number
): ReceiveWarning | null {
  const diff = receivedCount - sentCount;
  const pct = diffPct(sentCount, diff);

  if (diff > 0) {
    return {
      stop: true,
      title: "Diterima lebih banyak daripada dikirim",
      body: `Selisih +${formatNumber(diff)} ekor. Ikan tidak bertambah di perjalanan, jadi salah satu hitungan keliru. Hitung ulang, lalu tulis alasannya.`,
    };
  }

  if (pct > TOLERANCE_PCT) {
    return {
      stop: false,
      title: "Selisih di luar toleransi",
      body: `Kurang ${formatNumber(-diff)} ekor, ${pct.toFixed(2)} persen dari ${TOLERANCE_PCT} persen yang diizinkan. Surat jalan tertahan di status received sampai supervisor memverifikasi.`,
    };
  }

  if (mortalityPct > MORTALITY_WARN_PCT) {
    return {
      stop: false,
      title: "Mortalitas tinggi",
      body: `${mortalityPct.toFixed(2)} persen melewati ambang ${MORTALITY_WARN_PCT} persen. Supervisor dan pengelola petak menerima notifikasi.`,
    };
  }

  return null;
}

export interface AggregateRow {
  key: string;
  weightGr: number;
  mortalityPct: number;
  shrinkagePct: number;
}

export function aggregateByGroup<T>(
  rows: T[],
  getKey: (row: T) => string,
  getReceivedCount: (row: T) => number,
  getReceivedWeightKg: (row: T) => number,
  getDeadCount: (row: T) => number,
  getSentCount: (row: T) => number
): AggregateRow[] {
  const groups = new Map<string, { f: number; kg: number; mo: number; d: number; s: number }>();

  rows.forEach((row) => {
    const key = getKey(row);
    const entry = groups.get(key) ?? { f: 0, kg: 0, mo: 0, d: 0, s: 0 };
    entry.f += getReceivedCount(row);
    entry.kg += getReceivedWeightKg(row);
    entry.mo += getDeadCount(row);
    entry.d += getReceivedCount(row) - getSentCount(row);
    entry.s += getSentCount(row);
    groups.set(key, entry);
  });

  return Array.from(groups.entries()).map(([key, v]) => ({
    key,
    weightGr: v.f === 0 ? 0 : (v.kg * 1000) / v.f,
    mortalityPct: v.f === 0 ? 0 : (v.mo / v.f) * 100,
    shrinkagePct: v.s === 0 ? 0 : (v.d / v.s) * 100,
  }));
}
