import { FormField } from "@/components/FormField";
import type { Cage, ColdStorage, Farm, Shipment, Vehicle } from "@/types/database";

export function ShipmentForm({
  action,
  cages,
  vehicles,
  coldStorages,
  defaultValues,
  submitLabel,
}: {
  action: (formData: FormData) => void;
  cages: (Cage & { farm: Farm })[];
  vehicles: Vehicle[];
  coldStorages: ColdStorage[];
  defaultValues?: Shipment & { vehicle: Vehicle };
  submitLabel: string;
}) {
  const departedAtLocal = defaultValues
    ? new Date(defaultValues.departed_at).toISOString().slice(0, 16)
    : undefined;

  return (
    <form action={action} className="space-y-4">
      <FormField label="Nomor surat jalan">
        <input name="surat_jalan" required defaultValue={defaultValues?.surat_jalan} className="w-full text-left" />
      </FormField>
      <FormField label="Petak jaring">
        <select
          name="cage_id"
          required
          defaultValue={defaultValues?.cage_id}
          className="w-full text-left"
        >
          {cages.map((c) => (
            <option key={c.id} value={c.id}>{c.farm.code} · {c.code}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Kendaraan">
        <select
          name="vehicle_id"
          required
          defaultValue={defaultValues?.vehicle_id}
          className="w-full text-left"
        >
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>{v.code} · {v.plate_number}</option>
          ))}
        </select>
      </FormField>
      <FormField label="Sopir">
        <input name="driver_name" required defaultValue={defaultValues?.driver_name} className="w-full text-left" />
      </FormField>
      <FormField label="Kernet">
        <input name="kenek_name" defaultValue={defaultValues?.kenek_name ?? ""} className="w-full text-left" />
      </FormField>
      <FormField label="Ekor dimuat">
        <input name="sent_count" type="number" required defaultValue={defaultValues?.sent_count} />
      </FormField>
      <FormField label="Bobot muat, kg">
        <input name="sent_weight_kg" type="number" step="0.1" required defaultValue={defaultValues?.sent_weight_kg} />
      </FormField>
      <FormField label="Berangkat">
        <input
          name="departed_at"
          type="datetime-local"
          required
          defaultValue={departedAtLocal}
          className="w-full text-left"
        />
      </FormField>
      <FormField label="Tujuan cold storage">
        <select
          name="destination_cold_storage_id"
          required
          defaultValue={defaultValues?.destination_cold_storage_id}
          className="w-full text-left"
        >
          {coldStorages.map((cs) => (
            <option key={cs.id} value={cs.id}>{cs.code} · {cs.name}</option>
          ))}
        </select>
      </FormField>

      <button
        type="submit"
        className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
      >
        {submitLabel}
      </button>
    </form>
  );
}