import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateUser, deleteUser } from "@/app/actions/users";
import { DeleteButton } from "@/components/DeleteButton";
import { FormField } from "@/components/FormField";
import { ArrowLeftIcon } from "@/components/icons";

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: "user", label: "User — lihat saja" },
  { value: "supervisor", label: "Supervisor — CRUD penuh" },
  { value: "manager", label: "Manager — CRUD penuh" },
  { value: "admin", label: "Admin — CRUD penuh + kelola user" },
];

export default async function EditUserPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  const actor = await requireAdmin();
  const admin = createAdminClient();
  const { data: user } = await admin.from("profiles").select("*").eq("id", id).single();

  if (!user) notFound();

  const updateUserWithId = updateUser.bind(null, id);
  const deleteUserWithId = deleteUser.bind(null, id);
  const isSelf = actor.id === user.id;

  return (
    <div className="max-w-lg">
      <Link href="/master/users" className="flex items-center gap-1.5 text-[13px] text-text-2 mb-6">
        <ArrowLeftIcon /> Kembali ke daftar user
      </Link>

      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Ubah user</h2>
        <p className="text-[13px] text-text-2 mt-2">{user.email}</p>
      </div>

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="bg-surface border border-border rounded-card p-6">
        <form action={updateUserWithId} className="space-y-4">
          <FormField label="Nama lengkap">
            <input name="full_name" required defaultValue={user.full_name} className="w-full text-left" />
          </FormField>
          <FormField label="Role">
            <select name="role" required defaultValue={user.role} className="w-full text-left">
              {ROLE_OPTIONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </FormField>
          <FormField label="Kata sandi baru">
            <input name="password" type="password" minLength={6} placeholder="Kosongkan jika tidak diubah" className="w-full text-left" />
          </FormField>
          <button
            type="submit"
            className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
          >
            Simpan perubahan
          </button>
        </form>

        {!isSelf ? (
          <div className="mt-6 pt-6 border-t border-border">
            <DeleteButton
              action={deleteUserWithId}
              confirmText={`Hapus user ${user.email}? Tindakan ini tidak bisa dibatalkan.`}
            />
          </div>
        ) : (
          <p className="mt-6 pt-6 border-t border-border text-[13px] text-text-2">
            Tidak bisa menghapus akun sendiri.
          </p>
        )}
      </div>
    </div>
  );
}
