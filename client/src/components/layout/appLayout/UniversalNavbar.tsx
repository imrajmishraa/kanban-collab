import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Add01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Cancel01Icon,
  DocumentCodeIcon,
  PanelBottomIcon,
  PanelLeftIcon,
  PanelRightIcon,
} from "@hugeicons/core-free-icons";

import { Tooltip } from "@/components/Tooltips/ToolTip";
import {
  NavbarSearchIcon,
  NotificationsButton,
  NotificationsPanel,
  useNotifications,
} from "@/features/dashboard";
import { scheduleEnd, startPreview } from "@/layouts/railPreview";
import { cn } from "@/lib/cn";
import { useActiveWorkspace } from "@/stores/activeWorkspace";
import { useAppConfig } from "@/stores/appConfig";
import { useSidecarStore } from "@/stores/sidecarStore";
import { useTerminalStore } from "@/stores/terminalStore";

import CustomizeSectionsMenu, {
  type CustomizeSectionId,
} from "./CustomizeSectionsMenu";
import WorkspaceOptionsMenu from "./WorkspaceOptionsMenu";

const isMac =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform);

export default function UniversalNavbar() {
  const bellRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const sidebarMode = useAppConfig((s) => s.appearance.sidebar.mode);
  const setSidebarMode = useAppConfig((s) => s.appearance.sidebar.setMode);

  const rightPanelMode = useAppConfig((s) => s.layout.main.right.mode);
  const setRightPanelMode = useAppConfig((s) => s.layout.main.right.setMode);
  const toggleRightPanel = useAppConfig((s) => s.layout.main.right.toggle);
  const fullWidth =
    useAppConfig((s) => s.layout.main.right.level) === "remaining";

  const rightPanelOpen = rightPanelMode !== "off";

  const terminalOpen = useTerminalStore((s) => s.open);
  const toggleTerminal = useTerminalStore((s) => s.toggle);

  const { activeWorkspaceName } = useActiveWorkspace();
  const { data: notificationsData } = useNotifications();

  const tabs = useSidecarStore((s) => s.tabs);
  const activeTabId = useSidecarStore((s) => s.activeTabId);
  const setActiveTabId = useSidecarStore((s) => s.setActiveTabId);
  const addTab = useSidecarStore((s) => s.addTab);
  const closeTab = useSidecarStore((s) => s.closeTab);
  const setActiveSection = useSidecarStore((s) => s.setActiveSection);

  if (fullWidth) return null;

  const onOverview = location.pathname === "/workspaces";
  const onWorkspaceRoute = location.pathname.startsWith("/workspaces/");

  const routeTitle = onOverview
    ? "Projects Overview"
    : onWorkspaceRoute
      ? (activeWorkspaceName ?? "Workspace")
      : location.pathname.startsWith("/boards")
        ? "Boards"
        : location.pathname.startsWith("/members")
          ? "Members"
          : location.pathname.startsWith("/notes")
            ? "Notes"
            : "Workspace";

  const handleSidebarToggle = (event: React.MouseEvent) => {
    event.stopPropagation();
    if (sidebarMode === "hidden") {
      setSidebarMode("expanded");
    } else if (sidebarMode === "collapsed") {
      setSidebarMode("expanded");
    } else {
      setSidebarMode("collapsed");
    }
  };

  const handleSelectSection = (section: CustomizeSectionId) => {
    if (section === "terminal") {
      toggleTerminal();
      return;
    }
    if (!rightPanelOpen) {
      setRightPanelMode("panel");
    }
    if (section === "overview") setActiveSection("overview");
    else if (section === "review") setActiveSection("review");
    else if (section === "files") setActiveSection("files");
    else if (section === "plugins") setActiveSection("plugins");
    else if (section === "tasks") setActiveSection("tasks");
  };

  return (
    <header className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-(--hairline) bg-(--bg-root) px-2.5 select-none">
      {/* Left: Rail toggle, History arrows, Search & Breadcrumb */}
      <div className="flex min-w-0 items-center gap-1">
        <Tooltip
          label={
            sidebarMode === "expanded" ? "Collapse sidebar" : "Expand sidebar"
          }
          highlight={isMac ? "⌘B" : "Ctrl B"}
          side="bottom"
          shape="solid"
          size="md"
        >
          <button
            type="button"
            onClick={handleSidebarToggle}
            onMouseEnter={sidebarMode === "hidden" ? startPreview : undefined}
            onMouseLeave={sidebarMode === "hidden" ? scheduleEnd : undefined}
            aria-label={
              sidebarMode === "expanded" ? "Collapse sidebar" : "Expand sidebar"
            }
            data-rail-trigger
            className="btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none"
          >
            <HugeiconsIcon icon={PanelLeftIcon} size={16} strokeWidth={1.7} />
          </button>
        </Tooltip>

        <div className="hidden items-center gap-0.5 sm:flex">
          <Tooltip label="Back" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Go back"
              className="btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none"
            >
              <HugeiconsIcon
                icon={ArrowLeft01Icon}
                size={15}
                strokeWidth={1.7}
              />
            </button>
          </Tooltip>

          <Tooltip label="Forward" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={() => navigate(1)}
              aria-label="Go forward"
              className="btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none"
            >
              <HugeiconsIcon
                icon={ArrowRight01Icon}
                size={15}
                strokeWidth={1.7}
              />
            </button>
          </Tooltip>
        </div>

        <NavbarSearchIcon />

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 pl-1 text-[13px]"
        >
          <button
            type="button"
            onClick={() => navigate("/workspaces")}
            className="truncate font-medium text-(--text-secondary) hover:text-(--text-primary) transition-colors duration-150 motion-reduce:transition-none cursor-pointer"
          >
            kanban-collab
          </button>
          <span className="text-(--text-muted)/60">/</span>
          <span className="truncate font-medium text-(--text-primary)">
            {routeTitle}
          </span>
        </nav>
      </div>

      {/* Right: Menus, Tabs, Terminal, Notifications, Right Panel Toggle */}
      <div className="flex shrink-0 items-center gap-1">
        <WorkspaceOptionsMenu />

        <CustomizeSectionsMenu
          taskCount={45}
          align="right"
          onSelectSection={handleSelectSection}
        />

        {/* Open Tabs strip */}
        {tabs.length > 0 && (
          <div className="hidden items-center gap-1 pl-1 md:flex">
            {tabs.map((tab) => {
              const active = tab.id === activeTabId;
              return (
                <div
                  key={tab.id}
                  className={cn(
                    "group flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors duration-150 motion-reduce:transition-none",
                    active
                      ? "border-(--hairline-strong) bg-(--bg-card) text-(--text-primary)"
                      : "border-transparent text-(--text-muted) hover:bg-(--bg-hover) hover:text-(--text-secondary)",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setActiveTabId(tab.id)}
                    className="flex items-center gap-1.5 cursor-pointer"
                  >
                    <HugeiconsIcon
                      icon={DocumentCodeIcon}
                      size={13}
                      className="text-(--link) shrink-0"
                    />
                    <span className="max-w-28 truncate font-medium">
                      {tab.title}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                    aria-label={`Close ${tab.title}`}
                    className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 text-(--text-muted) hover:text-(--text-primary) transition-opacity duration-150 motion-reduce:transition-none cursor-pointer"
                  >
                    <HugeiconsIcon icon={Cancel01Icon} size={11} />
                  </button>
                </div>
              );
            })}

            <Tooltip
              label="New Tab"
              highlight={isMac ? "⌘T" : "Ctrl T"}
              side="bottom"
              shape="solid"
              size="md"
            >
              <button
                type="button"
                onClick={() => addTab()}
                aria-label="New Tab"
                className="btn-polish btn-polish-ghost size-7 rounded-full motion-reduce:transition-none"
              >
                <HugeiconsIcon icon={Add01Icon} size={14} strokeWidth={1.8} />
              </button>
            </Tooltip>
          </div>
        )}

        {/* Notifications (when right panel is closed) */}
        <div ref={bellRef} className="relative" hidden={rightPanelOpen}>
          <NotificationsButton
            isOpen={notificationsOpen}
            unreadCount={notificationsData?.unreadCount ?? 0}
            onClick={() => setNotificationsOpen((open) => !open)}
          />
          <NotificationsPanel
            open={notificationsOpen}
            onClose={() => setNotificationsOpen(false)}
            ignoreRef={bellRef}
          />
        </div>

        {/* Terminal toggle */}
        <Tooltip
          label="Terminal / Console"
          highlight={isMac ? "⌘`" : "Ctrl `"}
          side="bottom"
          shape="solid"
          size="md"
        >
          <button
            type="button"
            onClick={toggleTerminal}
            aria-label="Toggle Terminal Console"
            className={cn(
              "btn-polish btn-polish-ghost size-7 rounded-lg motion-reduce:transition-none",
              terminalOpen && "bg-(--bg-active) text-(--text-primary)",
            )}
          >
            <HugeiconsIcon icon={PanelBottomIcon} size={16} strokeWidth={1.6} />
          </button>
        </Tooltip>

        {/* Right Panel toggle (only when right panel is closed; open panel has its own header) */}
        {!rightPanelOpen && (
          <Tooltip
            label="Show panel"
            highlight={isMac ? "⌘J" : "Ctrl J"}
            side="bottom"
            shape="solid"
            size="md"
          >
            <button
              type="button"
              onClick={toggleRightPanel}
              aria-label="Show panel"
              aria-controls="right-panel"
              aria-keyshortcuts="Meta+J Control+J"
              className="btn-polish btn-polish-ghost size-7 rounded-lg text-(--text-primary) motion-reduce:transition-none"
            >
              <HugeiconsIcon
                icon={PanelRightIcon}
                size={16}
                strokeWidth={1.6}
              />
            </button>
          </Tooltip>
        )}
      </div>
    </header>
  );
}
