import { useEffect, useRef, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ChevronRightIcon,
  CommandLineIcon,
  File01Icon,
  FileAddIcon,
  Menu01Icon,
  MoreVerticalIcon,
  PuzzleIcon,
} from "@hugeicons/core-free-icons";

import { Tooltip } from "@/components/Tooltips/ToolTip";
import { cn } from "@/lib/cn";

export type CustomizeSectionId =
  "overview" | "review" | "files" | "terminal" | "plugins" | "tasks";

interface CustomizeSectionsMenuProps {
  taskCount?: number;
  align?: "left" | "right";
  onSelectSection?: (section: CustomizeSectionId) => void;
}

export default function CustomizeSectionsMenu({
  taskCount = 45,
  align = "right",
  onSelectSection,
}: CustomizeSectionsMenuProps) {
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

  const handleSelect = (section: CustomizeSectionId) => {
    setOpen(false);
    onSelectSection?.(section);
  };

  return (
    <div ref={containerRef} className="relative">
      <Tooltip label="Customize Sections" side="bottom" shape="solid" size="md">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Customize Sections"
          aria-expanded={open}
          aria-haspopup="menu"
          className={cn(
            "btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none",
            open && "bg-(--bg-active) text-(--text-primary)",
          )}
        >
          <HugeiconsIcon icon={Menu01Icon} size={15} strokeWidth={1.8} />
        </button>
      </Tooltip>

      {open && (
        <div
          role="menu"
          aria-label="Customize Sections"
          className={cn(
            "menu-polish absolute top-full z-50 mt-1.5 w-60",
            align === "left" ? "left-0" : "right-0",
          )}
        >
          <div className="flex items-center justify-between px-2.5 py-1.5 text-xs font-medium text-(--text-muted)">
            <button
              type="button"
              onClick={() => handleSelect("overview")}
              className="hover:text-(--text-primary) transition-colors motion-reduce:transition-none cursor-pointer"
            >
              Overview
            </button>
            <HugeiconsIcon icon={MoreVerticalIcon} size={13} />
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("review")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={FileAddIcon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Review</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("files")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={File01Icon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Files</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("terminal")}
            className="menu-polish-item gap-2.5 motion-reduce:transition-none"
          >
            <HugeiconsIcon
              icon={CommandLineIcon}
              size={15}
              className="text-(--text-muted)"
            />
            <span>Terminal</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("plugins")}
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

          <div className="menu-polish-divider" />

          <button
            type="button"
            role="menuitem"
            onClick={() => handleSelect("tasks")}
            className="menu-polish-item gap-2 motion-reduce:transition-none"
          >
            <span className="text-(--text-muted)">Background Tasks</span>
            <span className="rounded-full bg-(--bg-hover) px-1.5 py-0.5 text-[11px] font-medium text-(--text-secondary)">
              {taskCount}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
