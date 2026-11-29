import { ui } from "@/features/boards";
import { BoardShell } from "./BoardShell";

export function BoardMessage({ title, body }: { title: string; body: string }) {
  return (
    <BoardShell>
      <div className="flex min-h-[60vh] items-center justify-center">
        <div
          className={[ui.panel, "max-w-md px-6 py-10 text-center"].join(" ")}
        >
          <span aria-hidden="true" className={ui.hairline} />
          <h1 className="font-display text-[19px] leading-[26px] font-semibold tracking-[-0.01em] text-(--text-primary)">
            {title}
          </h1>
          <p className="mt-2.5 font-sans text-[13px] leading-5 text-(--text-secondary)">
            {body}
          </p>
        </div>
      </div>
    </BoardShell>
  );
}
