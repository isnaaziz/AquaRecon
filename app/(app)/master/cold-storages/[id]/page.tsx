import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireEditor } from "@/lib/auth";
import { updateColdStorage, deleteColdStorage } from "@/app/actions/master";
import { DeleteButton } from "@/components/DeleteButton";
import { ArrowLeftIcon } from "@/components/icons";
import { FormField } from "@/components/FormField";

export default async function EditColdStoragePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;
  await requireEditor();
  const supabase = await createClient();
  const { data: coldStorage } = await supabase.from("cold_storages").select("*").eq("id", id).single();

  if (!coldStorage) notFound();

  const updateColdStorageWithId = updateColdStorage.bind(null, id);
  const deleteColdStorageWithId = deleteColdStorage.bind(null, id);

  return (
    <div className="max-w-lg">
      <Link href="/master/cold-storages" className="flex items-center gap-1.5 text-[13px] text-text-2 mb-6">
        <ArrowLeftIcon /> Kembali ke daftar cold storage
      </Link>

      <div className="pb-4 border-b border-border mb-8">
        <h2 className="font-display text-4xl leading-tight font-bold">Ubah cold storage</h2>
      </div>

      {error ? <p className="text-[13px] text-terracotta mb-4">{error}</p> : null}

      <div className="bg-surface border border-border rounded-card p-6">
        <form action={updateColdStorageWithId} className="space-y-4">
          <FormField label="Kode">
            <input name="code" required defaultValue={coldStorage.code} className="w-full text-left" />
          </FormField>
          <FormField label="Nama">
            <input name="name" required defaultValue={coldStorage.name} className="w-full text-left" />
          </FormField>
          <button
            type="submit"
            className="w-full mt-2 text-[13px] font-medium tracking-[.1em] uppercase py-3 rounded-lg bg-primary text-bg border border-primary hover:bg-[#22394F] transition-colors"
          >
            Simpan perubahan
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-border">
          <DeleteButton
            action={deleteColdStorageWithId}
            confirmText={`Hapus cold storage ${coldStorage.code}? Tindakan ini tidak bisa dibatalkan.`}
          />
        </div>
      </div>
    </div>
  );
}