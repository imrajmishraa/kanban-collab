import { HugeiconsIcon } from "@hugeicons/react";
import {
  Calendar01Icon,
  CheckmarkCircle02Icon,
} from "@hugeicons/core-free-icons";

import type { BoardCard } from "@/types/board";

interface SidecarTaskItemProps {
  card: BoardCard;
  columnName?: string;
  onSelect: () => void;
}

export default function SidecarTaskItem({
  card,
  columnName,
  onSelect,
}: SidecarTaskItemProps) {
  const isDone = columnName?.toLowerCase().includes("done");
  const checklistCount = card.checklists?.length ?? 0;
  const completedChecks =
    card.checklists?.filter((c) => c.isCompleted).length ?? 0;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className="transition-colors motion-reduce:transition-none group p-2.5 rounded-lg bg-(--bg-surface)/60 border border-(--hairline) hover:border-(--hairline-strong) hover:bg-(--bg-surface) focus-visible:border-(--link) focus-visible:outline-none cursor-pointer space-y-1.5"
    >
      <div className="flex items-start justify-between gap-2">
        <span
          className={`text-xs font-medium leading-snug truncate ${
            isDone
              ? "line-through text-(--text-muted)"
              : "text-(--text-primary)"
          }`}
        >
          {card.title}
        </span>
        <span className="text-[9px] px-1.5 py-0.5 rounded bg-(--bg-card) border border-(--hairline) text-(--text-secondary) shrink-0">
          {columnName || "Task"}
        </span>
      </div>

      {card.description && (
        <p className="text-[11px] text-(--text-muted) line-clamp-1">
          {card.description}
        </p>
      )}

      <div className="flex items-center gap-2 pt-1 text-[10px] text-(--text-muted)">
        {checklistCount > 0 && (
          <span className="flex items-center gap-0.5">
            <HugeiconsIcon
              icon={CheckmarkCircle02Icon}
              size={11}
              className="text-(--success)"
            />
            <span>
              {completedChecks}/{checklistCount}
            </span>
          </span>
        )}
        {card.dueDate && (
          <span className="flex items-center gap-0.5">
            <HugeiconsIcon icon={Calendar01Icon} size={11} />
            <span>{new Date(card.dueDate).toLocaleDateString()}</span>
          </span>
        )}
        {card.labels?.map((lbl) => (
          <span
            key={lbl}
            className="px-1 rounded bg-(--tint-4) text-(--text-secondary) font-mono"
          >
            #{lbl}
          </span>
        ))}
      </div>
    </div>
  );
}
