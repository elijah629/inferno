import { ReadingTime } from "@/components/reading-time";
import { cantoReadingWords, rangeReadingWords } from "@/lib/edition-reading-time";
import { getReadingRecap } from "@/lib/recaps";
import { ReadingRecap } from "@/components/reading-recap";
import { ReaderLink } from "@/components/reader-link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PassageBlock, Plate } from "@/components/reader-content";
import { cantoUrl, getChapter, hasPlainEnglish, manifest, roman } from "@/lib/edition";

export const dynamicParams=false;
type Props={params:Promise<{id:string}>};
export function generateStaticParams(){return manifest.chapters.map(c=>({id:String(c.number).padStart(2,"0")}));}
async function chapterFrom(params:Props["params"]) {
  const {id}=await params,n=Number(id);
  if(!Number.isInteger(n)||n<1||n>34||id!==String(n).padStart(2,"0"))notFound();
  return getChapter(n);
}
export async function generateMetadata({params}:Props):Promise<Metadata>{
  const c=await chapterFrom(params);
  return {title:"Canto "+roman(c.number)+" — "+c.title,description:c.subtitle+". Read the aligned translations, artwork, and annotations.",alternates:{canonical:cantoUrl(c.number)}};
}
export default async function CantoPage({params}:Props){
  const c=await chapterFrom(params),n=c.number,heading="Canto "+roman(n),recap=getReadingRecap(n),plain=hasPlainEnglish(n);
  return <>
    <section className="chapter-title" data-reader-canto={n}><nav className="breadcrumb" aria-label="Breadcrumb"><ReaderLink href="/">Inferno</ReaderLink><span>/</span><span>{heading}</span></nav><div className="chapter-kicker"><span className="eyebrow">CANTO {roman(n)} / XXXIV</span><span className="canto-reading-meta small muted"><span>{c.lineCount} lines</span><ReadingTime words={cantoReadingWords(n)}/></span></div><h1>{c.title}</h1><p className="deck">{c.subtitle}</p><div className="title-rule"/></section>
    {recap&&<ReadingRecap recap={recap}/>}
    {(n===1||n===7||n===13)&&<div className="reading-block-time"><span>Reading block · Cantos {roman(n)}–{roman(n+5)}</span><ReadingTime words={rangeReadingWords(n,n+5)}/></div>}
    <div className="reader-controls"><div className="reader-control-row"><label className="sr" htmlFor="canto-select">Select canto</label><select id="canto-select" defaultValue={cantoUrl(n)}>{manifest.chapters.map(x=><option key={x.number} value={cantoUrl(x.number)}>{roman(x.number)} · {x.title}</option>)}</select><div className="mode-switch" role="group" aria-label="Translation mode">{[["parallel","Parallel"],["modern",plain?"Plain English":"Modern"],["original","Mandelbaum"]].map(([value,label])=><Button key={value} variant="plain" data-mode={value} aria-pressed={value==="parallel"}>{label}</Button>)}</div><Button variant="ghost" id="bookmark-canto" aria-pressed={false} title="Bookmark canto">☆ <span className="desktop-label">Bookmark</span></Button></div>
    <div className="reader-control-row second-row"><Button variant="ghost" id="notes-toggle" aria-pressed={true}>Notes on</Button><Button variant="ghost" id="focus-toggle" aria-pressed={false}>Focus</Button><Button variant="ghost" id="listen-toggle" aria-pressed={false}>Listen</Button><form id="jump-form"><label htmlFor="jump-line" className="small muted">Line</label><Input type="number" id="jump-line" min={1} max={c.lineCount} placeholder={"1–"+c.lineCount} required /><Button variant="plain" type="submit">Go</Button></form></div></div>
    {plain&&<p className="small muted plain-edition-note">Plain English retells each numbered passage in prose. Use Mandelbaum for exact verse and quotations.</p>}
    <div className="reader" id="reader" data-mode="parallel"><div className="column-head"><span className="original-head">ALLEN MANDELBAUM</span><span className="modern-head">{plain?"PLAIN ENGLISH":"MODERN ENGLISH"}</span></div>{c.items.map((item,i)=>item.type==="passage"?<PassageBlock key={"verse-"+item.start} item={item} n={n}/>:item.type==="art"?<Plate key={"art-"+i} item={item} n={n}/>:<div key={"motto-"+i} className="editorial-motto"><span className="eyebrow">EDITORIAL MOTTO · NOT A VERSE QUOTATION</span><p>{item.text}</p></div>)}</div>
    <div className="chapter-end"><span className="eyebrow">END OF CANTO {roman(n)}</span><Button id="complete-canto" aria-pressed={false}>Mark as read</Button><div className="endnav"><ReaderLink className="secondary" href={n>1?cantoUrl(n-1):"/"}>{n>1?"← Canto "+roman(n-1):"← Contents"}</ReaderLink><ReaderLink className="primary" href={n<34?cantoUrl(n+1):"/"}>{n<34?"Canto "+roman(n+1)+" →":"Back to contents →"}</ReaderLink></div></div>
  </>;
}
