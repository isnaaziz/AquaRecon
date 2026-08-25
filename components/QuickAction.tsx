import Link from "next/link";

export function QuickAction({
  href,
  title,
  description,
  badge,
}: {
  href: string;
  title: string;
  description: string;
  badge?: number;
}) {
  return (
    <Link
      href={href}
      className="group block bg-surface border border-border rounded-card p-5 hover:border-primary hover:bg-indigo-soft transition-colors"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-bold leading-snug">{title}</h3>
        {badge ? (
          <span className="shrink-0 font-mono text-[13px] font-bold px-2.5 py-0.5 rounded-full bg-terracotta text-bg">
            {badge}
          </span>
        ) : (
          <span className="shrink-0 text-primary opacity-0 group-hover:opacity-100 transition-opacity">→</span>
        )}
      </div>
      <p className="text-[13px] text-text-2 mt-1.5">{description}</p>
    </Link>
  );
}
