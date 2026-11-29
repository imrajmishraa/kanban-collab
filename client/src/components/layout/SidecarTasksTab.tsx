import { useState, useMemo } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  FilterIcon,
  PlusSignIcon,
  Search01Icon,
  Task01Icon,
} from "@hugeicons/core-free-icons";

import type { BoardCard } from "@/types/board";
import {
  useBoardsStore,
  useBoardForPage,
  useBoardMutations,
} from "@/features/boards";
import SidecarTaskDetail from "./SidecarTaskDetail";
import SidecarTaskItem from "./SidecarTaskItem";

const FALLBACK_COLUMNS = [
  { id: "col-1", name: "To Do" },
  { id: "col-2", name: "In Progress" },
  { id: "col-3", name: "Done" },
];

const FALLBACK_TASKS: BoardCard[] = [
  {
    id: "card-1",
    columnId: "col-2",
    boardId: "board-1",
    workspaceId: "ws-1",
    title: "Implement Antigravity multi-layout workspace",
    description:
      "Connect left rail continuous resize with multi-tab right auxiliary sidecar.",
    orderIndex: 0,
    members: ["user-1"],
    labels: ["layout", "p1"],
    checklists: [
      {
        title: "Continuous left rail resizing (220px - 420px)",
        isCompleted: true,
      },
      { title: "Floating Antigravity composer bar", isCompleted: true },
      {
        title: "Sidecar tasks inspector with smooth scroll",
        isCompleted: true,
      },
    ],
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "card-2",
    columnId: "col-1",
    boardId: "board-1",
    workspaceId: "ws-1",
    title: "Add keyboard navigation to task items",
    description:
      "Support arrow up/down to navigate tasks and Space to toggle checklist items.",
    orderIndex: 1,
    members: [],
    labels: ["a11y"],
    checklists: [
      { title: "Arrow key focus management", isCompleted: false },
      { title: "Screen reader aria-live announcements", isCompleted: false },
    ],
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "card-3",
    columnId: "col-3",
    boardId: "board-1",
    workspaceId: "ws-1",
    title: "Verify terminal drawer and bottom console",
    description:
      "Integrate bottom collapsible terminal panel with command history.",
    orderIndex: 2,
    members: ["user-1"],
    labels: ["terminal"],
    checklists: [
      { title: "Terminal store state integration", isCompleted: true },
      { title: "Hotkeys and command dispatcher", isCompleted: true },
    ],
    isArchived: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function SidecarTasksTab() {
  const lastBoardId = useBoardsStore((s) => s.lastBoardId);
  const { board } = useBoardForPage(lastBoardId ?? undefined);
  const { createCard, updateCard, deleteCard } = useBoardMutations(
    lastBoardId ?? undefined,
  );

  const [localTasks, setLocalTasks] = useState<BoardCard[]>(FALLBACK_TASKS);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [filterColumn, setFilterColumn] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newColumnId, setNewColumnId] = useState("");

  const columns = useMemo(() => {
    if (board && board.columns && board.columns.length > 0) {
      return board.columns.map((col) => ({ id: col.id, name: col.name }));
    }
    return FALLBACK_COLUMNS;
  }, [board]);

  const allCards = useMemo(() => {
    if (board && board.columns && board.columns.length > 0) {
      const cards: BoardCard[] = [];
      board.columns.forEach((col) => {
        if (col.cards) {
          cards.push(...col.cards);
        }
      });
      return cards.length > 0 ? cards : localTasks;
    }
    return localTasks;
  }, [board, localTasks]);

  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      const matchesColumn =
        filterColumn === "all" || card.columnId === filterColumn;
      const matchesQuery =
        !searchQuery.trim() ||
        card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.labels.some((l) =>
          l.toLowerCase().includes(searchQuery.toLowerCase()),
        );
      return matchesColumn && matchesQuery;
    });
  }, [allCards, filterColumn, searchQuery]);

  const selectedCard = useMemo(() => {
    return allCards.find((c) => c.id === selectedTaskId) || null;
  }, [allCards, selectedTaskId]);

  const totalTasks = allCards.length;
  const completedTasks = allCards.filter((c) => {
    const col = columns.find((colItem) => colItem.id === c.columnId);
    return col?.name.toLowerCase().includes("done");
  }).length;
  const progressPercent =
    totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const targetCol = newColumnId || columns[0]?.id || "col-1";

    if (board?.id && lastBoardId) {
      createCard.mutate({
        boardId: board.id,
        columnId: targetCol,
        title: newTitle.trim(),
      });
    } else {
      const newTask: BoardCard = {
        id: `card-${Date.now()}`,
        columnId: targetCol,
        boardId: "board-1",
        workspaceId: "ws-1",
        title: newTitle.trim(),
        description: "",
        orderIndex: allCards.length,
        members: [],
        labels: ["task"],
        checklists: [],
        isArchived: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setLocalTasks((prev) => [newTask, ...prev]);
    }

    setNewTitle("");
    setIsAdding(false);
  };

  const handleUpdateTask = (updated: Partial<BoardCard>) => {
    if (!selectedTaskId) return;

    if (board?.id && lastBoardId) {
      updateCard.mutate({
        cardId: selectedTaskId,
        ...updated,
      });
    } else {
      setLocalTasks((prev) =>
        prev.map((c) => (c.id === selectedTaskId ? { ...c, ...updated } : c)),
      );
    }
  };

  const handleDeleteTask = (cardId: string) => {
    if (board?.id && lastBoardId) {
      deleteCard.mutate(cardId);
    } else {
      setLocalTasks((prev) => prev.filter((c) => c.id !== cardId));
    }
    setSelectedTaskId(null);
  };

  if (selectedCard) {
    return (
      <SidecarTaskDetail
        card={selectedCard}
        columns={columns}
        onBack={() => setSelectedTaskId(null)}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
      />
    );
  }

  return (
    <div className="flex h-full flex-col min-h-0 bg-(--bg-root) text-(--text-primary) select-none">
      {/* Top Header & Stats */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-(--hairline) px-3 bg-(--bg-surface)/70">
        <div className="flex items-center gap-1.5 min-w-0">
          <HugeiconsIcon
            icon={Task01Icon}
            size={14}
            className="text-(--link) shrink-0"
          />
          <span className="text-xs font-semibold truncate">
            {board?.name || "Active Tasks"}
          </span>
          <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-(--link)/20 text-(--link) font-medium">
            {totalTasks}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding(!isAdding)}
          className="transition-colors motion-reduce:transition-none flex items-center gap-1 px-2 py-1 rounded text-xs font-medium bg-(--bg-card) border border-(--hairline) text-(--text-secondary) hover:text-(--text-primary) hover:border-(--hairline-strong) cursor-pointer"
        >
          <HugeiconsIcon icon={PlusSignIcon} size={13} />
          <span>New Task</span>
        </button>
      </div>

      {/* Progress & Search Controls */}
      <div className="p-3 border-b border-(--hairline) bg-(--bg-surface)/40 space-y-2.5 shrink-0">
        <div className="flex items-center justify-between text-[11px] text-(--text-muted)">
          <span>Overall Completion</span>
          <span className="font-mono text-[10px]">
            {completedTasks}/{totalTasks} ({progressPercent}%)
          </span>
        </div>
        <div className="w-full h-1 bg-(--bg-card) rounded-full overflow-hidden border border-(--hairline)">
          <div
            className="transition-[width] motion-reduce:transition-none duration-300 h-full bg-(--success)"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Search bar */}
        <div className="relative">
          <HugeiconsIcon
            icon={Search01Icon}
            size={12}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-(--text-muted)"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter tasks by name or tag..."
            className="w-full bg-(--bg-card) border border-(--hairline) rounded pl-7 pr-2.5 py-1 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--link) outline-none"
          />
        </div>

        {/* Column Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto min-w-0 pt-0.5">
          <button
            type="button"
            onClick={() => setFilterColumn("all")}
            className={`transition-colors motion-reduce:transition-none px-2 py-0.5 rounded text-[11px] cursor-pointer shrink-0 ${
              filterColumn === "all"
                ? "bg-(--link) text-(--bg-root) font-medium"
                : "bg-(--bg-card) text-(--text-secondary) border border-(--hairline) hover:text-(--text-primary)"
            }`}
          >
            All
          </button>
          {columns.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => setFilterColumn(col.id)}
              className={`transition-colors motion-reduce:transition-none px-2 py-0.5 rounded text-[11px] cursor-pointer shrink-0 truncate max-w-28 ${
                filterColumn === col.id
                  ? "bg-(--link) text-(--bg-root) font-medium"
                  : "bg-(--bg-card) text-(--text-secondary) border border-(--hairline) hover:text-(--text-primary)"
              }`}
            >
              {col.name}
            </button>
          ))}
        </div>
      </div>

      {/* Inline Add Task Form */}
      {isAdding && (
        <form
          onSubmit={handleCreateTask}
          className="p-3 border-b border-(--hairline) bg-(--bg-card) space-y-2"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Task title..."
            autoFocus
            className="w-full bg-(--bg-root) border border-(--hairline) rounded px-2.5 py-1.5 text-xs text-(--text-primary) placeholder:text-(--text-muted) focus:border-(--link) outline-none"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={newColumnId || columns[0]?.id}
              onChange={(e) => setNewColumnId(e.target.value)}
              className="bg-(--bg-root) border border-(--hairline) rounded px-2 py-1 text-xs text-(--text-primary) outline-none"
            >
              {columns.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.name}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="transition-colors motion-reduce:transition-none px-2 py-1 text-xs text-(--text-muted) hover:text-(--text-primary)"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="transition-colors motion-reduce:transition-none px-2.5 py-1 rounded text-xs font-medium bg-(--link) text-(--bg-root) hover:opacity-90 cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Scrollable Tasks List */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-2">
        {filteredCards.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-(--text-muted)">
            <HugeiconsIcon
              icon={FilterIcon}
              size={24}
              className="mb-2 opacity-50"
            />
            <p className="text-xs">No tasks match your criteria</p>
          </div>
        ) : (
          filteredCards.map((card) => {
            const col = columns.find((c) => c.id === card.columnId);

            return (
              <SidecarTaskItem
                key={card.id}
                card={card}
                columnName={col?.name}
                onSelect={() => setSelectedTaskId(card.id)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
