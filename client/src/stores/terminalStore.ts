import { create } from "zustand";

export interface TerminalLog {
  id: string;
  time: string;
  type: "info" | "warn" | "error" | "command" | "success";
  text: string;
}

export type TerminalTab = "terminal" | "output" | "activity";

interface TerminalState {
  open: boolean;
  height: number;
  activeTab: TerminalTab;
  logs: TerminalLog[];
  history: string[];

  toggle: () => void;
  setOpen: (open: boolean) => void;
  setHeight: (height: number) => void;
  setActiveTab: (tab: TerminalTab) => void;
  addLog: (entry: { type: TerminalLog["type"]; text: string }) => void;
  clearLogs: () => void;
  runCommand: (cmd: string) => void;
}

const INITIAL_LOGS: TerminalLog[] = [
  {
    id: "init-1",
    time: "00:00:01",
    type: "info",
    text: "Antigravity Workspace Shell v2.0 initialized.",
  },
  {
    id: "init-2",
    time: "00:00:01",
    type: "success",
    text: "Layout tree: Left Rail | Center (Workspace + Terminal) | Right Auxiliary.",
  },
  {
    id: "init-3",
    time: "00:00:02",
    type: "info",
    text: "Type 'help' for available commands or use ⌘` to toggle this panel.",
  },
];

const formatTime = () => {
  const d = new Date();
  return d.toTimeString().split(" ")[0] ?? "00:00:00";
};

export const useTerminalStore = create<TerminalState>((set, get) => ({
  open: false,
  height: 240,
  activeTab: "terminal",
  logs: INITIAL_LOGS,
  history: [],

  toggle: () => set((state) => ({ open: !state.open })),
  setOpen: (open) => set({ open }),
  setHeight: (height) => set({ height: Math.min(500, Math.max(120, height)) }),
  setActiveTab: (activeTab) => set({ activeTab }),

  addLog: (entry) =>
    set((state) => ({
      logs: [
        ...state.logs,
        {
          id: `${Date.now()}-${Math.random()}`,
          time: formatTime(),
          type: entry.type,
          text: entry.text,
        },
      ],
    })),

  clearLogs: () => set({ logs: [] }),

  runCommand: (rawCmd: string) => {
    const cmd = rawCmd.trim();
    if (!cmd) return;

    const time = formatTime();
    const commandLog: TerminalLog = {
      id: `${Date.now()}-cmd`,
      time,
      type: "command",
      text: `$ ${cmd}`,
    };

    const parts = cmd.split(" ");
    const command = parts[0]?.toLowerCase();

    let outputLog: TerminalLog | null = null;

    switch (command) {
      case "help":
        outputLog = {
          id: `${Date.now()}-out`,
          time,
          type: "info",
          text: "Available commands:\n  help      - Show this help message\n  status    - Display workspace layout status\n  clear     - Clear terminal logs\n  boards    - Show active boards\n  layout    - Inspect current multi-split tree\n  ping      - Check responsiveness",
        };
        break;

      case "status":
      case "layout":
        outputLog = {
          id: `${Date.now()}-out`,
          time,
          type: "success",
          text: "Shell Architecture:\n• Outer Group: Horizontal (Left Rail + Main Workspace)\n• Inner Group: Horizontal (Center Workspace + Right Auxiliary)\n• Center Split: Vertical (Kanban Board / Editor + Terminal Console)",
        };
        break;

      case "clear":
        set({ logs: [], history: [...get().history, cmd] });
        return;

      case "ping":
        outputLog = {
          id: `${Date.now()}-out`,
          time,
          type: "success",
          text: "pong! Shell latency: <1ms.",
        };
        break;

      case "boards":
        outputLog = {
          id: `${Date.now()}-out`,
          time,
          type: "info",
          text: "Connected to local board services. Real-time Yjs socket synchronization active.",
        };
        break;

      default:
        outputLog = {
          id: `${Date.now()}-out`,
          time,
          type: "error",
          text: `Command not found: "${cmd}". Type 'help' for available commands.`,
        };
        break;
    }

    set((state) => ({
      history: [...state.history, cmd],
      logs: outputLog
        ? [...state.logs, commandLog, outputLog]
        : [...state.logs, commandLog],
    }));
  },
}));
