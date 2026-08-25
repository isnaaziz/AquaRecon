import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { createUser } from "@/app/actions/users";
import { MasterTabs } from "@/components/MasterTabs";
import { PlusIcon } from "@/components/icons";
import { FormField } from "@/components/FormField";
import { FormCard } from "@/components/FormCard";
import { EditLink } from "@/components/EditLink";

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: "user", label: "User — lihat saja" },
  { value: "supervisor", label: "Supervisor — CRUD penuh" },
  { value: "manager", label: "Manager — CRUD penuh" },
  { value: "admin", label: "Admin — CRUD penuh + kelola user" },
];

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  await requireAdmin();
  const admin = createAdminClient();
  const { data: users } = await admin.from("profiles").select("*").order("email");

  return (
    <div>
      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Master data</h2>
        <p className="text-[13px] text-text-2 mt-2">Farm, petak jaring, kendaraan, dan cold storage.</p>
      </div>

      <MasterTabs showUsers />

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="grid md:grid-cols-[5fr_7fr] gap-8 items-start">
        <FormCard icon={<PlusIcon />} title="Tambah user">
          <form action={createUser} className="space-y-4">
            <FormField label="Nama lengkap">
              <input name="full_name" required className="w-full text-left" />
            </FormField>
            <FormField label="Email">
              <input name="email" type="email" required className="w-full text-left" />
            </FormField>
            <FormField label="Kata sandi">
              <input name="password" type="password" required minLength={6} className="w-full text-left" />
            </FormField>
            <FormField label="Role">
              <select name="role" required defaultValue="user" className="w-full text-left">
                {ROLE_OPTIONS.map((r) => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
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
            <h3 className="font-display text-lg font-bold">Daftar user</h3>
            <span className="text-[13px] text-text-2">{users?.length ?? 0} entri</span>
          </div>
          <div className="divide-y divide-border">
            {(users ?? []).map((u) => (
              <div key={u.id} className="px-6 py-3 flex items-center justify-between text-[13px] hover:bg-bg transition-colors">
                <div>
                  <div className="font-medium">{u.full_name}</div>
                  <div className="text-text-2 font-mono">{u.email}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[12px] uppercase tracking-wide border border-border rounded-full px-2.5 py-1 text-text-2">
                    {u.role}
                  </span>
                  <EditLink href={`/master/users/${u.id}`} />
                </div>
              </div>
            ))}
            {(users ?? []).length === 0 ? (
              <p className="px-6 py-6 text-[13px] text-text-2">Belum ada user.</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
