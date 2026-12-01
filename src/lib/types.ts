export interface Artwork { src:string; width:number; height:number }
export interface Passage { type:"passage"; start:number; end:number; original:string[]; modern:string[]; note?:string; cue?:string; page:number }
export interface Art { type:"art"; images:Artwork[]; caption?:string; page:number }
export interface Epigraph { type:"epigraph"; text:string; page:number }
export type Item = Passage | Art | Epigraph;
export interface ChapterMeta { number:number; title:string; subtitle:string; lineCount:number; firstPage:number; file:string }
export interface Chapter extends Omit<ChapterMeta,"file"> { items:Item[] }
export interface EditionManifest { version:number; title:string; author:string; subtitle:string; guide:string[]; sources:string[]; cover:string; chapters:ChapterMeta[]; stats:{cantos:number;verseLines:number;illustrations:number;annotations:number;passages:number} }
export interface GlossaryEntry { name:string; canto:number; line:number; kind:string; text:string }
export interface SearchEntry { canto:number; start:number; end:number; original:string; modern:string; note:string }
