import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  GitBranchIcon,
  GitCommitIcon,
} from "@hugeicons/core-free-icons";

interface ChangedFile {
  name: string;
  path: string;
  type: "M" | "U" | "D";
  additions: number;
  deletions: number;
  diffLines: { num: number; type: "add" | "del" | "ctx"; code: string }[];
}

const CHANGED_FILES: ChangedFile[] = [
  {
    name: "terminalStore.ts",
    path: "...an-collab/client/src/stores",
    type: "U",
    additions: 157,
    deletions: 0,
    diffLines: [
      { num: 110, type: "ctx", code: '    case "status":' },
      { num: 111, type: "ctx", code: '    case "layout":' },
      { num: 112, type: "add", code: "      outputLog = {" },
      { num: 113, type: "add", code: "        id: `${Date.now()}-out`," },
      { num: 114, type: "add", code: "        time," },
      { num: 115, type: "add", code: '        type: "success",' },
      {
        num: 116,
        type: "add",
        code: '        text: "Shell Architecture:\\n• Outer Group: Horizontal (Left Rail + Main Workspace)\\n• Inner Group: Horizontal (Center Workspace + Right Auxiliary)\\n• Center Split: Vertical (Kanban Board / Editor + Terminal Console)",',
      },
      { num: 117, type: "add", code: "      };" },
      { num: 118, type: "ctx", code: "      break;" },
      { num: 119, type: "ctx", code: "" },
      { num: 120, type: "ctx", code: '    case "clear":' },
      {
        num: 121,
        type: "add",
        code: "      set({ logs: [], history: [...get().history, cmd] });",
      },
      { num: 122, type: "ctx", code: "      return;" },
      { num: 123, type: "ctx", code: "" },
      { num: 124, type: "ctx", code: '    case "ping":' },
      { num: 125, type: "add", code: "      outputLog = {" },
      { num: 126, type: "add", code: "        id: `${Date.now()}-out`," },
      { num: 127, type: "add", code: "        time," },
      { num: 128, type: "add", code: '        type: "success",' },
      {
        num: 129,
        type: "add",
        code: '        text: "pong! Shell latency: <1ms.",',
      },
      { num: 130, type: "add", code: "      };" },
      { num: 131, type: "ctx", code: "      break;" },
    ],
  },
  {
    name: "CentrePanelLayout.tsx",
    path: ".../components/layout/appLayout",
    type: "M",
    additions: 42,
    deletions: 12,
    diffLines: [
      {
        num: 51,
        type: "del",
        code: '-    <Panel id="centre" minSize={SHELL.centre.min}>',
      },
      {
        num: 52,
        type: "add",
        code: '+    <Group id="centre-vertical-group" orientation="vertical">',
      },
      {
        num: 53,
        type: "add",
        code: '+      <Panel id="centre-main-board" minSize={30}>',
      },
      { num: 54, type: "ctx", code: "         <DashboardNavbar embedded />" },
      { num: 55, type: "add", code: "+      </Panel>" },
      { num: 56, type: "add", code: "+      {terminalOpen && (" },
      {
        num: 57,
        type: "add",
        code: "+        <Separator className={horizontalDividerClass(terminalOpen)} />",
      },
      {
        num: 58,
        type: "add",
        code: '+        <Panel id="centre-bottom-terminal" defaultSize={240}>',
      },
      { num: 59, type: "add", code: "+          <BottomTerminalPanel />" },
      { num: 60, type: "add", code: "+        </Panel>" },
      { num: 61, type: "add", code: "+      )}" },
    ],
  },
  {
    name: "divider.ts",
    path: ".../components/layout/appLayout",
    type: "M",
    additions: 34,
    deletions: 0,
    diffLines: [
      { num: 49, type: "ctx", code: " }" },
      {
        num: 50,
        type: "add",
        code: "+export function horizontalDividerClass(open: boolean): string {",
      },
      {
        num: 51,
        type: "add",
        code: '+  if (!open) return "pointer-events-none h-0 shrink-0 opacity-0";',
      },
      {
        num: 52,
        type: "add",
        code: '+  return "relative h-px w-full shrink-0 bg-(--hairline)";',
      },
      { num: 53, type: "add", code: "+}" },
    ],
  },
  {
    name: "useShellFlag.ts",
    path: "...an-collab/client/src/layouts",
    type: "M",
    additions: 1,
    deletions: 1,
    diffLines: [
      { num: 33, type: "del", code: '-    return "off";' },
      { num: 34, type: "add", code: '+    return "v2";' },
    ],
  },
  {
    name: "useShellShortcuts.ts",
    path: "...an-collab/client/src/layouts",
    type: "M",
    additions: 8,
    deletions: 1,
    diffLines: [
      {
        num: 41,
        type: "del",
        code: '-      if (key !== "b" && key !== "j") return;',
      },
      {
        num: 42,
        type: "add",
        code: '+      if (key !== "b" && key !== "j" && key !== "`") return;',
      },
      {
        num: 43,
        type: "add",
        code: '+      if (key === "`") { useTerminalStore.getState().toggle(); return; }',
      },
    ],
  },
  {
    name: "BottomTerminalPanel.tsx",
    path: ".../components/layout/appLayout",
    type: "U",
    additions: 216,
    deletions: 0,
    diffLines: [
      {
        num: 1,
        type: "add",
        code: "+export default function renderPanel() {",
      },
      {
        num: 2,
        type: "add",
        code: "+  const activeTab = useTerminalStore((s) => s.activeTab);",
      },
      { num: 3, type: "add", code: "+  // Interactive multi-tab IDE console" },
    ],
  },
];

