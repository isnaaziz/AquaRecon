export function FormField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="flex items-center gap-2 text-[13px] font-semibold text-text-2 mb-2">
        <span className="w-1 h-1 rounded-full bg-accent" />
        {label}
      </label>
      {children}
    </div>
  );
}
