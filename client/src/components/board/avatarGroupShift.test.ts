import { describe, expect, it } from "vitest";

import { AVATAR_LIFT, liftFor } from "./avatarGroupShift";

/**
 * The rules these protect: `DESIGN.md` #5 caps an overshoot at 4px, and #3 says
 * one thing moves while the rest holds still. The falloff is what makes a row
 * read as one object instead of a queue of boxes.
 */
describe("liftFor", () => {
  it("moves nothing when nothing is hovered", () => {
    expect(liftFor(0, null)).toBe(0);
    expect(liftFor(3, null)).toBe(0);
  });

  it("lifts the hovered avatar by the full amount, and upward", () => {
    expect(liftFor(2, 2)).toBe(-AVATAR_LIFT);
  });

  it("lifts each neighbour less than the one before it", () => {
    const near = liftFor(3, 2);
    const far = liftFor(4, 2);

    expect(near).toBeLessThan(0);
    expect(far).toBeLessThan(0);
    expect(Math.abs(far)).toBeLessThan(Math.abs(near));
  });

  it("never exceeds the 4px ceiling, whichever avatar is hovered", () => {
    for (let active = 0; active < 5; active += 1) {
      for (let index = 0; index < 5; index += 1) {
        expect(Math.abs(liftFor(index, active))).toBeLessThanOrEqual(
          AVATAR_LIFT,
        );
      }
    }
  });

  it("falls off symmetrically, so the row leans the same both ways", () => {
    expect(liftFor(1, 2)).toBe(liftFor(3, 2));
  });
});
