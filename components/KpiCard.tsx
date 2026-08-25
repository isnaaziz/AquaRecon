const TONE_STYLES: Record<"default" | "warn" | "bad", { bg: string; badge: string; icon: string }> = {
  default: { bg: "bg-surface", badge: "bg-indigo-soft", icon: "text-primary" },
  warn: { bg: "bg-gold-soft", badge: "bg-accent", icon: "text-bg" },
  bad: { bg: "bg-terracotta-soft", badge: "bg-terracotta", icon: "text-bg" },
};

export function KpiCard({
  label,
  value,
  sub,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: React.ReactNode;
  tone?: "default" | "warn" | "bad";
}) {
  const styles = TONE_STYLES[tone];

  return (
    <div className={`${styles.bg} border border-border rounded-card p-5`}>
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="text-[12px] font-bold tracking-[.08em] uppercase text-text-2">{label}</div>
        {icon ? (
          <span className={`flex items-center justify-center w-9 h-9 rounded-full ${styles.badge} ${styles.icon} shrink-0`}>
            {icon}
          </span>
        ) : null}
      </div>
      <div className="font-display text-4xl leading-none tabular font-extrabold text-text">{value}</div>
      {sub ? <div className="font-mono text-[13px] text-text-2 mt-2">{sub}</div> : null}
    </div>
  );
}
