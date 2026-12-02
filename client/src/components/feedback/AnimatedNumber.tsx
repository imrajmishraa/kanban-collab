import { cn } from "@/lib/cn";

export interface AnimatedNumberProps {
  value: number | string;
  padZero?: boolean;
  className?: string;
}

/**
 * Digit-by-digit pop-in counter (from `transitions/number-pop-in.md`).
 * Re-animates cleanly whenever the formatted value changes, with the last
 * two digits staggered by `--digit-stagger`.
 */
export default function AnimatedNumber({
  value,
  padZero = true,
  className,
}: AnimatedNumberProps) {
  const formatted =
    typeof value === "number" && padZero
      ? String(value).padStart(2, "0")
      : String(value);

  const chars = formatted.split("");

  return (
    <span
      key={formatted}
      className={cn("t-digit-group is-animating tabular-nums", className)}
    >
      {chars.map((ch, i) => {
        const stagger =
          i === chars.length - 2
            ? "1"
            : i === chars.length - 1
              ? "2"
              : undefined;
        return (
          <span key={i} className="t-digit" data-stagger={stagger}>
            {ch}
          </span>
        );
      })}
    </span>
  );
}
