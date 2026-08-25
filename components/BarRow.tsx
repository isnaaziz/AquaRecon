export function BarRow({
  label,
  value,
  formatted,
  max,
  tone,
}: {
  label: string;
  value: number;
  formatted: string;
  max: number;
  tone: "default" | "warn" | "bad";
}) {
  const width = Math.min((Math.abs(value) / max) * 100, 100);
  const barClass = tone === "bad" ? "bg-terracotta" : tone === "warn" ? "bg-accent" : "bg-primary";

  return (
    <div className="grid grid-cols-[96px_1fr_72px] gap-3 items-center py-1.5">
      <code className="font-mono text-[13px] text-text-2">{label}</code>
      <div className="h-3.5 bg-bg rounded overflow-hidden">
        <i className={`block h-full rounded ${barClass}`} style={{ width: `${width}%` }} />
      </div>
      <span className="font-mono text-[13px] text-right tabular">{formatted}</span>
    </div>
  );
}
