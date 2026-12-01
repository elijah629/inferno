"""Optional one-time restoration of verse boundaries from the source archive and PDF.
Requires beautifulsoup4, pymupdf and scikit-learn. Original verse boundaries are exact;
modern-English breaks are reconstructed from the PDF's physical wraps, preserving all words.
"""
import argparse,json,re,zipfile
from pathlib import Path
import fitz
from bs4 import BeautifulSoup
from sklearn.linear_model import LogisticRegression
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import make_pipeline
ROOT=Path(__file__).resolve().parents[1]; p=argparse.ArgumentParser();p.add_argument('edition',type=Path);p.add_argument('archive',type=Path);p.add_argument('pdf',type=Path);a=p.parse_args(); b=json.loads(a.edition.read_text()); d=fitz.open(a.pdf); z=zipfile.ZipFile(a.archive)
normal=lambda x:' '.join(x.split()); allrows={}
for page in d:
    lines=[]
    for block in page.get_text('rawdict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks']:
        for l in block.get('lines',[]):
            cs=[c for s in l['spans'] for c in s['chars']];t=''.join(c['c'] for c in cs);size=l['spans'][0]['size'];x,y,x1,y1=l['bbox'];width=x1-x
            wordlen=len(t.split()[0]) if t.split() else 0; firstwidth=cs[wordlen-1]['bbox'][2]-cs[0]['bbox'][0] if wordlen else 0
            lines.append((y,x,t,size,width,firstwidth))
    labels=sorted((y,t) for y,x,t,size,w,f in lines if re.fullmatch(r'LINES \d+-\d+',t))
    for j,(y,t) in enumerate(labels):
        stop=labels[j+1][0] if j+1<len(labels) else 707
        start,end=map(int,re.findall(r'\d+',t)); orig=sorted(r for r in lines if y<r[0]<stop and abs(r[3]-11.6)<.05 and r[1]<260); modern=sorted(r for r in lines if y<r[0]<stop and abs(r[3]-11.9)<.05 and r[1]>270); allrows[(page.number+1,start)]=(orig,modern)
def features(x,y,w):
    t=x[2];s=y[2];return [(x[4]+y[5]+2.5)/w,x[4]/w,y[4]/w,len(s.split()),len(t.split()),int(t[-1:] in '.?!;:'),int(t[-1:] in ',—'),int(s[:1].isupper()),int(s[:1].islower()),int(s[:1] in '“‘"'),int(len(s.split())<=2)]
X=[];Y=[]; originals={}
for c in b['chapters']:
    h=BeautifulSoup(z.read(f'Inferno/Inferno {c["number"]} – Digital Dante.html'),'html.parser'); exact=[normal(s) for p in h.select('.tab2 .translation-entry p') for s in p.get_text('\n').splitlines() if s.strip()];assert len(exact)==c['lineCount']
    for p in c['items']:
        if p['type']!='passage':continue
        orig,modern=allrows[(p['page'],p['start'])]; assert [r[2] for r in orig]==p['original'];assert [r[2] for r in modern]==p['modern']; gold=exact[p['start']-1:p['end']];assert normal(' '.join(gold))==normal(' '.join(p['original'])); originals[c['number'],p['start']]=gold
        words=0;ends=set()
        for l in gold:words+=len(l.split());ends.add(words)
        words=0
        for x,y in zip(orig,orig[1:]):words+=len(x[2].split());X.append(features(x,y,197));Y.append(int(words not in ends))
model=make_pipeline(StandardScaler(),LogisticRegression(max_iter=1000));model.fit(X,Y)
changed=0
for c in b['chapters']:
    path=ROOT/'json'/f'canto-{c["number"]:02d}.json';target=json.loads(path.read_text())
    for old,new in zip(c['items'],target['items']):
        if old['type']!='passage':continue
        new['original']=originals[c['number'],old['start']]; physical=allrows[(old['page'],old['start'])][1]; count=old['end']-old['start']+1; k=len(physical)-count
        assert k>=0,(c['number'],old['start'],k)
        if k:
            scores=model.predict_proba([features(x,y,210) for x,y in zip(physical,physical[1:])])[:,1]
            joins=set(sorted(range(len(scores)),key=lambda i:scores[i],reverse=True)[:k]); logical=[physical[0][2]]
            for j,r in enumerate(physical[1:]):
                if j in joins:logical[-1]+=' '+r[2]
                else:logical.append(r[2])
            new['modern']=logical;changed+=1
        assert len(new['original'])==len(new['modern'])==count
        for side in ('original','modern'):assert normal(' '.join(old[side]))==normal(' '.join(new[side]))
    path.write_text(json.dumps(target,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Restored all exact original verse boundaries; reflowed modern PDF wraps in',changed,'passages. No text changed.')
