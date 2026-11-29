import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  CleanIcon,
  CommandLineIcon,
  FileCodeIcon,
  Time02Icon,
} from "@hugeicons/core-free-icons";

import { useTerminalStore, type TerminalTab } from "@/stores/terminalStore";

export default function BottomTerminalPanel() {
  const toggle = useTerminalStore((s) => s.toggle);
  const activeTab = useTerminalStore((s) => s.activeTab);
  const setActiveTab = useTerminalStore((s) => s.setActiveTab);
  const logs = useTerminalStore((s) => s.logs);
  const clearLogs = useTerminalStore((s) => s.clearLogs);
  const runCommand = useTerminalStore((s) => s.runCommand);
  const history = useTerminalStore((s) => s.history);

  const [inputVal, setInputVal] = useState("");
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (!inputVal.trim()) return;
      runCommand(inputVal);
      setInputVal("");
      setHistoryIndex(null);
      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx =
        historyIndex === null
          ? history.length - 1
          : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIdx);
      setInputVal(history[nextIdx] ?? "");
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex === null) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx >= history.length) {
        setHistoryIndex(null);
        setInputVal("");
      } else {
        setHistoryIndex(nextIdx);
        setInputVal(history[nextIdx] ?? "");
      }
      return;
    }
  };

  const getLogColor = (type: string) => {
    switch (type) {
      case "error":
        return "text-(--danger)";
      case "warn":
        return "text-(--warning)";
      case "success":
        return "text-(--success)";
      case "command":
        return "text-(--link) font-semibold";
      default:
        return "text-(--text-secondary)";
    }
  };

  const tabs: {
    id: TerminalTab;
    label: string;
    icon: typeof CommandLineIcon;
  }[] = [
    { id: "terminal", label: "Terminal", icon: CommandLineIcon },
    { id: "output", label: "Output", icon: FileCodeIcon },
    { id: "activity", label: "Activity", icon: Time02Icon },
  ];

  return (
    <div className="flex h-full w-full flex-col bg-(--bg-root) text-(--text-primary) font-mono text-xs select-none">
      {/* Top Console Toolbar */}
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-(--hairline) px-3 bg-(--bg-surface)/40">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs transition-colors motion-reduce:transition-none cursor-pointer ${
                  isSelected
                    ? "bg-(--bg-card) text-(--text-primary) font-medium border border-(--hairline)"
                    : "text-(--text-muted) hover:text-(--text-secondary) hover:bg-(--bg-surface)"
                }`}
              >
                <HugeiconsIcon icon={tab.icon} size={13} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 text-(--text-muted)">
          <button
            type="button"
            onClick={clearLogs}
            title="Clear Console"
            aria-label="Clear Console"
            className="p-1 hover:text-(--text-primary) hover:bg-(--bg-surface) rounded transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <HugeiconsIcon icon={CleanIcon} size={14} />
          </button>
          <button
            type="button"
            onClick={toggle}
            title="Close Panel (⌘`)"
            aria-label="Close Terminal"
            className="p-1 hover:text-(--text-primary) hover:bg-(--bg-surface) rounded transition-colors motion-reduce:transition-none cursor-pointer"
          >
            <HugeiconsIcon icon={Cancel01Icon} size={14} />
          </button>
        </div>
      </div>

      {/* Main Panel Content */}
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 overflow-y-auto p-3 font-mono text-[11px] leading-relaxed select-text"
      >
        {activeTab === "terminal" && (
          <div className="flex flex-col gap-1">
            {logs.map((log) => (
              <div key={log.id} className="flex items-start gap-2">
                <span className="text-(--text-muted) select-none shrink-0 font-mono text-[10px]">
                  [{log.time}]
                </span>
                <span
                  className={`whitespace-pre-wrap break-all ${getLogColor(log.type)}`}
                >
                  {log.text}
                </span>
              </div>
            ))}

            {/* Input line */}
            <div className="flex items-center gap-2 mt-1">
              <span className="text-(--success) font-semibold select-none shrink-0">
                kanban-collab $
              </span>
              <input
                ref={inputRef}
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="type a command (e.g. 'help', 'status', 'clear')..."
                className="flex-1 bg-transparent text-(--text-primary) outline-none border-none p-0 text-[11px] font-mono placeholder:text-(--text-muted)/50"
                autoComplete="off"
                spellCheck="false"
              />
            </div>
          </div>
        )}

        {activeTab === "output" && (
          <div className="flex flex-col gap-1 text-(--text-secondary)">
            <p className="text-(--success) font-semibold">
              [vite] v6.2.0 ready in 240ms
            </p>
            <p>➜ Local: http://localhost:5173/</p>
            <p>➜ Network: use --host to expose</p>
            <p className="text-(--link)">
              ➜ Layout: react-resizable-panels v4.27.0 mounted
            </p>
            <p className="text-(--text-muted)">
              [y-websocket] Connected to ws://localhost:1234 (synced)
            </p>
          </div>
        )}

        {activeTab === "activity" && (
          <div className="flex flex-col gap-1.5 text-(--text-secondary)">
            <p className="text-(--text-muted)">Real-time Board Event Stream</p>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-(--success)" />
              <span>Workspace connected: &quot;kanban-collab&quot;</span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-(--link)" />
              <span>Presence awareness: 1 user active</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
