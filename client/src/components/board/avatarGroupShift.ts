/**
 * How far each avatar in a stack lifts when one of them is hovered.
 *
 * Ported from the idea behind transitions.dev's `avatar-group-hover`, not its
 * file: that recipe ships its own `--p11-*` variables, a 320ms duration and a
 * `cubic-bezier(0.34, 3.85, 0.64, 1)` return — all three are past this repo's
 * limits (`DESIGN.md` #5 and #9). The arithmetic is what was worth keeping: the
 * hovered avatar lifts most, its neighbours lift by a power falloff, so the row
 * reads as one object rather than one box moving.
 *
 * Pure on purpose: no React, no framer-motion, tested on its own.
 */

/** 4px, the ceiling `DESIGN.md` #5 puts on an overshoot. */
export const AVATAR_LIFT = 4;

/** Each step away from the hovered avatar keeps 45% of the previous lift. */
export const AVATAR_FALLOFF = 0.45;

/**
 * The `y` offset for one avatar, in pixels, negative being up.
 *
 * `active` is `null` when nothing is hovered — then nothing moves, because a
 * row that rests in a lifted pose would read as permanently selected.
 */
export function liftFor(
  index: number,
  active: number | null,
  lift = AVATAR_LIFT,
  falloff = AVATAR_FALLOFF,
): number {
  if (active === null) return 0;
  const distance = Math.abs(index - active);
  const value = -lift * Math.pow(falloff, distance);
  return Math.round(value * 100) / 100;
}
