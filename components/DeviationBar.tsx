export function DeviationBar({ diff, maxAbsDiff }: { diff: number; maxAbsDiff: number }) {
  const width = maxAbsDiff === 0 ? 0 : (Math.abs(diff) / maxAbsDiff) * 50;

  return (
    <div className="relative w-[132px] h-4">
      <span className="absolute left-1/2 top-0 bottom-0 w-px bg-border" />
      {diff !== 0 ? (
        <i
          className={`absolute top-[3px] h-2.5 ${
            diff < 0
              ? "right-1/2 bg-primary rounded-l"
              : "left-1/2 bg-terracotta rounded-r"
          }`}
          style={{ width: `${width}%` }}
        />
      ) : null}
    </div>
  );
}
