import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Delete02Icon,
  Edit02Icon,
  MoreHorizontalIcon,
  PinIcon,
  Share08Icon,
} from "@hugeicons/core-free-icons";

import { BoardActionsMenuItem } from "./BoardActionsMenuItem";

interface BoardActionsMenuProps {
  onPin: () => void;
  onRename: () => void;
  onShare: () => void;
  onDelete: () => void;
  isPinned?: boolean;
}

interface MenuPosition {
  top: number;
  left: number;
  openUp: boolean;
}

const MENU_WIDTH = 128;
const MENU_HEIGHT = 168;
const MENU_GAP = 4;
const VIEWPORT_PADDING = 8;

type MenuPhase = "closed" | "entering" | "open" | "closing";

/**
 * How long the close runs. Read from the computed style so the number stays in
 * `motion/polishing.css` rather than being restated here; under
 * `prefers-reduced-motion` that token resolves to 0ms, so the menu unmounts on
 * the next tick instead of waiting out a transition nobody can see.
 */
function closeDurationMs() {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--dropdown-close-dur")
    .trim();

  const ms = parseFloat(raw);

  return Number.isFinite(ms) ? ms : 150;
}

export function BoardActionsMenu({
  onPin,
  onRename,
  onShare,
  onDelete,
  isPinned = false,
}: BoardActionsMenuProps) {
  const [phase, setPhase] = useState<MenuPhase>("closed");
  const [position, setPosition] = useState<MenuPosition | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const openFrame = useRef<number | null>(null);

  /* A synchronous copy of the phase, so a handler reads the current one without
     waiting for a render, and `closeMenu` can stay a stable callback. */
  const phaseRef = useRef<MenuPhase>("closed");

  /** True while the menu is on screen and not on its way out. */
  const open = phase === "entering" || phase === "open";

  const clearTimers = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }

    if (openFrame.current !== null) {
      window.cancelAnimationFrame(openFrame.current);
      openFrame.current = null;
    }
  }, []);

  /* A close still running at unmount would set state on a dead component. */
  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) {
        window.clearTimeout(closeTimer.current);
      }

      if (openFrame.current !== null) {
        window.cancelAnimationFrame(openFrame.current);
      }
    };
  }, []);

  const updatePosition = () => {
    const trigger = triggerRef.current;

    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;

    const shouldOpenUp =
      spaceBelow < MENU_HEIGHT + VIEWPORT_PADDING && spaceAbove > spaceBelow;

    let top = shouldOpenUp
      ? rect.top - MENU_HEIGHT - MENU_GAP
      : rect.bottom + MENU_GAP;

    let left = rect.right - MENU_WIDTH;

    // Keep menu inside viewport horizontally.
    left = Math.max(
      VIEWPORT_PADDING,
      Math.min(left, window.innerWidth - MENU_WIDTH - VIEWPORT_PADDING),
    );

    // Keep menu inside viewport vertically.
    top = Math.max(
      VIEWPORT_PADDING,
      Math.min(top, window.innerHeight - MENU_HEIGHT - VIEWPORT_PADDING),
    );

    setPosition({
      top,
      left,
      openUp: shouldOpenUp,
    });
  };

  const openMenu = () => {
    clearTimers();
    updatePosition();
    phaseRef.current = "entering";
    setPhase("entering");

    /*
     * Two frames: the menu paints once at its rest state (scale 0.97, opacity
     * 0), then `.is-open` gives the transition a value to move from. Setting
     * both in one commit would mount it already open, with no motion at all.
     */
    openFrame.current = requestAnimationFrame(() => {
      openFrame.current = requestAnimationFrame(() => {
        openFrame.current = null;
        phaseRef.current = "open";
        setPhase("open");
      });
    });
  };

  const closeMenu = useCallback(() => {
    const current = phaseRef.current;

    if (current === "closed" || current === "closing") return;

    clearTimers();
    phaseRef.current = "closing";
    setPhase("closing");

    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      phaseRef.current = "closed";
      setPhase("closed");
      setPosition(null);
    }, closeDurationMs());
  }, [clearTimers]);

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();

    if (open) {
      closeMenu();
      return;
    }

    openMenu();
  };

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;

      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }

      closeMenu();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = () => {
      updatePosition();
    };

    document.addEventListener("pointerdown", handlePointerDown);

    document.addEventListener("keydown", handleKeyDown);

    window.addEventListener("resize", handleViewportChange);

    /*
     * Capture scroll from any ancestor.
     * This is important because SidebarBoards
     * can live inside a scroll container.
     */
    window.addEventListener("scroll", handleViewportChange, true);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);

      document.removeEventListener("keydown", handleKeyDown);

      window.removeEventListener("resize", handleViewportChange);

      window.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open, closeMenu]);

  const handleAction = (callback: () => void) => (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();

    closeMenu();

    callback();
  };

  return (
    <>
      {/* Trigger */}
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label="Board actions"
        aria-haspopup="menu"
        aria-expanded={open}
        data-open={open}
        className="
          flex
          size-6
          shrink-0
          cursor-pointer
          items-center
          justify-center
          rounded-full

          bg-(--bg-root)
          text-(--text-muted)

          opacity-0
          pointer-events-none

          transition-[opacity,color,background-color]
          motion-reduce:transition-none
          duration-150

          hover:bg-(--tint-8)
          hover:text-(--text-primary)

          focus-visible:pointer-events-auto
          focus-visible:opacity-100
          focus-visible:outline-hidden
          focus-visible:ring-2
          focus-visible:ring-(--brand)/40

          group-hover/board:pointer-events-auto
          group-hover/board:opacity-100

          data-[open=true]:pointer-events-auto
          data-[open=true]:opacity-100
        "
      >
        <HugeiconsIcon icon={MoreHorizontalIcon} size={14} strokeWidth={1.8} />
      </button>

      {/* Portal Menu */}
      {phase !== "closed" &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            aria-label="Board actions"
            data-origin={position.openUp ? "bottom-right" : "top-right"}
            className={[
              "t-dropdown",
              "fixed",
              "z-99999",
              "w-32",
              "overflow-hidden",
              "rounded-lg",
              "border",
              "border-(--hairline-strong)",
              "bg-(--bg-root)",
              phase === "open" && "is-open",
              phase === "closing" && "is-closing",
            ]
              .filter(Boolean)
              .join(" ")}
            style={{
              top: position.top,
              left: position.left,
            }}
          >
            {/* Top highlight */}
            <span
              aria-hidden="true"
              className="
                pointer-events-none
                absolute
                inset-x-0
                top-0
                h-px
                bg-linear-to-r
                from-transparent
                via-white/15
                to-transparent
              "
            />

            <BoardActionsMenuItem
              icon={PinIcon}
              label={isPinned ? "Unpin" : "Pin"}
              onClick={handleAction(onPin)}
            />

            <BoardActionsMenuItem
              icon={Edit02Icon}
              label="Rename"
              onClick={handleAction(onRename)}
            />

            <BoardActionsMenuItem
              icon={Share08Icon}
              label="Share"
              onClick={handleAction(onShare)}
            />

            <div aria-hidden="true" className="my-1 h-px bg-(--tint-6)" />

            <BoardActionsMenuItem
              icon={Delete02Icon}
              label="Delete"
              onClick={handleAction(onDelete)}
              danger
            />
          </div>,
          document.body,
        )}
    </>
  );
}
