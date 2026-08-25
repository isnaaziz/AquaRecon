import { requireProfile } from "@/lib/auth";
import { AppHeader } from "@/components/AppHeader";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireProfile();

  return (
    <div className="min-h-screen bg-bg">
      <AppHeader profile={profile} />
      <div className="max-w-shell mx-auto px-6">
        <section className="pt-12 md:pt-24 pb-24">{children}</section>
      </div>
    </div>
  );
}
