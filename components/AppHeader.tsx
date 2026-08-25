"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Profile } from "@/types/database";
import { signOut } from "@/app/actions/auth";
import { canEdit } from "@/lib/roles";
import {
  LayoutGridIcon,
  SendIcon,
  InboxIcon,
  FileTextIcon,
  BarChartIcon,
  SettingsIcon,
  LogoutIcon,
} from "@/components/icons";

const ROLE_LABEL: Record<Profile["role"], string> = {
  admin: "Admin",
  manager: "Manager",
  supervisor: "Supervisor",
  user: "User",
};

const VIEW_ONLY_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGridIcon },
  { href: "/report", label: "Report", icon: FileTextIcon },
  { href: "/analitik", label: "Analitik petak", icon: BarChartIcon },
];

const EDITOR_NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGridIcon },
  { href: "/kirim", label: "Input kirim", icon: SendIcon },
  { href: "/terima", label: "Input terima", icon: InboxIcon },
  { href: "/report", label: "Report", icon: FileTextIcon },
  { href: "/analitik", label: "Analitik petak", icon: BarChartIcon },
  { href: "/master", label: "Master data", icon: SettingsIcon },
];

function getInitials(name: string) {
  return (
    name
      .split(" ")
      .map((word) => word.charAt(0))
      .slice(0, 2)
      .join("")
      .toUpperCase() || "U"
  );
}

export function AppHeader({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const items = canEdit(profile.role) ? EDITOR_NAV : VIEW_ONLY_NAV;

  return (
    <header className="border-b border-border bg-bg/80 backdrop-blur-lg sticky top-0 z-40">
      <div className="max-w-shell mx-auto px-6 pt-8 flex items-center justify-between gap-6">
        <div>
          <p className="text-[13px] font-medium tracking-[.14em] uppercase text-accent mb-3">
            Rekonsiliasi muatan ikan hidup
          </p>
          <h1 className="font-display text-4xl md:text-5xl leading-tight tracking-tight font-extrabold text-text">
            AquaRecon
          </h1>
        </div>

        <div className="flex items-center gap-4 shrink-0 bg-white/70 backdrop-blur-md border border-gray-200/60 p-2 pr-4 rounded-[100px] shadow-[0_2px_15px_-3px_rgba(0,0,0,0.05)] hover:shadow-[0_4px_20px_-3px_rgba(0,0,0,0.08)] hover:bg-white transition-all duration-300">
          <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary to-[#1A2E44] flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-inner">
            {getInitials(profile.full_name)}
          </div>

          <div className="flex flex-col items-start justify-center text-left py-1 min-w-[120px]">
            <span className="text-[14px] font-bold text-text leading-tight">{profile.full_name}</span>
            <span className="text-[10px] font-bold text-accent uppercase tracking-[.15em] mt-1 bg-accent/10 px-2.5 py-0.5 rounded-full border border-accent/20">
              {ROLE_LABEL[profile.role]}
            </span>
          </div>

          <div className="w-px h-8 bg-gray-200/80 mx-1" />

          <form action={signOut}>
            <button
              type="submit"
              className="group flex items-center justify-center w-10 h-10 rounded-full text-gray-400 hover:text-terracotta hover:bg-terracotta/10 transition-all duration-200"
              title="Keluar"
            >
              <span className="transition-transform group-hover:translate-x-0.5">
                <LogoutIcon />
              </span>
            </button>
          </form>
        </div>
      </div>

      <nav className="max-w-shell mx-auto px-6 pt-6 pb-4 flex gap-2 flex-wrap">
        {items.map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-2 text-[13px] font-bold tracking-[.06em] uppercase px-4 py-2.5 rounded-full transition-all duration-200 ${
                active
                  ? "bg-primary text-bg shadow-[0_2px_10px_-2px_rgba(44,74,107,0.5)]"
                  : "text-text-2 hover:bg-primary/8 hover:text-primary"
              }`}
            >
              <Icon />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
