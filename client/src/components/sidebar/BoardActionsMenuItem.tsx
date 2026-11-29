import { HugeiconsIcon } from "@hugeicons/react";
import type { ComponentProps } from "react";

/**
 * One row of the board actions menu. Lifted out of `BoardActionsMenu.tsx` when
 * that file crossed the 400-line surface budget; the markup is unchanged.
 */
export function BoardActionsMenuItem({
  icon,
  label,
  onClick,
  danger = false,
}: {
  icon: ComponentProps<typeof HugeiconsIcon>["icon"];
  label: string;
  onClick: (event: React.MouseEvent) => void;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      role="menuitem"
      onClick={onClick}
      className={[
        "flex h-8 w-full items-center gap-2",
        "px-2.5",
        "text-left font-mono text-[12px]",
        "transition-colors duration-100",
        "motion-reduce:transition-none",
        "focus-visible:outline-hidden",
        "focus-visible:bg-(--tint-8)",

        danger
          ? ["text-(--danger)", "hover:bg-(--danger)/8"].join(" ")
          : [
              "text-(--text-secondary)",
              "hover:bg-(--tint-6)",
              "hover:text-(--brand)",
            ].join(" "),
      ].join(" ")}
    >
      <HugeiconsIcon
        icon={icon}
        size={14}
        strokeWidth={1.6}
        className="shrink-0"
      />

      <span className="truncate">{label}</span>
    </button>
  );
}
