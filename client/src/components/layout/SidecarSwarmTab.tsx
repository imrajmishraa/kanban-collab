import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  CheckmarkCircle02Icon,
  PlusSignIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

interface SwarmWorker {
  id: string;
  name: string;
  role: string;
  status: "working" | "waiting" | "idle";
  model: string;
  brief: string;
}

const INITIAL_WORKERS: SwarmWorker[] = [
  {
    id: "coordinator",
    name: "coordinator",
    role: "Swarm Coordinator",
    status: "waiting",
    model: "pro",
    brief: "Orchestrating layout multi-split implementation and testing.",
  },
  {
    id: "architect",
    name: "architect",
    role: "Layout Architect",
    status: "working",
    model: "flash",
    brief: "Enforce Layout.md split tree invariants across all viewports.",
  },
  {
    id: "ui-author",
    name: "ui-author",
    role: "UI Engineer",
    status: "working",
    model: "pro",
    brief: "Build Antigravity-grade multi-tab right auxiliary sidecar.",
  },
  {
    id: "verifier",
    name: "verifier",
    role: "Quality Assurance",
    status: "waiting",
    model: "flash",
    brief:
      "Verify test suite, change budget, motion lint, and build artifacts.",
  },
];

export default function SidecarSwarmTab() {
  const [workers] = useState<SwarmWorker[]>(INITIAL_WORKERS);

  const getStatusBadge = (status: SwarmWorker["status"]) => {
    switch (status) {
      case "working":
        return "bg-(--tint-6) text-(--success) border-(--hairline)";
      case "waiting":
        return "bg-(--tint-6) text-(--warning) border-(--hairline)";
      default:
        return "bg-(--bg-card) text-(--text-muted) border-(--hairline)";
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-(--bg-root) text-(--text-primary) text-xs select-none p-3 font-sans">
      {/* Swarm Title & Stats */}
      <div className="flex items-center justify-between pb-3 border-b border-(--hairline)">
        <div className="flex items-center gap-2">
          <div className="grid size-7 place-items-center rounded-lg bg-(--bg-surface) border border-(--hairline) text-(--link)">
            <HugeiconsIcon icon={UserGroupIcon} size={15} />
          </div>
          <div>
            <h3 className="font-semibold text-xs text-(--text-primary)">
              Active Swarm
            </h3>
            <p className="text-[10px] text-(--text-muted)">
              4 agents collaborating on shared board
            </p>
          </div>
        </div>

        <button
          type="button"
          className="flex items-center gap-1 px-2 py-1 rounded bg-(--bg-surface) hover:bg-(--bg-hover) text-[11px] text-(--text-secondary) border border-(--hairline) transition-colors motion-reduce:transition-none cursor-pointer"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={12} />
          <span>Add Worker</span>
        </button>
      </div>

      {/* Workers Roster */}
      <div className="flex-1 overflow-y-auto py-3 space-y-2">
        {workers.map((worker) => (
          <div
            key={worker.id}
            className="flex flex-col gap-1.5 p-2.5 rounded-lg bg-(--bg-surface)/50 border border-(--hairline) hover:border-(--hairline-strong) transition-colors motion-reduce:transition-none"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-mono text-[11px]">
                <span className="font-semibold text-(--text-primary)">
                  @{worker.name}
                </span>
                <span className="text-[10px] text-(--text-muted)">
                  ({worker.role})
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-(--bg-card) text-(--text-secondary) border border-(--hairline)">
                  {worker.model}
                </span>
                <span
                  className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${getStatusBadge(
                    worker.status,
                  )}`}
                >
                  {worker.status}
                </span>
              </div>
            </div>

            <p className="text-[11px] text-(--text-secondary) leading-relaxed">
              {worker.brief}
            </p>
          </div>
        ))}
      </div>

      {/* Swarm Footer Stats */}
      <div className="pt-2 border-t border-(--hairline) flex items-center justify-between text-[11px] text-(--text-muted)">
        <span className="flex items-center gap-1">
          <HugeiconsIcon
            icon={CheckmarkCircle02Icon}
            size={13}
            className="text-(--success)"
          />
          <span>System Healthy</span>
        </span>
        <span className="font-mono text-[10px]">
          Session: #shell/one-writer
        </span>
      </div>
    </div>
  );
}
