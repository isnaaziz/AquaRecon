import { FormField } from "@/components/FormField";
import type { ColdStorage, Farm } from "@/types/database";

const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "Semua status" },
  { value: "sent", label: "Menunggu terima" },
  { value: "received", label: "Menunggu verifikasi" },
  { value: "verified", label: "Terverifikasi" },
];

export function ReportFilters({
  from,
  to,
  farmId,
  coldStorageId,
  status,
  farms,
  coldStorages,
}: {
  from: string;
  to: string;
  farmId: string;
  coldStorageId: string;
  status: string;
  farms: Farm[];
  coldStorages: ColdStorage[];
}) {
  return (
    <form
      method="get"
      className="bg-surface border border-border rounded-card p-5 mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5 items-end"
    >
      <FormField label="Dari tanggal">
        <input type="date" name="from" defaultValue={from} className="w-full text-left" />
      </FormField>
      <FormField label="Sampai tanggal">
        <input type="date" name="to" defaultValue={to} className="w-full text-left" />
      </FormField>
      <FormField label="Farm">
        <select name="farm_id" defaultValue={farmId} className="w-full text-left">
          <option value="">Semua farm</option>
          {farms.map((f) => (
            <option key={f.id} value={f.id}>{f.code} · {f.name}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Cold storage">
        <select name="cold_storage_id" defaultValue={coldStorageId} className="w-full text-left">
          <option value="">Semua cold storage</option>
          {coldStorages.map((cs) => (
            <option key={cs.id} value={cs.id}>{cs.code} · {cs.name}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Status">
        <select name="status" defaultValue={status} className="w-full text-left">
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </FormField>

      <div className="sm:col-span-2 lg:col-span-5 flex items-center gap-4">
        <button
          type="submit"
          className="text-[13px] font-medium tracking-[.1em] uppercase px-6 py-2.5 rounded bg-primary text-bg border border-primary"
        >
          Terapkan filter
        </button>
        <a href="/report" className="text-[13px] underline text-text-2">
          Reset
        </a>
      </div>
    </form>
  );
}