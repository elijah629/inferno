import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types";

type Connection = { saveData?: boolean; effectiveType?: string };
type PrefetchRouter = { prefetch: (href: string, options?: { kind: PrefetchKind; onInvalidate?: () => void }) => void };
const recent = new Map<string, number>();
const TTL = 60_000;
const LIMIT = 12;

export function canPrefetch(): boolean {
  if (typeof navigator === "undefined" || !navigator.onLine || document.visibilityState !== "visible") return false;
  const connection = (navigator as Navigator & { connection?: Connection }).connection;
  return !connection?.saveData && !["slow-2g", "2g"].includes(connection?.effectiveType ?? "");
}

export function warmRoute(router: PrefetchRouter, href: string) {
  if (!canPrefetch() || !href.startsWith("/")) return;
  const target = new URL(href, location.origin);
  if (target.origin !== location.origin || target.pathname === location.pathname) return;
  const key = target.pathname + target.search;
  const now = Date.now();
  for (const [path, time] of recent) if (now - time > TTL) recent.delete(path);
  if (recent.has(key) || recent.size >= LIMIT) return;
  recent.set(key, now);
  router.prefetch(key, { kind: PrefetchKind.AUTO, onInvalidate: () => recent.delete(key) });
}
