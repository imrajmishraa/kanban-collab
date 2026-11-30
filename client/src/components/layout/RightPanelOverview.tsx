import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ChevronRightIcon,
  CommandLineIcon,
  Comment01Icon,
  File01Icon,
  FileAddIcon,
  Globe02Icon,
  MoreVerticalIcon,
  PuzzleIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";

import { useSidecarStore, type SidecarSection } from "@/stores/sidecarStore";
import { useTerminalStore } from "@/stores/terminalStore";

const BACKGROUND_TASKS = [
  { id: "task-1", title: "Run client check quality gates" },
  { id: "task-2", title: "Run client check quality gates" },
  { id: "task-3", title: "Check init-ci help" },
  { id: "task-4", title: "Check transitions-agent fix help" },
];

export default function RightPanelOverview() {
  const [query, setQuery] = useState("");
  const setActiveSection = useSidecarStore((s) => s.setActiveSection);
  const toggleTerminal = useTerminalStore((s) => s.toggle);

  const openSection = (section: SidecarSection | "terminal") => {
    if (section === "terminal") {
      toggleTerminal();
      return;
    }
    setActiveSection(section);
  };

  const filteredTasks = query.trim()
    ? BACKGROUND_TASKS.filter((t) =>
        t.title.toLowerCase().includes(query.toLowerCase()),
      )
    : BACKGROUND_TASKS;

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 py-4 select-none">
      {/* Top Search or URL pill */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 items-center gap-2.5 rounded-full border border-(--hairline) bg-(--bg-surface) px-3.5 py-2 transition-colors duration-150 focus-within:border-(--accent) motion-reduce:transition-none">
          <HugeiconsIcon
            icon={Search01Icon}
            size={15}
            className="shrink-0 text-(--text-muted)"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or enter a URL"
            aria-label="Search or enter a URL"
            className="w-full bg-transparent text-[13px] text-(--text-primary) placeholder:text-(--text-muted) focus:outline-none"
          />
        </div>

        <button
          type="button"
          aria-label="Search options"
          className="btn-polish btn-polish-ghost size-7 shrink-0 rounded-lg motion-reduce:transition-none"
        >
          <HugeiconsIcon icon={MoreVerticalIcon} size={15} />
        </button>
      </div>

      {/* Quick Sections */}
      <nav aria-label="Panel sections" className="flex flex-col gap-0.5">
        <button
          type="button"
          onClick={() => openSection("review")}
          className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <HugeiconsIcon
            icon={FileAddIcon}
            size={16}
            className="shrink-0 text-(--text-muted)"
          />
          <span>Review</span>
        </button>

        <button
          type="button"
          onClick={() => openSection("code")}
          className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <HugeiconsIcon
            icon={File01Icon}
            size={16}
            className="shrink-0 text-(--text-muted)"
          />
          <span>Open File</span>
        </button>

        <button
          type="button"
          onClick={() => openSection("terminal")}
          className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <HugeiconsIcon
            icon={CommandLineIcon}
            size={16}
            className="shrink-0 text-(--text-muted)"
          />
          <span>Terminal</span>
        </button>

        <button
          type="button"
          onClick={() => openSection("browser")}
          className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <HugeiconsIcon
            icon={Globe02Icon}
            size={16}
            className="shrink-0 text-(--text-muted)"
          />
          <span>Browser</span>
        </button>

        <button
          type="button"
          onClick={() => openSection("swarm")}
          className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <HugeiconsIcon
            icon={Comment01Icon}
            size={16}
            className="shrink-0 text-(--text-muted)"
          />
          <span>Side Question</span>
        </button>

        <button
          type="button"
          onClick={() => openSection("plugins")}
          className="menu-polish-item justify-between px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
        >
          <span className="flex items-center gap-3">
            <HugeiconsIcon
              icon={PuzzleIcon}
              size={16}
              className="shrink-0 text-(--text-muted)"
            />
            <span>Plugins</span>
          </span>
          <HugeiconsIcon
            icon={ChevronRightIcon}
            size={14}
            className="text-(--text-muted)"
          />
        </button>
      </nav>

      {/* Background Tasks Section */}
      <section aria-label="Background Tasks" className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 px-2.5 py-1">
          <h3 className="text-xs font-medium text-(--text-muted)">
            Background Tasks
          </h3>
          <span className="rounded-full bg-(--bg-hover) px-2 py-0.5 text-[11px] font-medium text-(--text-secondary)">
            45
          </span>
        </div>

        <div className="flex flex-col gap-0.5">
          {filteredTasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() => openSection("tasks")}
              className="menu-polish-item gap-3 px-2.5 py-2 text-[13px] text-(--text-primary) motion-reduce:transition-none"
            >
              <HugeiconsIcon
                icon={CommandLineIcon}
                size={15}
                className="shrink-0 text-(--text-muted)"
              />
              <span className="truncate">{task.title}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => openSection("tasks")}
          className="self-start px-2.5 py-1 text-xs font-medium text-(--text-muted) hover:text-(--text-primary) transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
        >
          See all
        </button>
      </section>
    </div>
  );
}
