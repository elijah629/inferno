import { ReadingTime } from "@/components/reading-time";
import { rangeReadingWords } from "@/lib/edition-reading-time";
import { readingRecaps } from "@/lib/recaps";
import { ReadingRecap } from "@/components/reading-recap";
import { ReaderLink } from "@/components/reader-link";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeading, Plate } from "@/components/reader-content";
import { cantoUrl, getChapters, getGlossary, manifest, paragraphs, regions, roman } from "@/lib/edition";

const sections={
  map:["Map of Hell","Navigate Dante’s Hell by region, with cantos at each stage of the descent."],
  glossary:["Glossary","Characters, mythology, theology and interpretations drawn from the reading annotations."],
  gallery:["Illustration gallery","Explore the historical illustrations and engravings that accompany the poem."],
  study:["Study and notes","Review annotations, practice glossary recall, and manage personal reading notes."],
  guide:["Reading guide and sources","Editorial approach and source credits for the complete edition."],
  offline:["Offline","Offline reading help."],
} as const;
type Section=keyof typeof sections;
type Props={params:Promise<{section:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(sections).map(section=>({section}));}
async function readSection(params:Props["params"]):Promise<Section>{
  const {section}=await params;if(!Object.hasOwn(sections,section))notFound();return section as Section;
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const section=await readSection(params),[title,description]=sections[section];return {title,description,alternates:{canonical:"/"+section+"/"},...(section==="offline"?{robots:{index:false}}:{})};
}
function MapPage(){return <><PageHeading eyebrow="GEOGRAPHY OF THE POEM" title="Map of Hell" deck="From the dark wood to the frozen lake."><p className="muted">Select a canto to descend. Transition cantos appear in more than one region; the diagram is schematic, not to scale.</p></PageHeading><div className="hell-map">{regions.map(([name,desc,a,b],i)=><section key={name} className="region" style={{"--depth":Math.min(i,7)} as CSSProperties}><div className="region-label"><span className="eyebrow">{name}</span><h2>{desc}</h2></div><div className="region-links">{Array.from({length:b-a+1},(_,j)=>a+j).map(n=><ReaderLink key={n} href={cantoUrl(n)} title={manifest.chapters[n-1]?.title} prefetch={false}>{roman(n)}</ReaderLink>)}</div></section>)}<div className="map-tip">LUCIFER · CENTER OF THE EARTH</div></div></>;}
function GlossaryPage(){return <><PageHeading eyebrow="READING COMPANION" title="Glossary" deck="People, places, and ideas."><p className="muted">Definitions excerpted from the edition’s annotations; each entry links to its passage.</p></PageHeading><label className="sr" htmlFor="glossary-filter">Filter glossary</label><Input id="glossary-filter" type="search" placeholder="Find a term…"/><div className="glossary-grid">{getGlossary().map(g=><article key={g.name} className="glossary-entry" data-glossary={g.name+" "+g.kind+" "+g.text}><span className="eyebrow">{g.kind}</span><h2>{g.name}</h2><p>{g.text}</p><ReaderLink href={cantoUrl(g.canto,g.line)} prefetch={false}>Canto {roman(g.canto)} · lines beginning {g.line} →</ReaderLink></article>)}</div></>;}
function GalleryPage(){return <><PageHeading eyebrow="ILLUSTRATED EDITION" title="Illustration gallery" deck="Historical plates and engravings."/><div className="gallery-grid">{getChapters().flatMap(c=>c.items.flatMap((item,i)=>item.type==="art"?[<article key={c.number+"-"+i} className="gallery-entry"><Plate item={item} n={c.number}/><ReaderLink href={cantoUrl(c.number)} prefetch={false}>Canto {roman(c.number)} · {c.title} →</ReaderLink></article>]:[]))}</div></>;}
function StudyPage(){return <><PageHeading eyebrow="READING COMPANION" title="Study & notes" deck="Revisit important passages."/><section className="reading-review" id="reading-review"><span className="eyebrow">CUMULATIVE REVIEW</span><h2>Cantos I–XVIII</h2><p className="small muted">Full reread · <ReadingTime words={rangeReadingWords(1,18)}/></p><p className="muted">Review the three reading blocks before revisiting the editorial notes or practicing glossary recall.</p>{readingRecaps.map(recap=><ReadingRecap key={recap.start} recap={recap} review/>)}</section><section className="study-personal"><div className="section-head"><h2>My notes &amp; highlights</h2><Button variant="plain" id="export-notes">Export notes</Button></div><p className="muted small">Your notes are saved in this browser, not on a server.</p><div id="personal-list"/><h2>Bookmarked cantos</h2><div id="bookmark-list"/></section><section className="review"><div className="section-head"><h2>Glossary recall</h2><span id="card-count" className="muted small"/></div><div className="flashcard"><span className="eyebrow">RECALL THE CONTEXT</span><h3 id="card-term"/><p id="card-answer" hidden/><div className="button-row"><Button variant="default" id="reveal-card">Reveal</Button><Button variant="plain" id="next-card">Next →</Button></div><a id="card-link" hidden>Read passage →</a></div></section><section><h2>Editorial annotations by canto</h2>{getChapters().map(c=><details key={c.number} className="study-canto"><summary>Canto {roman(c.number)} · {c.title}</summary><ul>{c.items.flatMap(i=>i.type==="passage"&&i.note?[<li key={i.start}><ReaderLink className="line-label" href={cantoUrl(c.number,i.start)} prefetch={false}>{i.start}–{i.end}</ReaderLink> {i.note}</li>]:[])}</ul></details>)}</section></>;}
function GuidePage(){return <><PageHeading eyebrow="ABOUT THIS EDITION" title="Reading guide"/><div className="prose">{paragraphs(manifest.guide).map(p=><p key={p}>{p}</p>)}<h2>Sources and editorial notes</h2>{paragraphs(manifest.sources).map(p=><p key={p}>{p}</p>)}<p>The web edition uses the same passage numbers and content as the PDF, separates artwork into optimized assets, and labels decorative editorial mottos separately from the poem. Mandelbaum’s verse breaks are restored exactly from the original archive. Modern-English verse breaks were reconstructed from the PDF’s printed wrapping; wording and numbered passage ranges are unchanged.</p></div></>;}
function OfflinePage(){return <header className="page-title"><h1>You’re offline</h1><p>This page has not been saved on your device. Return to a saved canto, or connect to the internet and select <strong>Save complete book</strong> in reading settings.</p><ReaderLink className="primary" href="/">Return to contents</ReaderLink></header>;}
export default async function SectionPage({params}:Props){
  switch(await readSection(params)){case "map":return <MapPage/>;case "glossary":return <GlossaryPage/>;case "gallery":return <GalleryPage/>;case "study":return <StudyPage/>;case "guide":return <GuidePage/>;case "offline":return <OfflinePage/>;}
}
