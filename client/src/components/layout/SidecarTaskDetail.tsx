import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  ArrowLeft01Icon,
  CheckmarkCircle02Icon,
  Delete02Icon,
  PlusSignIcon,
  Tag01Icon,
  Calendar01Icon,
} from "@hugeicons/core-free-icons";

import type { BoardCard, BoardCardChecklistItem } from "@/types/board";

interface SidecarTaskDetailProps {
  card: BoardCard;
  columns: { id: string; name: string }[];
  onBack: () => void;
  onUpdate: (updated: Partial<BoardCard>) => void;
  onDelete: (cardId: string) => void;
}

export default function SidecarTaskDetail({
  card,
  columns,
  onBack,
  onUpdate,
  onDelete,
}: SidecarTaskDetailProps) {
  const [title, setTitle] = useState(card.title);
  const [description, setDescription] = useState(card.description || "");
  const [columnId, setColumnId] = useState(card.columnId);
  const [checklists, setChecklists] = useState<BoardCardChecklistItem[]>(
    card.checklists || [],
  );
  const [newCheckItem, setNewCheckItem] = useState("");
  const [isSaved, setIsSaved] = useState(false);

  const completedCount = checklists.filter((item) => item.isCompleted).length;
  const progressPercent =
    checklists.length > 0
      ? Math.round((completedCount / checklists.length) * 100)
      : 0;

  const handleToggleChecklist = (index: number) => {
    const updated = checklists.map((item, idx) =>
      idx === index ? { ...item, isCompleted: !item.isCompleted } : item,
    );
    setChecklists(updated);
    onUpdate({ checklists: updated });
  };

  const handleAddCheckItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;
    const updated = [
      ...checklists,
      { title: newCheckItem.trim(), isCompleted: false },
    ];
    setChecklists(updated);
    setNewCheckItem("");
    onUpdate({ checklists: updated });
  };

  const handleRemoveCheckItem = (index: number) => {
    const updated = checklists.filter((_, idx) => idx !== index);
    setChecklists(updated);
    onUpdate({ checklists: updated });
  };

  const handleSave = () => {
    onUpdate({
      title,
      description,
      columnId,
      checklists,
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <div className="flex h-full flex-col min-h-0 bg-(--bg-root) text-(--text-primary) select-none">
      {/* Detail Header */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--hairline) px-3 bg-(--bg-surface)/70">
        <button
          type="button"
          onClick={onBack}
          className="transition-colors motion-reduce:transition-none flex items-center gap-1.5 text-xs text-(--text-muted) hover:text-(--text-primary) cursor-pointer"
        >
          <HugeiconsIcon icon={ArrowLeft01Icon} size={14} />
          <span>All Tasks</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onDelete(card.id)}
            title="Delete task"
            className="transition-colors motion-reduce:transition-none p-1.5 rounded text-(--text-muted) hover:text-(--danger) hover:bg-(--bg-hover) cursor-pointer"
          >
            <HugeiconsIcon icon={Delete02Icon} size={14} />
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="transition-colors motion-reduce:transition-none flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium bg-(--link) text-(--bg-root) hover:opacity-90 cursor-pointer"
          >
            {isSaved ? (
              <>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={13} />
                <span>Saved</span>
              </>
            ) : (
              <span>Save</span>
            )}
          </button>
        </div>
      </div>

      {/* Detail Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
        {/* Status / Column Selector */}
        <div>
          <label className="text-[10px] font-mono uppercase text-(--text-muted) block mb-1">
            Status / Column
          </label>
          <select
            value={columnId}
            onChange={(e) => {
              setColumnId(e.target.value);
              onUpdate({ columnId: e.target.value });
            }}
            className="w-full bg-(--bg-card) border border-(--hairline) rounded px-2.5 py-1.5 text-xs text-(--text-primary) focus:border-(--link) outline-none cursor-pointer"
          >
            {columns.map((col) => (
              <option key={col.id} value={col.id}>
                {col.name}
              </option>
            ))}
          </select>
        </div>

        {/* Title Input */}
        <div>
          <label className="text-[10px] font-mono uppercase text-(--text-muted) block mb-1">
            Task Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            className="w-full bg-(--bg-card) border border-(--hairline) rounded px-2.5 py-1.5 text-xs font-medium text-(--text-primary) focus:border-(--link) outline-none"
            placeholder="Task title..."
          />
        </div>

        {/* Description Textarea */}
        <div>
          <label className="text-[10px] font-mono uppercase text-(--text-muted) block mb-1">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onBlur={handleSave}
            className="w-full bg-(--bg-card) border border-(--hairline) rounded px-2.5 py-1.5 text-xs text-(--text-secondary) focus:border-(--link) outline-none resize-none leading-relaxed"
            placeholder="Add detailed task notes or context..."
          />
        </div>

        {/* Metadata info: Due date & Labels */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-(--hairline) text-[11px] text-(--text-muted)">
          {card.dueDate && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-(--bg-surface) border border-(--hairline)">
              <HugeiconsIcon icon={Calendar01Icon} size={12} />
              <span>{new Date(card.dueDate).toLocaleDateString()}</span>
            </div>
          )}
          {card.labels && card.labels.length > 0 ? (
            card.labels.map((lbl) => (
              <span
                key={lbl}
                className="flex items-center gap-1 px-2 py-0.5 rounded bg-(--tint-4) border border-(--hairline) text-(--text-secondary)"
              >
                <HugeiconsIcon icon={Tag01Icon} size={10} />
                <span>{lbl}</span>
              </span>
            ))
          ) : (
            <span className="text-[10px] text-(--text-muted)">No labels</span>
          )}
        </div>

        {/* Checklist Section */}
        <div className="pt-2 border-t border-(--hairline)">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-semibold text-(--text-primary)">
              Checklist
            </span>
            <span className="text-[10px] font-mono text-(--text-muted)">
              {completedCount}/{checklists.length} ({progressPercent}%)
            </span>
          </div>

          {/* Progress bar */}
          <div className="w-full h-1 bg-(--bg-card) rounded-full overflow-hidden mb-2.5 border border-(--hairline)">
            <div
              className="transition-[width] motion-reduce:transition-none duration-200 h-full bg-(--link)"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Checklist items list */}
          <div className="space-y-1.5 mb-2.5">
            {checklists.map((item, idx) => (
              <div
                key={`${item.title}-${idx}`}
                className="flex items-center justify-between group px-2 py-1 rounded hover:bg-(--bg-hover) text-xs"
              >
                <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                  <input
                    type="checkbox"
                    checked={item.isCompleted}
                    onChange={() => handleToggleChecklist(idx)}
                    className="rounded border-(--hairline) accent-(--link) cursor-pointer"
                  />
                  <span
                    className={`truncate text-xs ${
                      item.isCompleted
                        ? "line-through text-(--text-muted)"
                        : "text-(--text-primary)"
                    }`}
                  >
                    {item.title}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => handleRemoveCheckItem(idx)}
                  className="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus:opacity-100 text-(--text-muted) hover:text-(--danger) p-0.5 rounded cursor-pointer"
                >
                  <HugeiconsIcon icon={Delete02Icon} size={12} />
                </button>
              </div>
            ))}
          </div>

          {/* Add Checklist Item */}
          <form
            onSubmit={handleAddCheckItem}
            className="flex items-center gap-1.5"
          >
            <input
              type="text"
              value={newCheckItem}
              onChange={(e) => setNewCheckItem(e.target.value)}
              placeholder="Add checklist item..."
              className="flex-1 bg-(--bg-card) border border-(--hairline) rounded px-2 py-1 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--link) outline-none"
            />
            <button
              type="submit"
              className="transition-colors motion-reduce:transition-none px-2 py-1 rounded bg-(--bg-card) border border-(--hairline) text-xs text-(--text-secondary) hover:text-(--text-primary) hover:border-(--hairline-strong) cursor-pointer"
            >
              <HugeiconsIcon icon={PlusSignIcon} size={13} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
