import { Check, Columns3, ListChecks } from "lucide-react";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { statusDetail } from "@/lib/completion";
import { formatTimeToBeat, scoreOf } from "@/lib/igdb-info";
import { useCategories, useUpdateEntry } from "@/lib/queries";
import { useUi } from "@/lib/store";
import type { LibraryEntry } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Cover } from "@/components/game/cover";
import { CategoryTags, StatusSelect } from "@/components/game/tags";
import { BulkBar } from "./bulk-bar";
import { COLUMN_LABELS } from "./table-columns";

/** Short facts of a row, in the order of the chosen columns. */
function facts(entry: LibraryEntry, columns: string[]): string[] {
  const value: Record<string, string | null> = {
    timeToBeat: formatTimeToBeat(entry.timeToBeat),
    genres: entry.genres.slice(0, 2).join(", ") || null,
    score: scoreOf(entry) !== null ? `Crítica ${scoreOf(entry)}` : null,
    rating: entry.rating !== null ? `★ ${entry.rating}/5` : null,
    hours: entry.hours !== null ? `${entry.hours} h jogadas` : null,
    platform: entry.platform,
    releaseYear: entry.releaseYear?.toString() ?? null,
  };
  return columns.flatMap((c) => value[c] ?? []);
}

/** The "table" on phones: one row per game, showing the same columns chosen for the table. */
export function MobileList({ entries, platforms }: { entries: LibraryEntry[]; platforms: string[] }) {
  const navigate = useNavigate();
  const { data: categories = [] } = useCategories();
  const { mutate: updateEntry } = useUpdateEntry();
  const columns = useUi((s) => s.tableColumns);
  const setColumns = useUi((s) => s.setTableColumns);
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(() => new Set());
  const selectedEntries = useMemo(() => entries.filter((e) => selected.has(e.id)), [entries, selected]);
  const allSelected = entries.length > 0 && selectedEntries.length === entries.length;

  const stopSelecting = () => {
    setSelecting(false);
    setSelected(new Set());
  };
  const toggle = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  const toggleColumn = (id: string) => setColumns(columns.includes(id) ? columns.filter((c) => c !== id) : [...columns, id]);

  return (
    <>
      <div className="mb-1 flex items-center justify-between">
        {selecting ? (
          <>
            <Button size="sm" variant="subtle" onClick={() => setSelected(allSelected ? new Set() : new Set(entries.map((e) => e.id)))}>
              {allSelected ? "Desmarcar todos" : "Marcar todos"}
            </Button>
            <Button size="sm" variant="subtle" className="text-primary" onClick={stopSelecting}>
              Concluir
            </Button>
          </>
        ) : (
          <>
            <Button size="sm" variant="subtle" className="-ml-3" onClick={() => setSelecting(true)}>
              <ListChecks /> Selecionar
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="subtle" className="-mr-3">
                  <Columns3 /> Campos
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mostrar na lista</DropdownMenuLabel>
                {Object.entries(COLUMN_LABELS).map(([id, { label, icon }]) => (
                  <DropdownMenuItem key={id} onSelect={(e) => (e.preventDefault(), toggleColumn(id))}>
                    {icon}
                    {label}
                    {columns.includes(id) && <Check className="ml-auto" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>

      {selectedEntries.length > 0 && (
        <BulkBar selected={selectedEntries} platforms={platforms} onClear={() => setSelected(new Set())} />
      )}

      <ul className="-mx-4 divide-y divide-border border-y border-border">
        {entries.map((e) => {
          const score = scoreOf(e);
          const details = facts(e, columns);
          const checked = selected.has(e.id);
          const open = () => (selecting ? toggle(e.id) : navigate(`/game/${e.id}`));
          return (
            <li key={e.id} className={cn("flex items-center gap-3 px-4 py-3 active:bg-accent", checked && "bg-primary/10")} onClick={open}>
              {selecting && (
                <input
                  type="checkbox"
                  aria-label={`Selecionar ${e.name}`}
                  checked={checked}
                  onClick={(ev) => ev.stopPropagation()}
                  onChange={() => toggle(e.id)}
                  className="size-5 shrink-0 accent-[var(--primary)]"
                />
              )}
              <Cover url={e.coverUrl} name={e.name} className="h-20 w-15 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1 space-y-1">
                <button
                  className="line-clamp-2 text-left text-base font-semibold leading-snug"
                  onClick={(ev) => (ev.stopPropagation(), open())}
                >
                  {e.name}
                  {score !== null && <span className="font-normal text-muted-foreground"> ({score})</span>}
                </button>
                <div className="flex flex-wrap items-center gap-x-2">
                  {columns.includes("status") && (
                    <StatusSelect
                      className="-ml-1 min-h-8"
                      value={e.status}
                      detail={statusDetail(e)}
                      onChange={(status) => updateEntry({ entry: e, patch: { status } })}
                      targetYear={e.targetYear}
                      onTargetYear={(targetYear) => updateEntry({ entry: e, patch: { targetYear } })}
                    />
                  )}
                  {details.length > 0 && <span className="text-[13px] text-muted-foreground">{details.join(" · ")}</span>}
                </div>
                {columns.includes("categories") && e.categoryIds.length > 0 && (
                  <CategoryTags ids={e.categoryIds} categories={categories} max={3} fit />
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
