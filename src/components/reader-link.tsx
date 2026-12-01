"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type ReaderLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/** Shared delegated intent prefetch avoids one timer and router subscription per link. */
export function ReaderLink({ href, prefetch = false, ...props }: ReaderLinkProps) {
  return <Link href={href} {...props} prefetch={prefetch} data-prefetch-intent=""
    onNavigate={event => {
      if (!navigator.onLine) {
        event.preventDefault();
        window.location.assign(href);
      }
    }}
  />;
}
