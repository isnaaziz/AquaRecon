import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { createVehicle } from "@/app/actions/master";
import { MasterTabs } from "@/components/MasterTabs";
import { PlusIcon } from "@/components/icons";
import { FormField } from "@/components/FormField";
import { FormCard } from "@/components/FormCard";
import { EditLink } from "@/components/EditLink";

export default async function VehiclesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const profile = await requireEditor();
  const supabase = await createClient();
  const { data: vehicles } = await supabase.from("vehicles").select("*").order("code");

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Master data</h2>
        <p className="text-[13px] text-text-2 mt-2">Farm, petak jaring, kendaraan, dan cold storage.</p>
      </div>

      <MasterTabs showUsers={isAdmin(profile.role)} />

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <p className="text-[13px] text-text-2 mb-6 max-w-[64ch]">
        Kendaraan baru juga otomatis tersimpan saat petugas farm mengisi kode armada di halaman
        Input kirim. Halaman ini untuk merapikan data plat nomor yang salah ketik atau berganti.
      </p>

      <div className="grid md:grid-cols-[5fr_7fr] gap-8 items-start">
        <FormCard icon={<PlusIcon />} title="Tambah kendaraan">
          <form action={createVehicle} className="space-y-4">
            <FormField label="Kode armada">
              <input name="code" required placeholder="mis. L 1" className="w-full text-left" />
            </FormField>
            <FormField label="No. polisi">
              <input name="plate_number" required placeholder="mis. AA 1830 FD" className="w-full text-left" />
            </FormField>
            <button
              type="submit"
              className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
            >
              Simpan
            </button>
          </form>
        </FormCard>

        <div className="bg-surface border border-border rounded-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Daftar kendaraan</h3>
            <span className="text-[13px] text-text-2">{vehicles?.length ?? 0} entri</span>
          </div>
          <div className="divide-y divide-border">
            {(vehicles ?? []).map((v) => (
              <div key={v.id} className="px-6 py-3 flex items-center justify-between text-[13px] hover:bg-bg transition-colors">
                <div>
                  <span className="font-mono font-semibold border border-border rounded px-1.5 py-px text-text-2 mr-3">{v.code}</span>
                  {v.plate_number}
                </div>
                <EditLink href={`/master/vehicles/${v.id}`} />
              </div>
            ))}
            {(vehicles ?? []).length === 0 ? (
              <p className="px-6 py-6 text-[13px] text-text-2">Belum ada kendaraan.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
