import { BarChart3, Dices, Library, Plus, Target } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { usePalette } from "@/lib/store";
import { cn } from "@/lib/utils";

const itemClass =
  "flex min-w-0 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground [&_svg]:size-[22px]";

function Tab({ to, icon, label, active }: { to: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <NavLink to={to} className={cn(itemClass, active && "text-primary")}>
      {icon}
      <span className="max-w-full truncate">{label}</span>
    </NavLink>
  );
}

/** Phone tab bar: the most used pages and the add button within thumb reach. */
export function BottomNav() {
  const { pathname } = useLocation();
  const setPaletteOpen = usePalette((s) => s.setOpen);
  const inLibrary = pathname === "/" || /^\/(status|category|game)\//.test(pathname);
  return (
    <nav className="shrink-0 border-t border-border bg-sidebar px-1 pb-[var(--safe-bottom)]">
      <div className="flex h-15">
        <Tab to="/" icon={<Library />} label="Biblioteca" active={inLibrary} />
        <Tab to="/next" icon={<Dices />} label="O que jogar" active={pathname === "/next"} />
        <button onClick={() => setPaletteOpen(true)} className={itemClass} aria-label="Adicionar jogo">
          <span className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-md">
            <Plus />
          </span>
        </button>
        <Tab to="/goals" icon={<Target />} label="Metas" active={pathname === "/goals"} />
        <Tab to="/stats" icon={<BarChart3 />} label="Estatísticas" active={pathname === "/stats"} />
      </div>
    </nav>
  );
}
