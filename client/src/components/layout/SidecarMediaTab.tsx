import { useState, useRef, type PointerEvent } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Comment01Icon,
  Delete02Icon,
  FullScreenIcon,
  Image01Icon,
  RotateRight01Icon,
  ZoomInIcon,
  ZoomOutIcon,
} from "@hugeicons/core-free-icons";

import { cn } from "@/lib/cn";
import { Tooltip } from "@/components/Tooltips/ToolTip";
import ArchitectureDiagram from "./ArchitectureDiagram";

interface RegionComment {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  text: string;
  author: string;
  time: string;
}

const INITIAL_COMMENTS: RegionComment[] = [
  {
    id: "c-1",
    x: 48,
    y: 28,
    w: 32,
    h: 30,
    text: "Center Workspace: Verification gates passed (54 suites, 529 tests).",
    author: "Antigravity",
    time: "now",
  },
  {
    id: "c-2",
    x: 10,
    y: 45,
    w: 22,
    h: 24,
    text: "Left Rail / Sidebar clamped to 220px - 420px bounds.",
    author: "Antigravity",
    time: "1m ago",
  },
];

export default function SidecarMediaTab() {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [comments, setComments] = useState<RegionComment[]>(INITIAL_COMMENTS);
  const [activeCommentId, setActiveCommentId] = useState<string | null>(null);

  // Selection box state
  const [isSelecting, setIsSelecting] = useState(false);
  const [draftBox, setDraftBox] = useState<{
    startX: number;
    startY: number;
    currentX: number;
    currentY: number;
  } | null>(null);
  const [pendingComment, setPendingComment] = useState<{
    x: number;
    y: number;
    w: number;
    h: number;
  } | null>(null);
  const [commentInput, setCommentInput] = useState("");

  const canvasRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => setZoom((z) => Math.min(200, z + 20));
  const handleZoomOut = () => setZoom((z) => Math.max(50, z - 20));
  const handleResetZoom = () => {
    setZoom(100);
    setRotation(0);
  };
  const handleRotate = () => setRotation((r) => (r + 90) % 360);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setIsSelecting(true);
    setDraftBox({ startX: x, startY: y, currentX: x, currentY: y });
    setPendingComment(null);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!isSelecting || !draftBox || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const currentX = Math.max(
      0,
      Math.min(100, ((e.clientX - rect.left) / rect.width) * 100),
    );
    const currentY = Math.max(
      0,
      Math.min(100, ((e.clientY - rect.top) / rect.height) * 100),
    );
    setDraftBox({ ...draftBox, currentX, currentY });
  };

  const handlePointerUp = () => {
    if (!isSelecting || !draftBox) return;
    setIsSelecting(false);

    const x = Math.min(draftBox.startX, draftBox.currentX);
    const y = Math.min(draftBox.startY, draftBox.currentY);
    const w = Math.abs(draftBox.currentX - draftBox.startX);
    const h = Math.abs(draftBox.currentY - draftBox.startY);

    if (w > 3 && h > 3) {
      setPendingComment({ x, y, w, h });
    }
    setDraftBox(null);
  };

  const handleAddComment = () => {
    if (!pendingComment || !commentInput.trim()) return;
    const newComment: RegionComment = {
      id: `c-${Date.now()}`,
      ...pendingComment,
      text: commentInput.trim(),
      author: "User",
      time: "just now",
    };
    setComments((prev) => [...prev, newComment]);
    setActiveCommentId(newComment.id);
    setPendingComment(null);
    setCommentInput("");
  };

  const handleDeleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
    if (activeCommentId === id) setActiveCommentId(null);
  };

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col bg-(--bg-base) select-none">
      {/* Subheader & Canvas Controls */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--hairline) bg-(--bg-surface)/80 px-3 backdrop-blur-sm">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1.5 text-xs font-medium text-(--text-primary)">
            <HugeiconsIcon
              icon={Image01Icon}
              size={14}
              className="text-(--link)"
            />
            <span className="truncate">Media 1795974276252 9c6d9521</span>
          </div>
          <span className="hidden sm:inline-block text-[11px] text-(--text-muted)">
            • Drag to select a region to comment
          </span>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 shrink-0">
          <Tooltip label="Zoom Out" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={handleZoomOut}
              aria-label="Zoom out"
              className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <HugeiconsIcon icon={ZoomOutIcon} size={14} />
            </button>
          </Tooltip>

          <button
            type="button"
            onClick={handleResetZoom}
            aria-label="Reset zoom"
            className="px-1.5 py-0.5 rounded text-[11px] font-mono text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
          >
            {zoom}%
          </button>

          <Tooltip label="Zoom In" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={handleZoomIn}
              aria-label="Zoom in"
              className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <HugeiconsIcon icon={ZoomInIcon} size={14} />
            </button>
          </Tooltip>

          <Tooltip label="Rotate" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={handleRotate}
              aria-label="Rotate diagram"
              className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <HugeiconsIcon icon={RotateRight01Icon} size={14} />
            </button>
          </Tooltip>

          <Tooltip label="Fit to Canvas" side="bottom" shape="solid" size="md">
            <button
              type="button"
              onClick={handleResetZoom}
              aria-label="Fit to canvas"
              className="grid size-7 place-items-center rounded text-(--text-muted) hover:text-(--text-primary) hover:bg-(--bg-hover) transition-colors motion-reduce:transition-none cursor-pointer"
            >
              <HugeiconsIcon icon={FullScreenIcon} size={14} />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="relative flex-1 min-h-0 overflow-auto flex items-center justify-center p-6 bg-(--bg-root)">
        <div
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          style={{
            transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
            transformOrigin: "center center",
          }}
          className="relative transition-transform duration-150 motion-reduce:transition-none w-full max-w-3xl aspect-[16/10] bg-(--bg-card) border border-(--hairline) rounded-xl p-6 flex flex-col items-center justify-between cursor-crosshair overflow-hidden"
        >
          {/* Architecture Diagram Nodes */}
          <ArchitectureDiagram />

          {/* Render Active Comments Pins */}
          {comments.map((comment) => (
            <div
              key={comment.id}
              style={{
                left: `${comment.x}%`,
                top: `${comment.y}%`,
                width: `${comment.w}%`,
                height: `${comment.h}%`,
              }}
              onClick={(e) => {
                e.stopPropagation();
                setActiveCommentId(comment.id);
              }}
              className={cn(
                "absolute border-2 border-dashed rounded transition-colors motion-reduce:transition-none cursor-pointer",
                activeCommentId === comment.id
                  ? "border-(--link) bg-(--link)/20"
                  : "border-(--link)/50 bg-(--link)/10 hover:border-(--link)",
              )}
            >
              <div className="absolute -top-3 -left-3 size-6 rounded-full bg-(--link) text-(--solid-text) flex items-center justify-center text-[10px] font-bold">
                <HugeiconsIcon icon={Comment01Icon} size={11} />
              </div>
            </div>
          ))}

          {/* Render In-Flight Selection Draft Box */}
          {draftBox && (
            <div
              style={{
                left: `${Math.min(draftBox.startX, draftBox.currentX)}%`,
                top: `${Math.min(draftBox.startY, draftBox.currentY)}%`,
                width: `${Math.abs(draftBox.currentX - draftBox.startX)}%`,
                height: `${Math.abs(draftBox.currentY - draftBox.startY)}%`,
              }}
              className="absolute pointer-events-none border-2 border-dashed border-(--link) bg-(--link)/15 rounded"
            />
          )}
        </div>
      </div>

      {/* Floating Comment Input or Active Comment Viewer */}
      {(pendingComment || activeCommentId) && (
        <div className="shrink-0 border-t border-(--hairline) bg-(--bg-card) p-3">
          {pendingComment ? (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-medium text-(--text-primary)">
                <span>Add Region Comment</span>
                <button
                  type="button"
                  onClick={() => setPendingComment(null)}
                  className="text-xs text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
                >
                  Cancel
                </button>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="Enter observation or feedback on this region..."
                  className="flex-1 rounded-md border border-(--hairline) bg-(--bg-surface) px-3 py-1.5 text-xs text-(--text-primary) outline-none focus:border-(--link)"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleAddComment();
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddComment}
                  disabled={!commentInput.trim()}
                  className="px-3 py-1.5 rounded-md bg-(--link) text-(--solid-text) text-xs font-medium transition-opacity motion-reduce:transition-none disabled:opacity-50 cursor-pointer"
                >
                  Post
                </button>
              </div>
            </div>
          ) : activeCommentId ? (
            (() => {
              const c = comments.find((item) => item.id === activeCommentId);
              if (!c) return null;
              return (
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 text-[11px] font-medium text-(--text-muted)">
                      <span className="text-(--link)">{c.author}</span>
                      <span>•</span>
                      <span>{c.time}</span>
                    </div>
                    <div className="text-xs text-(--text-primary)">
                      {c.text}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      aria-label="Delete comment"
                      className="p-1 rounded text-(--text-muted) hover:text-(--danger) hover:bg-(--bg-hover) cursor-pointer"
                    >
                      <HugeiconsIcon icon={Delete02Icon} size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveCommentId(null)}
                      className="text-xs text-(--text-muted) hover:text-(--text-primary) px-2 py-1 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              );
            })()
          ) : null}
        </div>
      )}
    </div>
  );
}
