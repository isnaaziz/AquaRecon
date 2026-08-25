import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { isAdmin } from "@/lib/roles";
import { createCage } from "@/app/actions/master";
import { MasterTabs } from "@/components/MasterTabs";
import { PlusIcon } from "@/components/icons";
import { FormField } from "@/components/FormField";
import { FormCard } from "@/components/FormCard";
import { EditLink } from "@/components/EditLink";
import type { Cage, Farm } from "@/types/database";

export default async function CagesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const profile = await requireEditor();
  const supabase = await createClient();
  const [{ data: cages }, { data: farms }] = await Promise.all([
    supabase.from("cages").select("*, farm:farms(*)").order("code"),
    supabase.from("farms").select("*").order("code"),
  ]);

  const rows = (cages ?? []) as unknown as (Cage & { farm: Farm })[];

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Master data</h2>
        <p className="text-[13px] text-text-2 mt-2">Farm, petak jaring, kendaraan, dan cold storage.</p>
      </div>

      <MasterTabs showUsers={isAdmin(profile.role)} />

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="grid md:grid-cols-[5fr_7fr] gap-8 items-start">
        <FormCard icon={<PlusIcon />} title="Tambah petak jaring">
          {(farms ?? []).length === 0 ? (
            <p className="text-[13px] text-text-2">Tambahkan farm terlebih dulu.</p>
          ) : (
            <form action={createCage} className="space-y-4">
              <FormField label="Farm">
                <select name="farm_id" required className="w-full text-left">
                  {(farms ?? []).map((f) => (
                    <option key={f.id} value={f.id}>{f.code} · {f.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Kode petak">
                <input name="code" required placeholder="mis. WDLCC153" className="w-full text-left" />
              </FormField>
              <button
                type="submit"
                className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
              >
                Simpan
              </button>
            </form>
          )}
        </FormCard>

        <div className="bg-surface border border-border rounded-card overflow-hidden">
          <div className="px-6 py-4 border-b border-border flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">Daftar petak jaring</h3>
            <span className="text-[13px] text-text-2">{rows.length} entri</span>
          </div>
          <div className="divide-y divide-border">
            {rows.map((c) => (
              <div key={c.id} className="px-6 py-3 flex items-center justify-between text-[13px] hover:bg-bg transition-colors">
                <div>
                  <span className="font-mono font-semibold border border-border rounded px-1.5 py-px text-text-2 mr-3">{c.code}</span>
                  <span className="text-text-2">{c.farm.code} · {c.farm.name}</span>
                </div>
                <EditLink href={`/master/cages/${c.id}`} />
              </div>
            ))}
            {rows.length === 0 ? (
              <p className="px-6 py-6 text-[13px] text-text-2">Belum ada petak jaring.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
