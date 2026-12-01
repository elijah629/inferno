"use client";

import Link from "next/link";
import type { ComponentProps } from "react";

type ReaderLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { href: string };

/** Use App Router navigation online; saved HTML remains available when offline. */
export function ReaderLink({ href, ...props }: ReaderLinkProps) {
  return <Link href={href} {...props} onNavigate={(event) => {
    if (!navigator.onLine) {
      event.preventDefault();
      window.location.assign(href);
    }
  }} />;
}
