import { ActivitySection } from "@/features/dashboard";
import { DashboardError } from "@/features/dashboard";
import { DashboardHeader } from "@/features/dashboard";
import { DashboardOverview } from "@/features/dashboard";
import { WorkspaceSection } from "@/features/dashboard";
import { DashboardSkeleton } from "@/features/dashboard";
import { useDashboard } from "@/features/dashboard";

export interface DashboardPageProps {
  className?: string;
}

/**
 * Overview (`DashboardPage`).
 *
 * Not scoped to a single workspace: summarises every workspace the user
 * belongs to plus the latest activity. Uses transitions from
 * `client/transitions/` (`page-side-by-side`, `number-pop-in`, `menu-dropdown`).
 */
export default function DashboardPage({ className }: DashboardPageProps = {}) {
  const {
    data: dashboard,
    isLoading,
    isError,
    isFetching,
    refetch,
  } = useDashboard();

  return (
    <div
      className={[
        "min-h-full bg-(--bg-root) text-(--text-primary)",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="t-page-enter mx-auto w-full max-w-7xl px-5 py-6 sm:px-6 lg:px-8">
        <DashboardHeader />

        {isLoading && <DashboardSkeleton />}

        {isError && !isLoading && (
          <DashboardError
            onRetry={() => void refetch()}
            isRetrying={isFetching}
          />
        )}

        {!isLoading && !isError && dashboard && (
          <div className="t-page-enter">
            <DashboardOverview
              workspaceCount={dashboard.stats.workspaceCount}
              boardCount={dashboard.stats.boardCount}
              taskCount={dashboard.stats.activeTaskCount}
              memberCount={dashboard.stats.memberCount}
            />

            <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
              <div className="min-w-0">
                <WorkspaceSection workspaces={dashboard.workspaces} />
              </div>

              <aside
                aria-label="Recent activity"
                className="xl:sticky xl:top-6 xl:self-start"
              >
                <ActivitySection />
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
