import type { ReceiveWarning } from "@/lib/calc";

export function Notice({
  warning,
  children,
}: {
  warning: ReceiveWarning | null;
  children?: React.ReactNode;
}) {
  if (!warning) return null;

  return (
    <div
      className={`mt-6 border rounded p-4 border-l-[3px] ${
        warning.stop
          ? "border-terracotta bg-terracotta-soft"
          : "border-accent bg-gold-soft"
      }`}
    >
      <strong className="font-medium">{warning.title}</strong>
      <p className="mt-1 text-[13px] leading-relaxed">{warning.body}</p>
      {children}
    </div>
  );
}
