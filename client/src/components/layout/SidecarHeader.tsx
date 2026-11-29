import { HugeiconsIcon } from "@hugeicons/react";
import {
  CollapseIcon,
  ExpandIcon,
  FileCodeIcon,
  GitCommitIcon,
  Image01Icon,
  LayoutAlignRightIcon,
  PlusSignIcon,
  Task01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/cn";
import { Tooltip } from "@/components/Tooltips/ToolTip";

export type SidecarTab = "tasks" | "media" | "review" | "swarm" | "code";

interface SidecarHeaderProps {
  activeTab: SidecarTab;
  setActiveTab: (tab: SidecarTab) => void;
  level: "closed" | "normal" | "remaining" | "full";
  isMac: boolean;
  onToggleLevel: () => void;
  onClose: () => void;
}

export default function SidecarHeader({
  activeTab,
  setActiveTab,
  level,
  isMac,
  onToggleLevel,
  onClose,
}: SidecarHeaderProps) {
  return (
    <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--hairline) bg-(--bg-surface)/70 px-2 select-none">
      <div className="flex items-center gap-1 overflow-x-auto min-w-0">
        <button
          type="button"
          onClick={() => setActiveTab("tasks")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0",
            activeTab === "tasks"
              ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
              : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-hover)",
          )}
        >
          <HugeiconsIcon
            icon={Task01Icon}
            size={13}
            className="text-(--link)"
          />
          <span>Tasks</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("media")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0",
            activeTab === "media"
              ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
              : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-hover)",
          )}
        >
          <HugeiconsIcon
            icon={Image01Icon}
            size={13}
            className="text-(--warning)"
          />
          <span className="truncate max-w-32 font-mono text-[11px]">
            Media 179597...
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("swarm")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0",
            activeTab === "swarm"
              ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
              : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-hover)",
          )}
        >
          <HugeiconsIcon
            icon={UserGroupIcon}
            size={13}
            className="text-(--warning)"
          />
          <span>Swarm</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("code")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0",
            activeTab === "code"
              ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
              : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-hover)",
          )}
        >
          <HugeiconsIcon
            icon={FileCodeIcon}
            size={13}
            className="text-(--link)"
          />
          <span className="truncate max-w-28 font-mono text-[11px]">
            terminalStore.ts
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("review")}
          className={cn(
            "flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer shrink-0",
            activeTab === "review"
              ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
              : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-hover)",
          )}
        >
          <HugeiconsIcon
            icon={GitCommitIcon}
            size={13}
            className="text-(--success)"
          />
          <span>Review</span>
          <span className="ml-0.5 text-[9px] px-1 rounded-full bg-(--link)/20 text-(--link) font-semibold">
            8
          </span>
        </button>

        <button
          type="button"
          title="New Tab"
          aria-label="New Tab"
          className="p-1 text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) rounded transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={13} />
        </button>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <Tooltip
          label={level === "remaining" ? "Show page" : "Full width"}
          highlight={isMac ? "⌘⇧J" : "Ctrl⇧J"}
          side="bottom"
          shape="solid"
          size="md"
        >
          <button
            type="button"
            onClick={onToggleLevel}
            aria-label={
              level === "remaining"
                ? "Show the page"
                : "Take the remaining width"
            }
            aria-pressed={level === "remaining"}
            className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <HugeiconsIcon
              icon={level === "remaining" ? CollapseIcon : ExpandIcon}
              size={14}
            />
          </button>
        </Tooltip>

        <Tooltip
          label="Hide panel"
          highlight={isMac ? "⌘J" : "Ctrl J"}
          side="bottom"
          shape="solid"
          size="md"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Hide panel"
            aria-controls="right-panel"
            className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <HugeiconsIcon icon={LayoutAlignRightIcon} size={15} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
