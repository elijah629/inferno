"""Convert a privately supplied edition PDF into a local reader data file."""
import fitz, re, json, io, base64, sys, os
from PIL import Image
from pathlib import Path
src=Path(sys.argv[1]); out=Path(sys.argv[2]); doc=fitz.open(src)
def get_lines(page):
    return [(l['bbox'],l['spans'][0],''.join(s['text'] for s in l['spans'])) for b in page.get_text('dict',flags=fitz.TEXTFLAGS_DICT & ~fitz.TEXT_PRESERVE_IMAGES)['blocks'] for l in b.get('lines',[])]
def images(page):
    result=[]
    for b in page.get_text('dict')['blocks']:
        if b['type']!=1:continue
        im=Image.open(io.BytesIO(b['image'])).convert('RGB'); im.thumbnail((1500,1500)); buf=io.BytesIO(); im.save(buf,'WEBP',quality=88)
        result.append(dict(y=b['bbox'][1],x=b['bbox'][0],bottom=b['bbox'][3],src='data:image/webp;base64,'+base64.b64encode(buf.getvalue()).decode(),width=im.width,height=im.height))
    return result
chapters=[]; toc=doc.get_toc(); count=0; total_images=0; total_notes=0
for k,(_,title,start) in enumerate(toc):
    end=toc[k+1][2]-1 if k+1<len(toc) else len(doc)-1
    chapter=dict(number=k+1,title=title.split(' — ',1)[1],subtitle='',firstPage=start,items=[])
    expect=1
    for page_no in range(start,end+1):
        pg=doc[page_no-1]; lines=sorted(get_lines(pg),key=lambda l:(l[0][1],l[0][0])); events=[]
        labels=[(box[1],t) for box,s,t in lines if re.fullmatch(r'LINES \d+-\d+',t)]
        for j,(y,t) in enumerate(labels):
            stop=labels[j+1][0] if j+1<len(labels) else 707
            a,b=map(int,re.findall(r'\d+',t)); assert a==expect,(k,a,expect); expect=b+1; count+=b-a+1
            left=[];right=[];notes=[]
            for box,s,txt in lines:
                x,yy=box[:2]; size=s['size']; font=s['font']
                if not y<yy<stop: continue
                if abs(size-11.6)<.05 and x<260:left.append(txt)
                elif abs(size-11.9)<.05 and x>270:right.append(txt)
                elif abs(size-9.4)<.05 and x>270:notes.append(txt)
            assert left and right,(page_no,t,left,right)
            note=' '.join(notes).replace('Your class highlights','Traditional allegorical readings').replace('For the class allegory exercise,','For allegory analysis,')
            if note:total_notes+=1
            events.append((y,dict(type='passage',start=a,end=b,original=left,modern=right,note=note,page=page_no)))
        ims=images(pg); total_images+=len(ims)
        # Adjacent illustrations on the same row form a plate spread.
        image_groups=[]
        for im in sorted(ims,key=lambda x:(round(x['y'],1),x['x'])):
            if image_groups and abs(im['y']-image_groups[-1][0]['y'])<12:image_groups[-1].append(im)
            else:image_groups.append([im])
        for ig in image_groups:
            bottom=max(x['bottom'] for x in ig)
            cap=[t for box,s,t in lines if bottom<box[1]<bottom+24 and abs(s['size']-8.8)<.05]
            events.append((ig[0]['y'],dict(type='art',images=[{key:im[key] for key in ('src','width','height')} for im in ig],caption=' '.join(cap),page=page_no)))
        for box,s,t in lines:
            if abs(s['size']-13)<.05 and s['font'].endswith('Italic') and box[0]<60:chapter['subtitle']=t
        pull=[t for box,s,t in lines if abs(s['size']-14)<.05 and s['font'].endswith('Italic')]
        if pull:events.append((220,dict(type='epigraph',text=' '.join(pull),page=page_no)))
        chapter['items'] += [e for _,e in sorted(events,key=lambda e:e[0])]
    chapter['lineCount']=expect-1
    chapters.append(chapter)
assert len(chapters)==34 and count==4720,(len(chapters),count)
def front(page):return [t for box,s,t in get_lines(doc[page-1]) if 75<box[1]<707 and t not in ('COMPLETE EDITION',)]
book=dict(version=1,title='Inferno',author='Dante Alighieri',subtitle='An illustrated parallel reading',cover=images(doc[0])[0]['src'],chapters=chapters,guide=front(4),sources=front(286),stats=dict(cantos=34,verseLines=count,illustrations=total_images+1,annotations=total_notes,passages=sum(1 for c in chapters for i in c['items'] if i['type']=='passage')))
# Never include identifying PDF metadata or school records in exported data.
text=json.dumps(book,ensure_ascii=False,separators=(',',':'))
for pattern in filter(None, os.environ.get('INFERNO_REDACTION_PATTERNS', '').split('\n')):
    assert not re.search(pattern, text, re.I), 'Private identifier found in output'
out.write_text(text,encoding='utf-8'); print(book['stats'],out.stat().st_size)
