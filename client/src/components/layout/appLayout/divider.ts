/**
 * The divider, in three states.
 *
 * - **at rest** it is a hairline: one pixel of `--hairline`, which is what a pane
 *   edge is in this system (`DESIGN.md` → *Depth is a hairline*).
 * - **under the pointer** it strengthens to `--hairline-strong`, so the line says it
 *   is the thing you are about to grab.
 * - **selected** — held, or reached by keyboard — it keeps that strength and grows a
 *   soft edge: a wider, blurred gradient behind the line. That is the glow, and it is
 *   a gradient rather than a shadow on purpose: shadows are the toast's and the
 *   tooltip's, and nothing else's.
 *
 * The line is the element's own 1px, so the two panes are separated by one pixel and
 * not by a border that would cost three. The grab area is the library's now
 * (`resizeTargetMinimumSize`), which is why the second pseudo-element is free to be
 * the glow instead of an invisible hit strip.
 */
export function dividerClass(open: boolean): string {
  if (!open)
    return "pointer-events-none w-0 shrink-0 overflow-hidden opacity-0";

  return [
    "relative w-px shrink-0",
    /* rest */
    "bg-(--hairline)",
    "transition-colors duration-150 motion-reduce:transition-none",
    /* the line: hairline at rest, strong when the pointer or the keyboard is on it.
       `data-separator` is the library's own state — `hover` and `active` — so the
       divider follows the drag it is actually in, not a flag we keep beside it. */
    "data-[separator=hover]:bg-(--hairline-strong)",
    "data-[separator=active]:bg-(--hairline-strong)",
    "focus-visible:bg-(--hairline-strong)",
    /* the sharp 2px line that fades at both ends */
    "after:absolute after:inset-y-0 after:left-1/2 after:w-[2px] after:-translate-x-1/2",
    "after:bg-gradient-to-b after:from-transparent after:via-(--hairline-strong) after:to-transparent",
    "after:opacity-0 after:transition-opacity after:duration-150",
    "motion-reduce:after:transition-none",
    "data-[separator=hover]:after:opacity-100",
    "data-[separator=active]:after:opacity-100",
    "focus-visible:after:opacity-100",
    /* the glow: wider, blurred, behind the line — selected only */
    "before:absolute before:inset-y-0 before:left-1/2 before:w-[7px] before:-translate-x-1/2",
    "before:bg-gradient-to-b before:from-transparent before:via-(--hairline-strong) before:to-transparent",
    "before:opacity-0 before:blur-[2px] before:transition-opacity before:duration-150",
    "motion-reduce:before:transition-none",
    "data-[separator=active]:before:opacity-60",
    "focus-visible:before:opacity-60",
  ].join(" ");
}

/**
 * The horizontal divider for vertical splits (e.g. between board and terminal).
 */
export function horizontalDividerClass(open: boolean): string {
  if (!open)
    return "pointer-events-none h-0 shrink-0 overflow-hidden opacity-0";

  return [
    "relative h-px w-full shrink-0",
    /* rest */
    "bg-(--hairline)",
    "transition-colors duration-150 motion-reduce:transition-none",
    /* the line: hairline at rest, strong when hovered/active */
    "data-[separator=hover]:bg-(--hairline-strong)",
    "data-[separator=active]:bg-(--hairline-strong)",
    "focus-visible:bg-(--hairline-strong)",
    /* the sharp 2px line that fades at both ends */
    "after:absolute after:inset-x-0 after:top-1/2 after:h-[2px] after:-translate-y-1/2",
    "after:bg-gradient-to-r after:from-transparent after:via-(--hairline-strong) after:to-transparent",
    "after:opacity-0 after:transition-opacity after:duration-150",
    "motion-reduce:after:transition-none",
    "data-[separator=hover]:after:opacity-100",
    "data-[separator=active]:after:opacity-100",
    "focus-visible:after:opacity-100",
    /* the glow */
    "before:absolute before:inset-x-0 before:top-1/2 before:h-[7px] before:-translate-y-1/2",
    "before:bg-gradient-to-r before:from-transparent before:via-(--hairline-strong) before:to-transparent",
    "before:opacity-0 before:blur-[2px] before:transition-opacity before:duration-150",
    "motion-reduce:before:transition-none",
    "data-[separator=active]:before:opacity-60",
    "focus-visible:before:opacity-60",
  ].join(" ");
}
