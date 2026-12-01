import type { Metadata, Viewport } from "next";
import { ReaderRuntime } from "@/components/reader-runtime";
import localFont from "next/font/local";

const garamond = localFont({
  src: "../generated/fonts/garamond.woff2",
  weight: "400 800",
  display: "swap",
  variable: "--font-garamond",
  preload: true,
  adjustFontFallback: "Times New Roman",
});
const garamondItalic = localFont({
  src: "../generated/fonts/garamond-italic.woff2",
  weight: "400 800",
  style: "italic",
  display: "swap",
  variable: "--font-garamond-italic",
  preload: false,
  adjustFontFallback: "Times New Roman",
});
import "./globals.css";
import { ReaderShell } from "@/components/reader-shell";

export const metadata: Metadata = {
  metadataBase: new URL("https://inferno.eli.best"),
  title: {default:"Inferno — Illustrated parallel edition",template:"%s | Inferno"},
  description:"The complete illustrated Inferno by Dante Alighieri in aligned English translations, with historical artwork and study annotations.",
  icons:{icon:"/assets/icon.svg"},
  manifest:"/manifest.webmanifest",
};
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover",colorScheme:"light dark",themeColor:"#fcfaf5"};

const initialTheme = "(function(){const r=document.documentElement;const dark=matchMedia('(prefers-color-scheme:dark)').matches;let s={};try{s=JSON.parse(localStorage.getItem('inferno:v2-settings')||'{}')||{}}catch{}r.dataset.readerMode=['original','modern','parallel'].includes(s.mode)?s.mode:'parallel';r.dataset.readerNotes=s.notes===false?'off':'on';r.dataset.readerArt=s.art===false?'off':'on';const t=s.theme;r.dataset.theme=['paper','sepia','dark'].includes(t)?t:dark?'dark':'paper';const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=r.dataset.theme==='dark'?'#191a19':r.dataset.theme==='sepia'?'#f1e7d1':'#fcfaf5';try{if(Number.isFinite(s.size))r.style.setProperty('--verse-size',Math.min(28,Math.max(17,s.size))+'px');if(Number.isFinite(s.leading))r.style.setProperty('--leading',String(Math.min(1.85,Math.max(1.25,s.leading))));if(['normal','wide','narrow'].includes(s.width))r.style.setProperty('--read-width',({normal:'1100px',wide:'1450px',narrow:'850px'})[s.width]);}catch{}})();";
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return <html lang="en" className={garamond.variable+" "+garamondItalic.variable} suppressHydrationWarning><head><script dangerouslySetInnerHTML={{__html:initialTheme}} /></head><body><ReaderShell>{children}</ReaderShell><ReaderRuntime /></body></html>;
}
