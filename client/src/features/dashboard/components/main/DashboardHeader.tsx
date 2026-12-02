import { HugeiconsIcon } from "@hugeicons/react";
import { Add01Icon } from "@hugeicons/core-free-icons";

import { useNewWorkspaceDialog } from "@/components/dashboard/workspace/create/newWorkspaceDialog.context";

export interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
}

export default function DashboardHeader({
  title = "Welcome back",
}: DashboardHeaderProps = {}) {
  const { open: openNewWorkspace } = useNewWorkspaceDialog();

  return (
    <header className="flex flex-col gap-6 border-b border-(--hairline) pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display mt-3 text-[22px] font-semibold tracking-tight text-(--text-primary) sm:text-[26px]">
          {title}
        </h1>

        <p className="mt-2 max-w-xl text-[12.5px] leading-5 text-(--text-secondary)">
          Here is your workspace at a{" "}
          <span className="font-medium text-(--accent) capitalize">glance</span>
        </p>
      </div>

      {/* Solid primary action with button-states polish */}
      <button
        type="button"
        onClick={openNewWorkspace}
        className="
          btn-polish btn-polish-primary
          w-fit gap-2 rounded-none rounded-tr-lg rounded-bl-lg
          bg-(--solid-bg) px-4 py-2
          text-[12px] font-semibold text-(--solid-text)
          hover:bg-(--solid-bg-hover)
          motion-reduce:transition-none
        "
      >
        <HugeiconsIcon
          icon={Add01Icon}
          size={14}
          strokeWidth={2}
          className="shrink-0"
        />
        <span>New workspace</span>
      </button>
    </header>
  );
}
