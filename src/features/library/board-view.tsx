import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { STATUS_META } from "@/lib/constants";
import { statusDetail } from "@/lib/completion";
import { formatTimeToBeat } from "@/lib/igdb-info";
import { useCategories, useUpdateEntry } from "@/lib/queries";
import type { Category, GameStatus, LibraryEntry } from "@/lib/types";
import { useIsNarrow } from "@/lib/use-media";
import { cn } from "@/lib/utils";
import { Cover } from "@/components/game/cover";
import { ScoreBadge } from "@/components/game/score-badge";
import { CategoryTags, StatusSelect, StatusTag } from "@/components/game/tags";

/** Lista de desejos and Abandonado stay out of the board; they have their own lists in the sidebar. */
const BOARD_STATUSES: GameStatus[] = ["backlog", "playing", "completed"];

function Card({ entry, categories, dragging }: { entry: LibraryEntry; categories: Category[]; dragging?: boolean }) {
  return (
    <div
      className={cn(
        "flex gap-2.5 overflow-hidden rounded-md border border-border bg-background p-2 shadow-sm transition-shadow hover:bg-accent/40",
        dragging && "rotate-1 shadow-xl",
      )}
    >
      <Cover url={entry.coverUrl} name={entry.name} className="h-16 w-12 shrink-0 rounded-sm" />
      <div className="min-w-0 flex-1 space-y-1">
        <p className="line-clamp-2 text-sm font-medium leading-snug">{entry.name}</p>
        {entry.platform && <p className="text-xs text-muted-foreground">{entry.platform}</p>}
        <CategoryTags ids={entry.categoryIds} categories={categories} max={3} fit />
      </div>
    </div>
  );
}

function DraggableCard({ entry, categories }: { entry: LibraryEntry; categories: Category[] }) {
  const navigate = useNavigate();
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: entry.id, data: entry });
  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={() => navigate(`/game/${entry.id}`)}
      className={cn("cursor-pointer touch-manipulation", isDragging && "opacity-30")}
    >
      <Card entry={entry} categories={categories} />
    </div>
  );
}

function Column({ status, entries, categories }: { status: GameStatus; entries: LibraryEntry[]; categories: Category[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <div
      ref={setNodeRef}
      className={cn("flex w-72 shrink-0 flex-col rounded-lg p-1.5 transition-colors", isOver ? "bg-accent-strong" : "bg-accent/60")}
    >
      <div className="mb-1.5 flex items-center gap-2 px-1 py-1">
        <StatusTag status={status} />
        <span className="text-sm text-muted-foreground">{entries.length}</span>
      </div>
      <div className="flex min-h-24 flex-col gap-1.5">
        {entries.map((e) => (
          <DraggableCard key={e.id} entry={e} categories={categories} />
        ))}
        {!entries.length && (
          <p className="px-1 py-6 text-center text-xs text-muted-foreground">
            Arraste jogos para “{STATUS_META[status].label}”
          </p>
        )}
      </div>
    </div>
  );
}

/** Phones: one column at a time, picked by tabs; the status tag moves the game. */
function MobileBoard({ entries }: { entries: LibraryEntry[] }) {
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { mutate: updateEntry } = useUpdateEntry();
  const [picked, setPicked] = useState<GameStatus | null>(null);
  const has = (s: GameStatus) => entries.some((e) => e.status === s);
  const current = picked ?? (["playing", "backlog", "completed"] as const).find(has) ?? "playing";
  const shown = entries.filter((e) => e.status === current);

  return (
    <div>
      <div className="sticky top-0 z-20 -mx-4 bg-background px-4 pb-3 pt-1">
        <div className="flex gap-1 rounded-xl bg-accent p-1" role="tablist">
          {BOARD_STATUSES.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={s === current}
              onClick={() => setPicked(s)}
              className={cn(
                "flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm text-muted-foreground",
                s === current && "bg-background font-semibold text-foreground shadow-sm dark:bg-accent-strong",
              )}
            >
              <span className={cn("size-2 shrink-0 rounded-full max-[359px]:hidden", STATUS_META[s].dot)} />
              <span className="truncate">{STATUS_META[s].label}</span>
              <span className="text-xs text-muted-foreground">{entries.filter((e) => e.status === s).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2.5">
        {shown.map((e) => {
          const details = [formatTimeToBeat(e.timeToBeat), e.platform].filter(Boolean).join(" · ");
          return (
            <div
              key={e.id}
              onClick={() => navigate(`/game/${e.id}`)}
              className="flex gap-3 rounded-xl border border-border p-2.5 shadow-sm active:bg-accent"
            >
              <div className="relative shrink-0">
                <Cover url={e.coverUrl} name={e.name} className="h-28 w-21 rounded-lg" />
                <ScoreBadge entry={e} className="left-1 top-1 size-7 text-xs" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <p className="line-clamp-2 text-base font-semibold leading-snug">{e.name}</p>
                {details && <p className="text-[13px] text-muted-foreground">{details}</p>}
                <CategoryTags ids={e.categoryIds} categories={categories} max={3} fit />
                <StatusSelect
                  className="-ml-1 mt-auto min-h-8 self-start"
                  value={e.status}
                  detail={statusDetail(e)}
                  onChange={(status) => updateEntry({ entry: e, patch: { status } })}
                  targetYear={e.targetYear}
                  onTargetYear={(targetYear) => updateEntry({ entry: e, patch: { targetYear } })}
                />
              </div>
            </div>
          );
        })}
        {!shown.length && (
          <p className="rounded-xl border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground">
            Nenhum jogo em “{STATUS_META[current].label}”. Toque na tag de status de um jogo para movê-lo para cá.
          </p>
        )}
      </div>
    </div>
  );
}

export function BoardView({ entries }: { entries: LibraryEntry[] }) {
  const narrow = useIsNarrow();
  return narrow ? <MobileBoard entries={entries} /> : <DesktopBoard entries={entries} />;
}

function DesktopBoard({ entries }: { entries: LibraryEntry[] }) {
  const { data: categories = [] } = useCategories();
  const { mutate: updateEntry } = useUpdateEntry();
  const [active, setActive] = useState<LibraryEntry | null>(null);
  // A small drag distance keeps simple clicks working for opening the game page.
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // On touch screens, hold to drag so a swipe still scrolls.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }),
  );

  const onDragStart = (e: DragStartEvent) => setActive((e.active.data.current as LibraryEntry) ?? null);
  const onDragEnd = (e: DragEndEvent) => {
    setActive(null);
    const entry = e.active.data.current as LibraryEntry | undefined;
    const status = e.over?.id as GameStatus | undefined;
    if (entry && status && entry.status !== status) updateEntry({ entry, patch: { status } });
  };

  return (
    <DndContext sensors={sensors} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setActive(null)}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {BOARD_STATUSES.map((s) => (
          <Column key={s} status={s} entries={entries.filter((e) => e.status === s)} categories={categories} />
        ))}
      </div>
      <DragOverlay>{active && <Card entry={active} categories={categories} dragging />}</DragOverlay>
    </DndContext>
  );
}
