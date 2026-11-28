import { cn } from "@/lib/cn";

export function Annotation({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "pointer-events-none absolute hidden select-none lg:block",
        "font-mono text-[11px] leading-tight tracking-[0.04em] text-(--text-muted)",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ── Curved arrow (desktop only) ──────────────────────────────────── */
