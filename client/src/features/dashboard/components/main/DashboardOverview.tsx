import { HugeiconsIcon } from "@hugeicons/react";
import {
  ClipboardClockIcon,
  LayersIcon,
  SlackIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import AnimatedNumber from "@/components/feedback/AnimatedNumber";

export interface DashboardOverviewProps {
  workspaceCount: number;
  boardCount: number;
  taskCount: number;
  /** Distinct people, not a sum of workspace membership. */
  memberCount: number;
}

/**
 * The stat strip.
 *
 * Four tiles: workspaces, boards, active tasks and people. Uses
 * `AnimatedNumber` (`transitions/number-pop-in.md`) for digit-level entrance.
 */
export default function DashboardOverview({
  workspaceCount,
  boardCount,
  taskCount,
  memberCount,
}: DashboardOverviewProps) {
  const stats = [
    { label: "Workspaces", value: workspaceCount, icon: SlackIcon },
    { label: "Boards", value: boardCount, icon: LayersIcon },
    { label: "Active tasks", value: taskCount, icon: ClipboardClockIcon },
    { label: "Members", value: memberCount, icon: UserGroupIcon },
  ];

  return (
    <section aria-label="Workspace overview" className="mt-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(({ label, value, icon }) => (
          <div
            key={label}
            className="
              group relative min-w-0 rounded-xl
              border border-(--hairline) bg-(--tint-3)
              p-3.5 sm:p-4
              transition-colors duration-200 motion-reduce:transition-none
              hover:border-(--hairline-strong) hover:bg-(--bg-hover)
            "
          >
            <div className="flex items-center justify-between gap-2">
              <p className="truncate font-mono text-[9.5px] font-medium uppercase tracking-[0.14em] text-(--text-muted) sm:text-[10px] sm:tracking-[0.18em]">
                {label}
              </p>

              <HugeiconsIcon
                icon={icon}
                size={14}
                strokeWidth={1.6}
                className="shrink-0 text-(--text-subtle) transition-colors duration-200 motion-reduce:transition-none group-hover:text-(--accent)"
              />
            </div>

            <p className="mt-2.5 text-[22px] font-semibold leading-none tracking-tight text-(--text-primary) sm:mt-3 sm:text-[26px]">
              <AnimatedNumber value={value} />
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
