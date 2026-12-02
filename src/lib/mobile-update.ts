import { useQuery } from "@tanstack/react-query";
import { getVersion } from "@tauri-apps/api/app";
import { openUrl } from "@tauri-apps/plugin-opener";
import { toast } from "./toast";
import { isMobile } from "./utils";

const REPO = "JesusGabriel4002/Game-Organizer";
/** GitHub redirects it to the newest release. */
const LATEST_RELEASE_URL = `https://github.com/${REPO}/releases/latest`;
const CHECK_EVERY = 6 * 60 * 60_000;

/** "0.10.0" is newer than "0.9.3"; a leading "v" is ignored. */
export function isNewerVersion(candidate: string, current: string): boolean {
  const parse = (v: string) => v.replace(/^v/, "").split(".").map((n) => Number.parseInt(n, 10) || 0);
  const a = parse(candidate);
  const b = parse(current);
  for (let i = 0; i < 3; i++) {
    if ((a[i] ?? 0) !== (b[i] ?? 0)) return (a[i] ?? 0) > (b[i] ?? 0);
  }
  return false;
}

async function findUpdate(): Promise<string | null> {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: { Accept: "application/vnd.github+json" },
  });
  if (!res.ok) throw new Error(`GitHub respondeu ${res.status}`);
  const release = (await res.json()) as { tag_name: string; assets: { name: string }[] };
  // The APK is attached some minutes after the release is created; until then there's nothing to install.
  if (!release.assets.some((a) => a.name.endsWith(".apk"))) return null;
  return isNewerVersion(release.tag_name, await getVersion()) ? release.tag_name.replace(/^v/, "") : null;
}

/** Newer version available for the phone app, or null. Desktop updates itself. */
export function useMobileUpdate(): string | null {
  const { data } = useQuery({
    queryKey: ["mobile-update"],
    queryFn: findUpdate,
    enabled: isMobile(),
    staleTime: CHECK_EVERY,
    refetchInterval: CHECK_EVERY,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: false,
  });
  return data ?? null;
}

export async function openLatestRelease() {
  try {
    await openUrl(LATEST_RELEASE_URL);
  } catch {
    toast.error("Não foi possível abrir o navegador.");
  }
}
