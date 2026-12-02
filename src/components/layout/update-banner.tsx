import { Download, X } from "lucide-react";
import { useState } from "react";
import { openLatestRelease, useMobileUpdate } from "@/lib/mobile-update";
import { Button } from "@/components/ui/button";

/** Phone notice of a new version. Closing it lasts until the app is opened again. */
export function UpdateBanner() {
  const version = useMobileUpdate();
  const [dismissed, setDismissed] = useState<string | null>(null);
  if (!version || dismissed === version) return null;
  return (
    <div role="status" className="flex shrink-0 items-center gap-2 border-b border-border bg-primary/10 py-2 pl-4 pr-1">
      <p className="min-w-0 flex-1 text-sm">
        <span className="font-semibold">Nova versão {version}</span>
        <span className="block text-xs text-muted-foreground">Baixe o APK na página do GitHub.</span>
      </p>
      <Button size="sm" variant="default" onClick={() => void openLatestRelease()}>
        <Download /> Baixar
      </Button>
      <Button size="icon" variant="subtle" aria-label="Fechar aviso" onClick={() => setDismissed(version)}>
        <X />
      </Button>
    </div>
  );
}
