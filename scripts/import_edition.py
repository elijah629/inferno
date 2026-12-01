"""Convert a supplied full edition JSON into editable per-canto JSON and WebP assets."""
import argparse, base64, copy, json, re, hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(); p.add_argument('edition',type=Path); args=p.parse_args()
b=json.loads(args.edition.read_text(encoding='utf-8')); out=ROOT/'json'; art=ROOT/'public/assets/art'; out.mkdir(exist_ok=True); art.mkdir(parents=True,exist_ok=True)
def put(path,obj): path.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def asset(data):
    kind,encoded=data.split(',',1); raw=base64.b64decode(encoded,validate=True); ext={'data:image/webp;base64':'webp','data:image/png;base64':'png','data:image/jpeg;base64':'jpg'}[kind]; name=hashlib.sha256(raw).hexdigest()[:24]+'.'+ext; (art/name).write_bytes(raw); return '/assets/art/'+name
# Remove classroom-specific references while keeping their explanatory meaning.
redactions={
'In the class highlights, ':'In a traditional theological reading, ',
'For the class allegory exercise, ':'For allegory analysis, ',
'your study of Homer':'Homer’s epic poetry',
'material from Theology as well as world literature':'biblical tradition as well as world literature',
}
def clean(x):
    if isinstance(x,str):
        for a,z in redactions.items(): x=x.replace(a,z)
        x=re.sub(r"connect to themes in the English \d+ Honors materials\.","emphasize allegory and literary interpretation.",x)
        return x
    if isinstance(x,list): return [clean(y) for y in x]
    if isinstance(x,dict): return {k:clean(v) for k,v in x.items()}
    return x
manifest={k:clean(v) for k,v in b.items() if k not in ('chapters','cover')}; manifest['cover']=asset(b['cover']); manifest['chapters']=[]
for c0 in b['chapters']:
    c=clean(copy.deepcopy(c0)); name=f'canto-{c["number"]:02d}.json'
    for item in c['items']:
        if item['type']=='art':
            for im in item['images']: im['src']=asset(im['src'])
        elif item['type']=='epigraph': item['editorial']=True # Decorative text, not a Dante quotation.
    put(out/name,c); manifest['chapters'].append({k:v for k,v in c.items() if k!='items'}|{'file':name})
put(out/'manifest.json',manifest)
print('Imported',len(manifest['chapters']),'cantos; artwork bytes',sum(p.stat().st_size for p in art.iterdir()))
