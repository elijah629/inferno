import type { SearchEntry, ChapterMeta } from "../lib/types";
type Index={chapters:ChapterMeta[];passages:SearchEntry[]};
type Field={text:string;lower:string};
type Prepared={chapters:(ChapterMeta&{search:string})[];passages:{canto:number;start:number;end:number;fields:Record<string,Field>}[]};
export function prepareIndex(index:Index):Prepared;
export function search(index:Prepared,query:string,scope:string):{total:number;chapters:{number:number;title:string}[];passages:{canto:number;start:number;end:number;key:string;snippet:string}[]};
