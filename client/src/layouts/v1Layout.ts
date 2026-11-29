import type { Layout } from "@/lib/shellLayout";

/**
 * The v1 shell's three-sibling maths, kept beside the shell that uses it.
 *
 * `?shell=0` draws one group of three panes, and that shell is frozen: it does not
 * follow the model into two groups. Keeping its conversion here means the current
 * shell's `lib/shellLayout.ts` can be about the shape the product has now.
 */
export function v1ToLayout(
  groupPx: number,
  railPx: number,
  columnPx: number,
): Layout {
  const left = (railPx / groupPx) * 100;
  const right = (columnPx / groupPx) * 100;

  return {
    leftPanel: left,
    centreLayout: Math.max(0, 100 - left - right),
    rightPanel: right,
  } as Layout;
}
