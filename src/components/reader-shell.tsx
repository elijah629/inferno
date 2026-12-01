import { ReadingTime } from "@/components/reading-time";
import { cantoReadingWords } from "@/lib/edition-reading-time";
import { ReaderLink } from "@/components/reader-link";
import type { ReactNode } from "react";
import { Menu, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cantoUrl, manifest, roman } from "@/lib/edition";

const sections = [["Map","/map/"],["Glossary","/glossary/"],["Gallery","/gallery/"],["Study","/study/"]] as const;

function DialogHeading({ children, label }: { children:ReactNode;label:string }) {
  return <div className="dialog-head"><h2>{children}</h2><Button variant="icon" data-close="" aria-label={label}><X aria-hidden="true" /></Button></div>;
}
export function ReaderDialogs() {
  return <>
    <dialog id="search-dialog" className="panel" aria-label="Search the Inferno">
      <DialogHeading label="Close search">Search the Inferno</DialogHeading>
      <label htmlFor="global-query" className="sr">Search both translations and notes</label>
      <Input type="search" id="global-query" placeholder="Search verses, notes, or names…" autoComplete="off" />
      <div className="search-filters"><label htmlFor="search-scope">Search in</label><select id="search-scope" defaultValue="all"><option value="all">All text</option><option value="original">Mandelbaum</option><option value="modern">Modern English</option><option value="note">Annotations</option></select></div>
      <p className="small muted" id="search-status" role="status">Search across all 34 cantos.</p><div id="search-results" />
    </dialog>
    <dialog id="settings-dialog" className="panel" aria-label="Reading settings">
      <DialogHeading label="Close settings">Reading settings</DialogHeading>
      <label>Appearance<select id="theme" defaultValue="system"><option value="system">System (default)</option><option value="paper">Paper</option><option value="sepia">Sepia</option><option value="dark">Dark</option></select></label>
      <label>Text size <output id="size-value" /><Input id="size" type="range" min="17" max="28" step="1" defaultValue="21" /></label>
      <label>Line spacing <output id="leading-value" /><Input id="leading" type="range" min="1.25" max="1.85" step="0.05" defaultValue="1.5" /></label>
      <label>Reading width<select id="width" defaultValue="normal"><option value="normal">Book width</option><option value="wide">Wide</option><option value="narrow">Focused</option></select></label>
      <label>Reading speed <output id="reading-wpm-value">150 words/min</output><Input type="range" id="reading-wpm" min="80" max="300" step="10" defaultValue="150" /></label><p className="small muted">Estimates include the selected translation(s) and visible annotations, but not illustrations or study pauses.</p>
      <label>Translation<select id="mode-settings" defaultValue="parallel"><option value="parallel">Parallel</option><option value="modern">Modern English</option><option value="original">Mandelbaum</option></select></label>
      <label className="check"><Input type="checkbox" id="notes-setting" defaultChecked /> Show editorial annotations</label>
      <label className="check"><Input type="checkbox" id="art-setting" defaultChecked /> Show illustrations</label>
      <Button variant="plain" id="reset-settings">Reset reading settings</Button>
      <hr /><h3>Offline edition</h3><p className="small muted">Save the complete book and artwork on this device for offline reading.</p>
      <Button variant="plain" id="offline-save">Save complete book</Button><p id="offline-status" className="small muted" role="status" />
    </dialog>
    <dialog id="note-dialog" className="panel" aria-label="Personal annotation">
      <DialogHeading label="Close annotation">Personal annotation</DialogHeading><p className="muted" id="note-target" />
      <label htmlFor="note-text">Your note</label><textarea id="note-text" rows={6} placeholder="What stands out about this passage?" />
      <label className="check"><Input type="checkbox" id="highlight-setting" /> Highlight this passage</label>
      <div className="button-row"><Button variant="default" id="note-save">Save note</Button><Button variant="plain" id="note-delete">Delete</Button></div>
      <p className="small muted">Saved on this device only.</p>
    </dialog>
    <dialog id="image-dialog" className="image-dialog" aria-label="Illustration"><Button variant="icon" data-close="" aria-label="Close illustration"><X aria-hidden="true" /></Button><img id="zoom-image" alt="" /><p id="zoom-caption" /></dialog>
    <div id="toast" role="status" className="toast" hidden />
  </>;
}

export function ReaderShell({ children }: {children:ReactNode}) {
  return <>
    <a className="skip" href="#main">Skip to reading</a>
    <header className="masthead"><div className="mast-inner">
      <Button variant="icon" id="menu" aria-expanded={false} aria-controls="sidebar" title="Table of contents"><Menu aria-hidden="true"/><span className="sr">Contents</span></Button>
      <ReaderLink className="brand" href="/"><small>THE DIVINE COMEDY</small><strong>Inferno<span>.</span></strong></ReaderLink>
      <nav className="topnav" aria-label="Sections">{sections.map(([label,href])=><ReaderLink key={href} href={href}>{label}</ReaderLink>)}</nav>
      <div className="header-actions"><Button variant="ghost" id="search-open" title="Search the book (/)" aria-label="Search the book"><Search aria-hidden="true"/><span className="desktop-label"> Search</span></Button><Button variant="ghost" id="settings-open" title="Reading settings" aria-label="Reading settings">Aa</Button></div>
    </div><div className="progress-track"><div id="progress-bar" /></div></header>
    <div className="shell">
      <aside id="sidebar" aria-label="Contents"><div className="side-head"><span className="eyebrow">VOLUME I / 34 CANTOS</span><h2>Contents</h2><label className="sr" htmlFor="toc-filter">Filter cantos</label><Input type="search" id="toc-filter" placeholder="Find a canto…" /><div id="completion-summary" className="small muted" /></div>
        <nav id="toc" aria-label="Cantos">{manifest.chapters.map(c=><ReaderLink key={c.number} className="toc-entry" href={cantoUrl(c.number)} data-canto={c.number} prefetch={false}><span className="toc-num">{roman(c.number)}</span><span>{c.title}<small className="toc-done" data-completed={c.number} /><span className="toc-reading-time"><ReadingTime words={cantoReadingWords(c.number)} compact/></span></span></ReaderLink>)}</nav>
        <div className="side-links"><ReaderLink href="/map/">Map of Hell</ReaderLink><ReaderLink href="/glossary/">Glossary</ReaderLink><ReaderLink href="/gallery/">Illustrations</ReaderLink><ReaderLink href="/study/">Study &amp; notes</ReaderLink><ReaderLink href="/guide/">Reading guide &amp; credits</ReaderLink></div>
      </aside>
      <Button variant="plain" className="scrim" id="scrim" aria-label="Close contents" hidden />
      <main id="main" tabIndex={-1}>{children}<footer><span>DANTE ALIGHIERI · INFERNO</span><ReaderLink href="/guide/">Edition notes &amp; sources</ReaderLink></footer></main>
    </div>
    <ReaderDialogs />
  </>;
}
