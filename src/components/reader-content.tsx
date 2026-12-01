import { ArtworkImage } from "@/components/artwork-image";
import type { ReactNode } from "react";
import { ArrowUpRight, Pencil, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cantoUrl, hasPlainEnglish, roman } from "@/lib/edition";
import type { Art, Passage } from "@/lib/types";

export function PageHeading({eyebrow,title,deck,children}:{eyebrow:string;title:string;deck?:string;children?:ReactNode}) {
  return <header className="page-title"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{deck&&<p className="deck">{deck}</p>}{children}</header>;
}
export function Plate({item,n}:{item:Art;n:number}) {
  const caption=item.caption||"Historical illustration · Canto "+roman(n);
  return <figure className="plate"><div className="plate-grid">{item.images.map((im,i)=><Button key={im.src+"-"+i} variant="plain" className="art-button" data-image={im.src} data-caption={caption} aria-label="Enlarge illustration"><ArtworkImage src={im.src} sizes={item.images.length>1?"(max-width: 560px) 44vw, (max-width: 900px) 40vw, 460px":"(max-width: 560px) 92vw, (max-width: 900px) 80vw, 900px"} loading="lazy" decoding="async" alt={caption} /></Button>)}</div><figcaption>{caption}</figcaption></figure>;
}
function Verse({lines,kind,label,start}:{lines:string[];kind:string;label:string;start:number}) {
  return <div className={"translation "+kind}><div className="mobile-label">{label}</div><div className="verse">{lines.map((line,i)=><span className="verse-line" key={start+i} data-verse={start+i}>{line}</span>)}</div></div>;
}
export function PassageBlock({item,n}:{item:Passage;n:number}) {
  const {start:a,end:b}=item,key=n+":"+a, range=a+"–"+b;
  return <section className="passage" id={"line-"+a} data-start={a} data-end={b} data-key={key} tabIndex={-1}><div className="passage-head"><a className="line-label" href={"#line-"+a} title={"Link to lines "+range}>LINES {String(a).padStart(3,"0")}–{String(b).padStart(3,"0")}</a><div className="passage-actions">
    <Button variant="mini" data-copy={cantoUrl(n,a)} title="Copy passage link" aria-label={"Copy link to lines "+range}><ArrowUpRight aria-hidden="true"/></Button>
    <Button variant="mini" data-note={key} title="Annotate passage" aria-label={"Annotate lines "+range}><Pencil aria-hidden="true"/></Button>
    <Button variant="mini" data-speak={key} title="Read passage aloud" aria-label={"Read lines "+range+" aloud"}><Play aria-hidden="true"/></Button>
  </div></div><div className="parallel"><Verse lines={item.original} kind="original" label="ALLEN MANDELBAUM" start={a}/>{hasPlainEnglish(n) ? <div className="translation modern"><div className="mobile-label">PLAIN ENGLISH</div><p className="verse plain-english">{item.modern[0]}</p></div> : <Verse lines={item.modern} kind="modern" label="MODERN ENGLISH" start={a}/>}</div>
    {item.cue&&<aside className="annotation reading-cue"><strong>Keep reading:</strong> {item.cue}</aside>}{item.note&&<aside className="annotation">{item.note}</aside>}<div className="personal-note" data-personal={key} hidden />
  </section>;
}
