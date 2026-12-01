#!/usr/bin/env python3
"""Generate dependency-free static HTML from the aligned edition. No network or secrets."""
import json, html, hashlib, shutil, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]; SRC=ROOT/'src'; DATA=ROOT/'json'; OUT=ROOT/'public'
M=json.loads((DATA/'manifest.json').read_text()); C=[json.loads((DATA/c['file']).read_text()) for c in M['chapters']]
E=lambda s:html.escape(str(s),quote=True)
def roman(n):
    s=''
    for v,r in [(10,'X'),(9,'IX'),(5,'V'),(4,'IV'),(1,'I')]:
        q,n=divmod(n,v); s+=r*q
    return s
def url(n):return f'/canto/{n:02d}/'
def link(n,line=None):return url(n)+(f'#line-{line}' if line else '')
def write(path,content):
    f=OUT/path; f.parent.mkdir(parents=True,exist_ok=True); f.write_text(content,encoding='utf-8')
def dump(path,data):write(path,json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
assert len(C)==34 and [c['number'] for c in C]==list(range(1,35))
assert sum(c['lineCount'] for c in C)==4720
assert sum(i['type']=='passage' for c in C for i in c['items'])==798
assert sum(bool(i.get('note')) for c in C for i in c['items'])==128
assert sum(len(i['images']) for c in C for i in c['items'] if i['type']=='art')+1==87
for c in C:
    cursor=1
    for i in c['items']:
        if i['type']=='passage':
            assert i['start']==cursor and i['end']>=cursor and len(i['original'])==len(i['modern'])==i['end']-i['start']+1;cursor=i['end']+1
        elif i['type']=='art':
            for a in i['images']:assert (OUT/a['src'].lstrip('/')).is_file()
    assert cursor==c['lineCount']+1
assert (OUT/M['cover'].lstrip('/')).exists()
# Use only source-edition annotations for glossary definitions, with passage links.
G=[]
for name,n,prefix,kind in json.loads((SRC/'glossary.json').read_text()):
    match=next((i for i in C[n-1]['items'] if i.get('note','').lstrip('(').startswith(prefix)),None)
    if match:G.append(dict(name=name,canto=n,line=match['start'],kind=kind,text=match['note'].strip('()')))
# Expand glossary automatically from the later-canto source notes, using exact annotation snippets.
for name,n,keyword,kind in [('Pier delle Vigne',13,'Pier','Character'),('Brunetto Latini',15,'Brunetto','Character'),('Geryon',17,'Geryon','Mythology'),('Malebolge',18,'Malebolge','Geography'),('Simony',19,'Simony','Interpretation'),('Malebranche',21,'Malebranche','Mythology'),('Ulysses',26,'Ulysses','Character'),('Guido da Montefeltro',27,'Guido','Character'),('Giants',31,'giants','Mythology'),('Ugolino',33,'Ugolino','Character'),('Lucifer',34,'Lucifer','Character')]:
    match=next((i for i in C[n-1]['items'] if keyword.lower() in i.get('note','').lower()),None)
    if match:G.append(dict(name=name,canto=n,line=match['start'],kind=kind,text=match['note'].strip('()')))
G.sort(key=lambda x:x['name'].casefold())
REGIONS=[('Prologue','The dark wood and heavenly intervention',1,2),('Vestibule','The uncommitted and Acheron',3,3),('I · Limbo','Virtuous spirits outside Christian salvation',4,4),('II · Lust','The tempest',5,5),('III · Gluttony','The cold rain',6,6),('IV · Greed','The hoarders and wasters',7,7),('V · Wrath','The Styx and the approach to Dis',7,9),('VI · Heresy','The burning tombs and the order of Hell',9,11),('VII · Violence','Three rings of violence',12,17),('VIII · Fraud','The ten ditches of Malebolge',18,30),('IX · Treachery','The giants, frozen lake, and Lucifer',31,34)]

def toc(active=None):
    return ''.join(f'<a class="toc-entry{" current" if c["number"]==active else ""}" href="{url(c["number"])}" data-canto="{c["number"]}" {"aria-current=page" if c["number"]==active else ""}><span class="toc-num">{roman(c["number"])}</span><span>{E(c["title"])}<small class="toc-done" data-completed="{c["number"]}"></small></span></a>' for c in C)
def base(title,description,content,active=None,kind='page',extra=''):
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#fcfaf5"><meta name="description" content="{E(description)}"><title>{E(title)} | Inferno</title><link rel="icon" href="/assets/icon.svg" type="image/svg+xml"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/assets/styles.css"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap" rel="stylesheet"><script src="/assets/app.js" defer></script>{extra}</head><body data-page="{kind}" data-canto="{active or ''}"><a class="skip" href="#main">Skip to reading</a><header class="masthead"><div class="mast-inner"><button class="icon-button" id="menu" aria-expanded="false" aria-controls="sidebar" title="Table of contents"><span aria-hidden="true">☰</span><span class="sr">Contents</span></button><a class="brand" href="/"><small>THE DIVINE COMEDY</small><strong>Inferno<span>.</span></strong></a><nav class="topnav" aria-label="Sections"><a href="/map/">Map</a><a href="/glossary/">Glossary</a><a href="/gallery/">Gallery</a><a href="/study/">Study</a></nav><div class="header-actions"><button id="search-open" class="quiet" title="Search the book (/)" aria-label="Search the book"><span aria-hidden="true">⌕</span><span class="desktop-label"> Search</span></button><button id="settings-open" class="quiet" title="Reading settings" aria-label="Reading settings">Aa</button></div></div><div class="progress-track"><div id="progress-bar"></div></div></header><div class="shell"><aside id="sidebar" aria-label="Contents"><div class="side-head"><span class="eyebrow">VOLUME I / 34 CANTOS</span><h2>Contents</h2><label class="sr" for="toc-filter">Filter cantos</label><input type="search" id="toc-filter" placeholder="Find a canto…"><div id="completion-summary" class="small muted"></div></div><nav id="toc" aria-label="Cantos">{toc(active)}</nav><div class="side-links"><a href="/map/">Map of Hell</a><a href="/glossary/">Glossary</a><a href="/gallery/">Illustrations</a><a href="/study/">Study & notes</a><a href="/guide/">Reading guide & credits</a></div></aside><button class="scrim" id="scrim" aria-label="Close contents" hidden></button><main id="main" tabindex="-1">{content}<footer><span>DANTE ALIGHIERI · INFERNO</span><a href="/guide/">Edition notes & sources</a></footer></main></div><dialog id="search-dialog" class="panel"><div class="dialog-head"><h2>Search the Inferno</h2><button data-close aria-label="Close search">×</button></div><label for="global-query" class="sr">Search both translations and notes</label><input type="search" id="global-query" placeholder="Search verses, notes, or names…" autocomplete="off"><div class="search-filters"><label for="search-scope">Search in</label><select id="search-scope"><option value="all">All text</option><option value="original">Mandelbaum</option><option value="modern">Modern English</option><option value="note">Annotations</option></select></div><p class="small muted" id="search-status" role="status">Search across all 34 cantos.</p><div id="search-results"></div></dialog><dialog id="settings-dialog" class="panel"><div class="dialog-head"><h2>Reading settings</h2><button data-close aria-label="Close settings">×</button></div><label>Appearance<select id="theme"><option value="paper">Paper</option><option value="sepia">Sepia</option><option value="dark">Dark</option><option value="system">System</option></select></label><label>Text size <output id="size-value"></output><input id="size" type="range" min="17" max="28" step="1"></label><label>Line spacing <output id="leading-value"></output><input id="leading" type="range" min="1.25" max="1.85" step="0.05"></label><label>Reading width<select id="width"><option value="normal">Book width</option><option value="wide">Wide</option><option value="narrow">Focused</option></select></label><label>Translation<select id="mode-settings"><option value="parallel">Parallel</option><option value="modern">Modern English</option><option value="original">Mandelbaum</option></select></label><label class="check"><input type="checkbox" id="notes-setting"> Show editorial annotations</label><label class="check"><input type="checkbox" id="art-setting"> Show illustrations</label><button id="reset-settings">Reset reading settings</button><hr><h3>Offline edition</h3><p class="small muted">Save the complete book and artwork on this device for offline reading.</p><button id="offline-save">Save complete book</button><p id="offline-status" class="small muted" role="status"></p></dialog><dialog id="note-dialog" class="panel"><div class="dialog-head"><h2>Personal annotation</h2><button data-close aria-label="Close annotation">×</button></div><p class="muted" id="note-target"></p><label for="note-text">Your note</label><textarea id="note-text" rows="6" placeholder="What stands out about this passage?"></textarea><label class="check"><input type="checkbox" id="highlight-setting"> Highlight this passage</label><div class="button-row"><button id="note-save" class="primary">Save note</button><button id="note-delete">Delete</button></div><p class="small muted">Saved on this device only.</p></dialog><dialog id="image-dialog" class="image-dialog"><button data-close aria-label="Close illustration">×</button><img id="zoom-image" alt=""><p id="zoom-caption"></p></dialog><div id="toast" role="status" class="toast" hidden></div></body></html>'''

def plates(i,n):
    cap=i.get('caption') or f'Historical illustration · Canto {roman(n)}'
    imgs=''.join(f'<button class="art-button" data-image="{E(im["src"])}" data-caption="{E(cap)}" aria-label="Enlarge illustration"><img src="{E(im["src"])}" width="{im["width"]}" height="{im["height"]}" loading="lazy" decoding="async" alt="{E(cap)}"></button>' for im in i['images'])
    return f'<figure class="plate"><div class="plate-grid">{imgs}</div><figcaption>{E(cap)}</figcaption></figure>'
def verse(lines,klass,label):
    return f'<div class="translation {klass}"><div class="mobile-label">{label}</div><div class="verse">'+''.join(f'<span class="verse-line">{E(l)}</span>' for l in lines)+'</div></div>'
def passage(i,n):
    a,b=i['start'],i['end']; key=f'{n}:{a}'; note=f'<aside class="annotation">{E(i["note"])}</aside>' if i.get('note') else ''
    return f'''<section class="passage" id="line-{a}" data-start="{a}" data-end="{b}" data-key="{key}" tabindex="-1"><div class="passage-head"><a class="line-label" href="#line-{a}" title="Link to lines {a}–{b}">LINES {a:03d}–{b:03d}</a><div class="passage-actions"><button class="mini" data-copy="{link(n,a)}" title="Copy passage link" aria-label="Copy link to lines {a}–{b}">↗</button><button class="mini" data-note="{key}" title="Annotate passage" aria-label="Annotate lines {a}–{b}">✎</button><button class="mini" data-speak="{key}" title="Read passage aloud" aria-label="Read lines {a}–{b} aloud">▷</button></div></div><div class="parallel">{verse(i['original'],'original','ALLEN MANDELBAUM')}{verse(i['modern'],'modern','MODERN ENGLISH')}</div>{note}<div class="personal-note" data-personal="{key}" hidden></div></section>'''

# Home
cover=f'<img class="cover" src="{E(M["cover"])}" alt="Illustrated edition cover" fetchpriority="high">'
cards=''.join(f'<a class="chapter-card" href="{url(c["number"])}"><span class="card-num">{roman(c["number"])}</span><div><strong>{E(c["title"])}</strong><small>{E(c["subtitle"])}</small></div><span aria-hidden="true">→</span></a>' for c in C)
home=f'''<section class="hero"><div class="hero-text"><span class="eyebrow">DANTE ALIGHIERI · THE DIVINE COMEDY</span><h1>Inferno<span>.</span></h1><p class="deck">A journey through the nine circles.<br>Two English readings, one poem.</p><div class="title-rule"></div><p class="intro">Read all thirty-four cantos in Allen Mandelbaum’s verse beside a clearer modern-English adaptation, with historical illustrations and explanatory annotations.</p><div class="button-row"><a class="primary" href="{url(1)}">Begin reading <span>→</span></a><a class="secondary" id="resume" href="{url(1)}" hidden>Continue reading</a><a class="secondary" href="/map/">Explore Hell</a></div><div class="hero-stats"><div><strong>34</strong><small>Cantos</small></div><div><strong>4,720</strong><small>Verse lines</small></div><div><strong>87</strong><small>Illustrations</small></div></div></div><div class="cover-frame">{cover}<span class="eyebrow">ILLUSTRATED PARALLEL EDITION</span></div></section><section class="overview"><div class="section-head"><div><span class="eyebrow">THE DESCENT</span><h2>Choose a canto</h2></div><a href="/map/">View by circle →</a></div><div class="chapter-grid">{cards}</div></section>'''
write('index.html',base('Illustrated parallel edition','The complete 34-canto Inferno in aligned English translations, with historical artwork, explanatory notes and study tools.',home,kind='home'))
search=[]
for c in C:
    n=c['number']; heading=f'Canto {roman(n)}'; before=f'<a class="secondary" href="{url(n-1)}">← Canto {roman(n-1)}</a>' if n>1 else '<a class="secondary" href="/">← Contents</a>'; after=f'<a class="primary" href="{url(n+1)}">Canto {roman(n+1)} →</a>' if n<34 else '<a class="primary" href="/">Back to contents →</a>'
    options=''.join(f'<option value="{url(x["number"])}" {"selected" if n==x["number"] else ""}>{roman(x["number"])} · {E(x["title"])}</option>' for x in C)
    body=f'''<section class="chapter-title"><nav class="breadcrumb"><a href="/">Inferno</a><span>/</span><span>{heading}</span></nav><div class="chapter-kicker"><span class="eyebrow">CANTO {roman(n)} / XXXIV</span><span class="small muted">{c['lineCount']} lines</span></div><h1>{E(c['title'])}</h1><p class="deck">{E(c['subtitle'])}</p><div class="title-rule"></div></section><div class="reader-controls"><div class="reader-control-row"><label class="sr" for="canto-select">Select canto</label><select id="canto-select">{options}</select><div class="mode-switch" role="group" aria-label="Translation mode"><button data-mode="parallel" aria-pressed="true">Parallel</button><button data-mode="modern" aria-pressed="false">Modern</button><button data-mode="original" aria-pressed="false">Mandelbaum</button></div><button id="bookmark-canto" class="quiet" aria-pressed="false" title="Bookmark canto">☆ <span class="desktop-label">Bookmark</span></button></div><div class="reader-control-row second-row"><button id="notes-toggle" class="quiet" aria-pressed="true">Notes on</button><button id="focus-toggle" class="quiet" aria-pressed="false">Focus</button><button id="listen-toggle" class="quiet" aria-pressed="false">Listen</button><form id="jump-form"><label for="jump-line" class="small muted">Line</label><input type="number" id="jump-line" min="1" max="{c['lineCount']}" placeholder="1–{c['lineCount']}" required><button type="submit">Go</button></form></div></div><div class="reader" id="reader" data-mode="parallel"><div class="column-head"><span class="original-head">ALLEN MANDELBAUM</span><span class="modern-head">MODERN ENGLISH</span></div>'''
    for i in c['items']:
        if i['type']=='art':body+=plates(i,n)
        elif i['type']=='epigraph':body+=f'<div class="editorial-motto"><span class="eyebrow">EDITORIAL MOTTO · NOT A VERSE QUOTATION</span><p>{E(i["text"])}</p></div>'
        else:
            body+=passage(i,n)
            search.append(dict(canto=n,start=i['start'],end=i['end'],original='\n'.join(i['original']),modern='\n'.join(i['modern']),note=i.get('note','')))
    body+=f'''</div><div class="chapter-end"><span class="eyebrow">END OF CANTO {roman(n)}</span><button id="complete-canto" class="secondary" aria-pressed="false">Mark as read</button><div class="endnav">{before}{after}</div></div>'''
    write(f'canto/{n:02d}/index.html',base(heading+' — '+c['title'],c['subtitle']+'. Read the aligned translations, artwork, and annotations.',body,active=n,kind='canto'))
# Map: grouped navigable regions, with accurate overlapping transition cantos.
regions=''.join(f'<section class="region" style="--depth:{min(idx,7)}"><div class="region-label"><span class="eyebrow">{E(name)}</span><h2>{E(desc)}</h2></div><div class="region-links">'+''.join(f'<a href="{url(n)}" title="{E(C[n-1]["title"])}">{roman(n)}</a>' for n in range(a,b+1))+'</div></section>' for idx,(name,desc,a,b) in enumerate(REGIONS))
write('map/index.html',base('Map of Hell','Navigate Dante’s Hell by region, with cantos at each stage of the descent.',f'<header class="page-title"><span class="eyebrow">GEOGRAPHY OF THE POEM</span><h1>Map of Hell</h1><p class="deck">From the dark wood to the frozen lake.</p><p class="muted">Select a canto to descend. Transition cantos appear in more than one region; the diagram is schematic, not to scale.</p></header><div class="hell-map">{regions}<div class="map-tip">LUCIFER · CENTER OF THE EARTH</div></div>',kind='map'))
# Glossary and study cards, only from notes.
gloss=''.join(f'<article class="glossary-entry" data-glossary="{E(g["name"]+" "+g["kind"]+" "+g["text"])}"><span class="eyebrow">{E(g["kind"])}</span><h2>{E(g["name"])}</h2><p>{E(g["text"])}</p><a href="{link(g["canto"],g["line"])}">Canto {roman(g["canto"])} · lines beginning {g["line"]} →</a></article>' for g in G)
write('glossary/index.html',base('Glossary','Characters, mythology, theology and interpretations drawn from the reading annotations.',f'<header class="page-title"><span class="eyebrow">READING COMPANION</span><h1>Glossary</h1><p class="deck">People, places, and ideas.</p><p class="muted">Definitions excerpted from the edition’s annotations; each entry links to its passage.</p></header><label class="sr" for="glossary-filter">Filter glossary</label><input id="glossary-filter" type="search" placeholder="Find a term…"><div class="glossary-grid">{gloss}</div>',kind='glossary'))
gallery=[]
for c in C:
    for i in c['items']:
        if i['type']=='art':gallery.append(f'<article class="gallery-entry">{plates(i,c["number"])}<a href="{url(c["number"])}">Canto {roman(c["number"])} · {E(c["title"])} →</a></article>')
write('gallery/index.html',base('Illustration gallery','Explore the historical illustrations and engravings that accompany the poem.',f'<header class="page-title"><span class="eyebrow">ILLUSTRATED EDITION</span><h1>Illustration gallery</h1><p class="deck">Historical plates and engravings.</p></header><div class="gallery-grid">{"".join(gallery)}</div>',kind='gallery'))
study=[]
for c in C:
    entries=''.join(f'<li><a class="line-label" href="{link(c["number"],i["start"])}">{i["start"]}–{i["end"]}</a> {E(i["note"])}</li>' for i in c['items'] if i.get('note'))
    study.append(f'<details class="study-canto"><summary>Canto {roman(c["number"])} · {E(c["title"])}</summary><ul>{entries}</ul></details>')
write('study/index.html',base('Study and notes','Review the edition’s annotations, practice glossary recall, and manage personal reading notes.',f'<header class="page-title"><span class="eyebrow">READING COMPANION</span><h1>Study & notes</h1><p class="deck">Revisit important passages.</p></header><section class="study-personal"><div class="section-head"><h2>My notes & highlights</h2><button id="export-notes">Export notes</button></div><p class="muted small">Your notes are saved in this browser, not on a server.</p><div id="personal-list"></div><h2>Bookmarked cantos</h2><div id="bookmark-list"></div></section><section class="review"><div class="section-head"><h2>Glossary recall</h2><span id="card-count" class="muted small"></span></div><div class="flashcard"><span class="eyebrow">RECALL THE CONTEXT</span><h3 id="card-term"></h3><p id="card-answer" hidden></p><div class="button-row"><button id="reveal-card" class="primary">Reveal</button><button id="next-card">Next →</button></div><a id="card-link" hidden>Read passage →</a></div></section><section><h2>Editorial annotations by canto</h2>{"".join(study)}</section>',kind='study'))
def paragraphs(lines):
    groups=[]; buf=[]
    for l in lines[1:]:
        if re.match(r'^(The left column|The modern-English|Explanations are|The colored archival|Line numbers|Primary text\.|Clear-language verse\.|Illustrations\.|Study annotations\.|Edition structure\.)',l) and buf:groups.append(' '.join(buf));buf=[]
        buf.append(l)
    if buf:groups.append(' '.join(buf))
    return ''.join(f'<p>{E(x)}</p>' for x in groups)
write('guide/index.html',base('Reading guide and sources','Editorial approach and source credits for the complete edition.',f'<header class="page-title"><span class="eyebrow">ABOUT THIS EDITION</span><h1>Reading guide</h1></header><div class="prose">{paragraphs(M["guide"])}<h2>Sources and editorial notes</h2>{paragraphs(M["sources"])}<p>The web edition uses the same passage numbers and content as the PDF, separates artwork into optimized assets, and labels decorative editorial mottos separately from the poem. Mandelbaum’s verse breaks are restored exactly from the original archive. Modern-English verse breaks were reconstructed from the PDF’s printed wrapping; wording and numbered passage ranges are unchanged.</p></div>',kind='guide'))
write('404.html',base('Page not found','The requested page is unavailable.','<header class="page-title"><h1>Page not found</h1><p><a href="/">Return to the Inferno</a>.</p></header>'))
write('offline/index.html',base('Offline','Offline reading help.','<header class="page-title"><h1>You’re offline</h1><p>This page has not been saved on your device. Return to a saved canto, or connect to the internet and select <strong>Save complete book</strong> in reading settings.</p><a class="primary" href="/">Return to contents</a></header>'))
dump('data/search.json',{'chapters':M['chapters'],'passages':search})
dump('data/glossary.json',G)
dump('data/manifest.json',M)
# Serve small clean source JSON separately from large image assets.
for f in DATA.glob('*.json'):shutil.copy2(f,OUT/'data'/f.name)
for f in ['styles.css','app.js','icon.svg']:shutil.copy2(SRC/f,OUT/'assets'/f)
for f in ['icon-192.png','icon-512.png']:shutil.copy2(SRC/f,OUT/'assets'/f)
manifest={'name':'Inferno — Illustrated parallel edition','short_name':'Inferno','description':'A complete illustrated reading edition of Dante’s Inferno.','start_url':'/','scope':'/','display':'standalone','background_color':'#fcfaf5','theme_color':'#fcfaf5','icons':[{'src':'/assets/icon-192.png','sizes':'192x192','type':'image/png'},{'src':'/assets/icon-512.png','sizes':'512x512','type':'image/png'}]}
dump('manifest.webmanifest',manifest)
# Public routes and sitemap for the configured domain.
paths=['/']+[url(n) for n in range(1,35)]+['/map/','/glossary/','/gallery/','/study/','/guide/']
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>https://inferno.eli.best'+path+'</loc></url>' for path in paths)+'</urlset>')
write('robots.txt','User-agent: *\nAllow: /\nSitemap: https://inferno.eli.best/sitemap.xml\n')
# Deterministic version based on actual site contents, excluding the generated worker and list.
files=sorted(p for p in OUT.rglob('*') if p.is_file() and p.name not in ('sw.js','offline-files.json'))
hash=hashlib.sha256()
for p in files:hash.update(str(p.relative_to(OUT)).encode());hash.update(p.read_bytes())
version=hash.hexdigest()[:16]; paths=['/'+str(p.relative_to(OUT)).removesuffix('index.html') for p in files if p.name!='404.html']
dump('offline-files.json',{'version':version,'files':paths})
write('sw.js',(SRC/'sw.js').read_text().replace('__VERSION__',version))
print(f'Built 34 cantos, {len(search)} searchable passages, {len(G)} glossary entries, {len(files)} static files, version {version}.')
