import { Award, Clock, Hash, ListChecks, Monitor, Shapes, Star, Tags, Timer } from "lucide-react";
import type { ReactNode } from "react";

/** Optional columns, in the order they're offered by the "+" menu. */
export const COLUMN_LABELS: Record<string, { label: string; icon: ReactNode }> = {
  status: { label: "Status", icon: <ListChecks /> },
  categories: { label: "Categorias", icon: <Tags /> },
  timeToBeat: { label: "Tempo", icon: <Timer /> },
  genres: { label: "Gênero", icon: <Shapes /> },
  score: { label: "Nota da crítica", icon: <Award /> },
  rating: { label: "Minha nota", icon: <Star /> },
  hours: { label: "Horas jogadas", icon: <Clock /> },
  platform: { label: "Plataforma", icon: <Monitor /> },
  releaseYear: { label: "Lançamento", icon: <Hash /> },
};
