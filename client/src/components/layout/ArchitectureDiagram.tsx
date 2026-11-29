/**
 * Renders the interactive Antigravity multi-layout architecture flowchart
 * matching the user's desktop application specification diagram.
 */
export default function ArchitectureDiagram() {
  return (
    <div className="w-full h-full flex flex-col items-center justify-between pointer-events-none select-none text-[11px] font-mono">
      {/* Level 1: App Window */}
      <div className="px-4 py-2 rounded-lg border border-(--hairline) bg-(--bg-surface) text-(--text-primary) font-semibold text-center">
        App Window (Root Horizontal Split)
      </div>

      {/* Connecting Vertical Stem */}
      <div className="w-px h-6 bg-(--hairline)" />

      {/* Level 2: Top Level Split */}
      <div className="w-full grid grid-cols-3 gap-3 items-start text-center">
        <div className="p-2.5 rounded-md border border-(--link)/40 bg-(--link)/10 text-(--link) font-medium">
          <div>Left Rail / Sidebar</div>
          <div className="text-[10px] opacity-80">(220px - 420px)</div>
        </div>

        <div className="p-2.5 rounded-md border border-(--hairline) bg-(--bg-surface)/60 text-(--text-muted)">
          Resize Sash
        </div>

        <div className="p-2.5 rounded-md border border-(--hairline) bg-(--bg-surface) text-(--text-primary)">
          <div className="font-medium">Main Area (Flex)</div>
          <div className="text-[10px] text-(--text-muted)">
            Horizontal Split
          </div>
        </div>
      </div>

      {/* Connecting Stems */}
      <div className="w-full flex justify-end pr-16">
        <div className="w-px h-6 bg-(--hairline)" />
      </div>

      {/* Level 3: Nested Center Workspace & Right Sidecar */}
      <div className="w-full pl-24 grid grid-cols-2 gap-4 items-start text-center">
        {/* Center Workspace */}
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-(--link)/50 bg-(--bg-surface)">
          <div className="font-semibold text-(--text-primary)">
            Center Workspace / Editor / Chat
          </div>
          <div className="text-[10px] text-(--text-muted)">
            Vertical Split (Optional)
          </div>
          <div className="grid grid-cols-3 gap-1 pt-1 text-[9px]">
            <span className="p-1 rounded bg-(--tint-4) text-(--text-secondary)">
              Code / Chat
            </span>
            <span className="p-1 rounded bg-(--tint-2) text-(--text-muted)">
              Sash
            </span>
            <span className="p-1 rounded bg-(--tint-4) text-(--text-secondary)">
              Terminal
            </span>
          </div>
        </div>

        {/* Right Auxiliary Sidecar */}
        <div className="flex flex-col gap-2 p-3 rounded-lg border border-(--warning)/50 bg-(--warning)/10 text-(--warning)">
          <div className="font-semibold">Right Auxiliary Sidecar</div>
          <div className="text-[10px] opacity-80">
            (Tasks / Media / Swarm / Viewers)
          </div>
        </div>
      </div>
    </div>
  );
}
