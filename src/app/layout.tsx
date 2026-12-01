import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "@fontsource-variable/eb-garamond/wght.css";
import "@fontsource-variable/eb-garamond/wght-italic.css";
import "./globals.css";
import { ReaderShell } from "@/components/reader-shell";

export const metadata: Metadata = {
  metadataBase: new URL("https://inferno.eli.best"),
  title: {default:"Inferno — Illustrated parallel edition",template:"%s | Inferno"},
  description:"The complete illustrated Inferno by Dante Alighieri in aligned English translations, with historical artwork and study annotations.",
  icons:{icon:"/assets/icon.svg"},
  manifest:"/manifest.webmanifest",
};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",themeColor:"#fcfaf5"};

const initialTheme = "(function(){try{const s=JSON.parse(localStorage.getItem('inferno:v2-settings')||'{}');const r=document.documentElement;const t=s.theme;r.dataset.theme=t==='system'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'paper'):['paper','sepia','dark'].includes(t)?t:'paper';if(Number.isFinite(s.size))r.style.setProperty('--verse-size',Math.min(28,Math.max(17,s.size))+'px');if(Number.isFinite(s.leading))r.style.setProperty('--leading',String(Math.min(1.85,Math.max(1.25,s.leading))));if(['normal','wide','narrow'].includes(s.width))r.style.setProperty('--read-width',({normal:'1100px',wide:'1450px',narrow:'850px'})[s.width]);}catch{}})();";
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:initialTheme}} /></head><body><ReaderShell>{children}</ReaderShell><Script src="/assets/reader.js" strategy="afterInteractive" /></body></html>;
}
