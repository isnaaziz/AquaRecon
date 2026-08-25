"use client";

import { useState } from "react";
import { formatNumber, diffPct, receiveWarning } from "@/lib/calc";
import { Notice } from "@/components/Notice";

export function ReceiveForm({
  action,
  sentCount,
  sentWeightKg,
  initialReceivedCount,
  initialReceivedWeightKg,
  initialDeadCount = 0,
  initialDeadWeightKg = 0,
  initialReason = "",
  submitLabel = "Simpan penerimaan",
}: {
  action: (formData: FormData) => void;
  sentCount: number;
  sentWeightKg: number;
  initialReceivedCount?: number;
  initialReceivedWeightKg?: number;
  initialDeadCount?: number;
  initialDeadWeightKg?: number;
  initialReason?: string;
  submitLabel?: string;
}) {
  const [receivedCount, setReceivedCount] = useState(initialReceivedCount ?? sentCount);
  const [receivedWeightKg, setReceivedWeightKg] = useState(initialReceivedWeightKg ?? sentWeightKg);
  const [deadCount, setDeadCount] = useState(initialDeadCount);
  const [deadWeightKg, setDeadWeightKg] = useState(initialDeadWeightKg);

  const diff = receivedCount - sentCount;
  const pct = diffPct(sentCount, diff);
  const shrinkage = sentWeightKg - receivedWeightKg;
  const avgWeight = receivedCount ? (receivedWeightKg * 1000) / receivedCount : 0;
  const mortalityPct = receivedCount ? (deadCount / receivedCount) * 100 : 0;
  const warning = receiveWarning(sentCount, receivedCount, mortalityPct);

  return (
    <form action={action} className="space-y-4">
      <Field label="Ekor terhitung">
        <input
          name="received_count"
          type="number"
          required
          className="w-[140px] text-right"
          value={receivedCount}
          onChange={(e) => setReceivedCount(Number(e.target.value))}
        />
      </Field>
      <Field label="Bobot timbang, kg">
        <input
          name="received_weight_kg"
          type="number"
          step="0.1"
          required
          className="w-[140px] text-right"
          value={receivedWeightKg}
          onChange={(e) => setReceivedWeightKg(Number(e.target.value))}
        />
      </Field>
      <Field label="Ikan mati, ekor">
        <input
          name="dead_count"
          type="number"
          required
          className="w-[140px] text-right"
          value={deadCount}
          onChange={(e) => setDeadCount(Number(e.target.value))}
        />
      </Field>
      <Field label="Bobot ikan mati, kg">
        <input
          name="dead_weight_kg"
          type="number"
          step="0.1"
          required
          className="w-[140px] text-right"
          value={deadWeightKg}
          onChange={(e) => setDeadWeightKg(Number(e.target.value))}
        />
      </Field>

      <div className="mt-6 border border-border rounded-card p-5 space-y-2 font-mono text-base tabular">
        <Row label="Selisih ekor" value={`${diff > 0 ? "+" : ""}${formatNumber(diff)} ekor · ${pct.toFixed(2)}%`} />
        <Row label="Susut bobot" value={`${formatNumber(shrinkage, 1)} kg · ${sentWeightKg === 0 ? "0.00" : ((shrinkage / sentWeightKg) * 100).toFixed(2)}%`} />
        <Row label="Rata-rata bobot" value={`${formatNumber(avgWeight, 0)} gr`} />
        <Row label="Mortalitas" value={`${formatNumber(deadCount)} ekor · ${mortalityPct.toFixed(2)}%`} />
      </div>

      <Notice warning={warning}>
        <textarea
          name="reason"
          rows={2}
          required={warning !== null}
          defaultValue={initialReason}
          placeholder="Alasan selisih, wajib diisi sebelum disimpan"
          className="w-full mt-3 font-body text-[13px]"
        />
      </Notice>

      <button
        type="submit"
        className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
      >
        {submitLabel}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between items-baseline gap-4 py-3 border-b border-border">
      <label className="text-[13px] font-medium text-text-2">{label}</label>
      {children}
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="font-body text-[13px] font-medium text-text-2">{label}</span>
      <b>{value}</b>
    </div>
  );
}
