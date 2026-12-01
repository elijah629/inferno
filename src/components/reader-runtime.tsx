"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { initReader } from "@/reader/enhance";
import { warmRoute } from "@/lib/prefetch";

export function ReaderRuntime(){
  const pathname=usePathname();
  const router=useRouter();
  useEffect(()=>{
    return initReader({
      navigate(href){if(navigator.onLine)router.push(href);else window.location.assign(href);},
      prefetch(href){warmRoute(router,href);},
      offlineEnabled:process.env.NODE_ENV==="production",
    });
  },[pathname,router]);
  return null;
}