export default function SidecarReviewTab() {
  const [selectedFileName, setSelectedFileName] = useState("terminalStore.ts");
  const [committed, setCommitted] = useState(false);

  const selectedFile =
    CHANGED_FILES.find((f) => f.name === selectedFileName) ?? CHANGED_FILES[0];

  const handleCommit = () => {
    setCommitted(true);
    setTimeout(() => setCommitted(false), 2400);
  };

  return (
    <div className="flex h-full w-full flex-col bg-(--bg-root) text-(--text-primary) font-mono text-xs select-none">
      {/* Top Action Toolbar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--hairline) px-3 bg-(--bg-surface)/60">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-(--bg-card) border border-(--hairline) text-[11px] text-(--text-secondary)">
            <HugeiconsIcon icon={GitBranchIcon} size={12} />
            <span>Uncommitted</span>
          </div>
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-(--success) font-semibold">+510</span>
            <span className="text-(--danger) font-semibold">-23</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleCommit}
            className={`transition-colors motion-reduce:transition-none flex items-center gap-1 px-2.5 py-1 rounded text-xs font-sans font-medium cursor-pointer ${
              committed
                ? "bg-(--success) text-(--solid-text)"
                : "bg-(--link) hover:opacity-90 text-(--solid-text)"
            }`}
          >
            <HugeiconsIcon
              icon={committed ? CheckmarkCircle02Icon : GitCommitIcon}
              size={13}
            />
            <span>{committed ? "Committed" : "Commit"}</span>
          </button>
        </div>
      </div>

      {/* Main Two-Column Master-Detail Layout */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Sub-Column: Code Diff Viewer */}
        <div className="flex flex-1 flex-col min-w-0 border-r border-(--hairline) bg-(--bg-root)">
          {/* File path header */}
          <div className="flex h-7 shrink-0 items-center justify-between border-b border-(--hairline) px-2.5 bg-(--bg-surface)/30 text-[10px]">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-(--link) font-medium">
                {selectedFile.name}
              </span>
              <span className="text-(--text-muted) truncate">
                {selectedFile.path}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0 text-[10px]">
              <span className="text-(--success)">
                +{selectedFile.additions}
              </span>
              <span className="text-(--danger)">-{selectedFile.deletions}</span>
            </div>
          </div>

          {/* Diff Lines Scroller */}
          <div className="flex-1 overflow-y-auto p-2 font-mono text-[11px] leading-relaxed select-text">
            {selectedFile.diffLines.map((line, idx) => {
              const isAdd = line.type === "add";
              const isDel = line.type === "del";
              return (
                <div
                  key={idx}
                  className={`flex items-start gap-3 px-1 py-0.5 rounded-sm ${
                    isAdd
                      ? "bg-(--tint-4) text-(--success)"
                      : isDel
                        ? "bg-(--tint-4) text-(--danger)"
                        : "text-(--text-secondary)"
                  }`}
                >
                  <span className="w-6 shrink-0 text-right select-none text-(--text-muted) text-[10px]">
                    {line.num}
                  </span>
                  <span className="whitespace-pre-wrap break-all font-mono">
                    {line.code}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sub-Column: Changes File List */}
        <div className="flex w-48 shrink-0 flex-col bg-(--bg-surface)/30 text-xs">
          <div className="flex h-7 shrink-0 items-center justify-between border-b border-(--hairline) px-2.5 text-[10px] uppercase font-semibold text-(--text-muted)">
            <span>Changes</span>
            <span className="text-(--text-secondary)">
              {CHANGED_FILES.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto py-1">
            <div className="px-2 py-1 text-[10px] font-semibold text-(--text-muted) uppercase">
              Staged Changes
            </div>
            <div className="px-3 py-1 text-[11px] text-(--text-muted)/60 italic">
              No file changes
            </div>

            <div className="mt-2 px-2 py-1 text-[10px] font-semibold text-(--text-muted) uppercase">
              Changes
            </div>
            <div className="flex flex-col gap-0.5 px-1">
              {CHANGED_FILES.map((file) => {
                const isSelected = file.name === selectedFileName;
                return (
                  <button
                    key={file.name}
                    type="button"
                    onClick={() => setSelectedFileName(file.name)}
                    className={`transition-colors motion-reduce:transition-none flex items-center justify-between px-2 py-1.5 rounded text-left cursor-pointer ${
                      isSelected
                        ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
                        : "text-(--text-secondary) hover:bg-(--bg-hover) hover:text-(--text-primary)"
                    }`}
                  >
                    <div className="flex flex-col truncate">
                      <span className="truncate text-[11px]">{file.name}</span>
                      <span className="text-[9px] text-(--text-muted) truncate">
                        {file.path}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-1 rounded ${
                        file.type === "M"
                          ? "text-(--warning)"
                          : file.type === "U"
                            ? "text-(--success)"
                            : "text-(--danger)"
                      }`}
                    >
                      {file.type}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
