export function StatFigure({
  label,
  value,
  sub,
  flagged,
}: {
  label: string;
  value: string;
  sub: string;
  flagged?: boolean;
}) {
  return (
    <div className="py-4 border-b border-border last:border-b-0 last:pb-0">
      <div className="text-[13px] font-medium tracking-[.1em] uppercase text-text-2">{label}</div>
      <div
        className={`font-display text-3xl leading-tight mt-1 tabular ${
          flagged ? "text-terracotta" : ""
        }`}
      >
        {value}
      </div>
      <div className="font-mono text-[13px] text-text-2">{sub}</div>
    </div>
  );
}
