"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/master/farms", label: "Farm" },
  { href: "/master/cages", label: "Petak jaring" },
  { href: "/master/vehicles", label: "Kendaraan" },
  { href: "/master/cold-storages", label: "Cold storage" },
];

const ADMIN_TAB = { href: "/master/users", label: "User" };

export function MasterTabs({ showUsers = false }: { showUsers?: boolean }) {
  const pathname = usePathname();
  const tabs = showUsers ? [...TABS, ADMIN_TAB] : TABS;

  return (
    <div className="flex gap-2 mb-8 flex-wrap">
      {tabs.map((tab) => {
        const active = pathname.startsWith(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`text-[13px] font-medium tracking-[.08em] uppercase px-4 py-2 rounded border ${
              active
                ? "bg-primary text-bg border-primary"
                : "bg-surface text-text-2 border-border hover:border-primary hover:text-primary"
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </div>
  );
}
