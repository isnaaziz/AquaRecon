import Link from "next/link";
import { PencilIcon } from "@/components/icons";

export function EditLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-1.5 text-[12px] font-semibold uppercase tracking-wide px-3 py-1.5 rounded-full bg-indigo-soft text-primary hover:bg-primary hover:text-bg transition-colors"
    >
      <PencilIcon /> Ubah
    </Link>
  );
}
