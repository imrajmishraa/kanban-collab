import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Archive01Icon,
  ChevronRightIcon,
  Copy01Icon,
  Layout2ColumnIcon,
  MoreVerticalIcon,
  PencilEdit01Icon,
  PinIcon,
  PuzzleIcon,
} from "@hugeicons/core-free-icons";

import { Tooltip } from "@/components/Tooltips/ToolTip";
import { cn } from "@/lib/cn";

interface WorkspaceOptionsMenuProps {
  onAction?: (action: string) => void;
}

export default function WorkspaceOptionsMenu({
  onAction,
}: WorkspaceOptionsMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const triggerAction = (action: string) => {
    setOpen(false);
    onAction?.(action);
  };

  return (
    <div ref={containerRef} className="relative">
      <Tooltip label="More options" side="bottom" shape="solid" size="md">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Workspace options"
          aria-expanded={open}
          aria-haspopup="menu"
          className={cn(
            "btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none",
            open && "bg-(--bg-active) text-(--text-primary)",
          )}
        >
          <HugeiconsIcon icon={MoreVerticalIcon} size={15} strokeWidth={1.8} />
        </button>
      </Tooltip>

      {open && (
        <div
          role="menu"
          aria-label="Workspace options"
          className="menu-polish absolute right-0 top-full z-50 mt-1.5 w-48"
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("rename")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={PencilEdit01Icon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Rename</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("pin")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={PinIcon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Pin</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("archive")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={Archive01Icon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Archive</span>
          </button>

          <div className="menu-polish-divider" />

          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("split")}
            className="menu-polish-item justify-between motion-reduce:transition-none"
          >
            <span className="flex items-center gap-2.5">
              <HugeiconsIcon
                icon={Layout2ColumnIcon}
                size={15}
                className="text-(--text-muted)"
              />
              <span>Split</span>
            </span>
            <HugeiconsIcon
              icon={ChevronRightIcon}
              size={14}
              className="text-(--text-muted)"
            />
          </button>

          <div className="menu-polish-divider" />

          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("copy")}
            className="menu-polish-item justify-between motion-reduce:transition-none"
          >
            <span className="flex items-center gap-2.5">
              <HugeiconsIcon
                icon={Copy01Icon}
                size={15}
                className="text-(--text-muted)"
              />
              <span>Copy</span>
            </span>
            <HugeiconsIcon
              icon={ChevronRightIcon}
              size={14}
              className="text-(--text-muted)"
            />
          </button>

          <div className="menu-polish-divider" />

          <button
            type="button"
            role="menuitem"
            onClick={() => triggerAction("plugins")}
            className="menu-polish-item justify-between motion-reduce:transition-none"
          >
            <span className="flex items-center gap-2.5">
              <HugeiconsIcon
                icon={PuzzleIcon}
                size={15}
                className="text-(--text-muted)"
              />
              <span>Plugins</span>
            </span>
            <HugeiconsIcon
              icon={ChevronRightIcon}
              size={14}
              className="text-(--text-muted)"
            />
          </button>
        </div>
      )}
    </div>
  );
}
