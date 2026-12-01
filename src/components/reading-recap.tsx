import { ReadingTime } from "@/components/reading-time";
import { recapReadingWords } from "@/lib/edition-reading-time";
import { BookOpen } from "lucide-react";
import { ReaderLink } from "@/components/reader-link";
import { cantoUrl, roman } from "@/lib/edition";
import type { ReadingRecapData } from "@/lib/recaps";

export function ReadingRecap({recap,review=false}:{recap:ReadingRecapData;review?:boolean}){
  const range=roman(recap.start)+"–"+roman(recap.end);
  return <details className="reading-recap" id={"recap-"+recap.start+"-"+recap.end} open={review?undefined:true}>
    <summary><BookOpen aria-hidden="true"/><div><span className="eyebrow">READING RECAP · CANTOS {range}</span><h2>{recap.title}</h2><span className="small muted">{review?"Review this reading block":"Before you continue to Canto "+roman(recap.next)}</span><div className="recap-reading-time"><ReadingTime words={recapReadingWords(recap)} recap/></div></div><span className="recap-toggle" aria-hidden="true"/></summary>
    <div className="recap-body"><p className="recap-intro">{recap.intro}</p>
      <div className="recap-cantos">{recap.cantos.map(c=><article className="recap-canto" key={c.n}><h3><ReaderLink href={cantoUrl(c.n)} prefetch={false}>Canto {roman(c.n)}</ReaderLink></h3><p>{c.summary}</p><p className="recap-key"><strong>Remember:</strong> {c.key} <ReaderLink href={cantoUrl(c.n,c.line)} prefetch={false} className="small">Read passage →</ReaderLink></p></article>)}</div>
      <h3>Connections to remember</h3><ul className="recap-themes">{recap.themes.map(t=><li key={t}>{t}</li>)}</ul>
      <h3>Check your recall</h3><div className="recap-questions">{recap.questions.map(q=><details key={q.q}><summary>{q.q}</summary><p>{q.a}</p></details>)}</div>
      {!review&&<a className="secondary recap-continue" href="#reader">Continue to Canto {roman(recap.next)} →</a>}
    </div>
  </details>;
}
