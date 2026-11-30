import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  CollapseIcon,
  ExpandIcon,
  LayoutAlignRightIcon,
} from "@hugeicons/core-free-icons";

import { Tooltip } from "@/components/Tooltips/ToolTip";
import { cn } from "@/lib/cn";
import { useSidecarStore, type SidecarSection } from "@/stores/sidecarStore";
import { useTerminalStore } from "@/stores/terminalStore";

import CustomizeSectionsMenu, {
  type CustomizeSectionId,
} from "./appLayout/CustomizeSectionsMenu";

interface RightPanelNavbarProps {
  level: "closed" | "normal" | "remaining" | "full";
  isMac: boolean;
  onToggleLevel: () => void;
  onClose: () => void;
}

const SECTION_LABELS: Record<SidecarSection, string> = {
  overview: "Overview",
  tasks: "Background Tasks",
  media: "Media",
  review: "Review",
  swarm: "Side Question",
  code: "Open File",
  files: "Files",
  browser: "Browser",
  plugins: "Plugins",
};

export default function RightPanelNavbar({
  level,
  isMac,
  onToggleLevel,
  onClose,
}: RightPanelNavbarProps) {
  const activeSection = useSidecarStore((s) => s.activeSection);
  const setActiveSection = useSidecarStore((s) => s.setActiveSection);
  const toggleTerminal = useTerminalStore((s) => s.toggle);

  const handleSelectSection = (section: CustomizeSectionId) => {
    if (section === "terminal") {
      toggleTerminal();
      return;
    }
    setActiveSection(section);
  };

  return (
    <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-(--hairline) bg-(--bg-root) px-2.5 select-none">
      <div className="flex min-w-0 items-center gap-1.5">
        <CustomizeSectionsMenu
          taskCount={45}
          align="left"
          onSelectSection={handleSelectSection}
        />

        {activeSection !== "overview" && (
          <button
            type="button"
            onClick={() => setActiveSection("overview")}
            className="btn-polish btn-polish-ghost h-7 gap-1 px-2 text-xs text-(--text-secondary) hover:text-(--text-primary) motion-reduce:transition-none"
          >
            <HugeiconsIcon icon={ArrowLeft01Icon} size={13} />
            <span className="truncate">{SECTION_LABELS[activeSection]}</span>
          </button>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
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
            aria-keyshortcuts="Meta+Shift+J Control+Shift+J"
            className={cn(
              "btn-polish btn-polish-ghost h-7 rounded-lg motion-reduce:transition-none",
              level === "remaining"
                ? "gap-1.25 border border-(--hairline) px-2 text-xs text-(--text-primary)"
                : "w-7",
            )}
          >
            <HugeiconsIcon
              icon={level === "remaining" ? CollapseIcon : ExpandIcon}
              size={14}
            />
            {level === "remaining" && (
              <span className="whitespace-nowrap">Show page</span>
            )}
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
            className="btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none"
          >
            <HugeiconsIcon icon={LayoutAlignRightIcon} size={15} />
          </button>
        </Tooltip>
      </div>
    </header>
  );
}
