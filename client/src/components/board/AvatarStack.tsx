import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { avatarColor } from "@/features/boards";

import { Avatar } from "./Avatar";
import { liftFor } from "./avatarGroupShift";

interface AvatarStackProps {
  /** Optional — some card payloads omit this field entirely. */
  ids?: string[];
  size?: number;
  max?: number;
}

/** Renders avatars for raw member ids — color/initials derive from the id. */
export function AvatarStack({ ids, size = 24, max = 3 }: AvatarStackProps) {
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  const list = ids ?? [];
  if (list.length === 0) return null;

  const shown = list.slice(0, max);
  const extra = list.length - shown.length;

  return (
    <div className="flex items-center">
      {shown.map((id, index) => (
        <motion.span
          key={id}
          style={{ marginLeft: index === 0 ? 0 : -6 }}
          /* A lift, not information: nothing is hidden when it does not run, so
             the row needs no keyboard path of its own. Under reduced motion the
             offset is zero rather than a shorter transition. */
          animate={{ y: reduced ? 0 : liftFor(index, active) }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          onPointerEnter={() => setActive(index)}
          onPointerLeave={() =>
            setActive((current) => (current === index ? null : current))
          }
        >
          <Avatar member={{ id, color: avatarColor(id) }} size={size} />
        </motion.span>
      ))}

      {extra > 0 && (
        <span
          className="inline-flex items-center justify-center rounded-full border border-(--hairline) bg-(--tint-6) font-mono tabular-nums text-(--text-secondary)"
          style={{
            width: size,
            height: size,
            fontSize: Math.round(size * 0.36),
            marginLeft: -6,
            boxShadow: "0 0 0 2px var(--bg-root)",
          }}
        >
          +{extra}
        </span>
      )}
    </div>
  );
}
