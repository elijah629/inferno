"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ComponentProps } from "react";
import { warmRoute } from "@/lib/prefetch";

type ReaderLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/** Intent-based prefetch prevents a large table of contents from warming the whole book. */
export function ReaderLink({ href, prefetch = false, onMouseEnter, onMouseLeave, onFocus, ...props }: ReaderLinkProps) {
  const router = useRouter();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  function cancel() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => () => { if (timer.current !== null) clearTimeout(timer.current); }, [href]);
  return <Link href={href} {...props} prefetch={prefetch}
    onMouseEnter={event => {
      onMouseEnter?.(event);
      cancel();
      timer.current = setTimeout(() => warmRoute(router, href), 100);
    }}
    onMouseLeave={event => { onMouseLeave?.(event); cancel(); }}
    onFocus={event => { onFocus?.(event); warmRoute(router, href); }}
    onNavigate={event => {
      if (!navigator.onLine) {
        event.preventDefault();
        window.location.assign(href);
      }
    }}
  />;
}
