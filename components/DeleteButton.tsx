"use client";

import { TrashIcon } from "@/components/icons";

export function DeleteButton({ action, confirmText }: { action: () => void; confirmText: string }) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(confirmText)) e.preventDefault();
      }}
    >
      <button
        type="submit"
        className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wide px-4 py-2.5 rounded-lg bg-terracotta-soft text-terracotta hover:bg-terracotta hover:text-bg transition-colors"
      >
        <TrashIcon /> Hapus
      </button>
    </form>
  );
}
