"""Validate source content, local links, generated pages and offline coverage."""
import json, re, os
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]; P=ROOT/'public'; J=ROOT/'json'
m=json.loads((J/'manifest.json').read_text()); assert len(m['chapters'])==34
index=json.loads((P/'data/search.json').read_text()); assert len(index['passages'])==798
class Parser(HTMLParser):
    def __init__(self):super().__init__();self.ids=set();self.links=[]
    def handle_starttag(self,t,attrs):
        a=dict(attrs)
        if 'id' in a:assert a['id'] not in self.ids, ('duplicate id',a['id']);self.ids.add(a['id'])
        for k in ('href','src','data-image'):
            if a.get(k,'').startswith('/') and not a[k].startswith('//'):self.links.append(a[k])
parsed={}
for f in P.rglob('*.html'):
    p=Parser();p.feed(f.read_text());parsed[f]=p
for f,p in parsed.items():
    for link in p.links:
        u=urlsplit(link);target=P/u.path.lstrip('/')
        if target.is_dir():target=target/'index.html'
        assert target.is_file(),(f,link)
        if u.fragment and target in parsed:assert u.fragment in parsed[target].ids,(f,link)
for c in m['chapters']:
    book=json.loads((J/c['file']).read_text()); page=P/f'canto/{c["number"]:02d}/index.html'; assert page.exists()
    for p in book['items']:
        if p['type']=='passage':assert f'line-{p["start"]}' in parsed[page].ids
    assert not re.search(os.environ.get('INFERNO_REDACTION_PATTERN', r'\bEnglish \d+ Honors\b'),json.dumps(book,ensure_ascii=False),re.I)
assert sum(c['lineCount'] for c in m['chapters'])==4720
assert not re.search(os.environ.get('INFERNO_REDACTION_PATTERN', r'\bEnglish \d+ Honors\b'),json.dumps(m,ensure_ascii=False),re.I)
offline=json.loads((P/'offline-files.json').read_text());assert len(offline['files'])==len(set(offline['files']));
for path in offline['files']:
    f=P/path.lstrip('/');assert f.is_file() or (f/'index.html').is_file(),path
for n in range(1,35):assert f'/canto/{n:02d}/' in offline['files']
print(f'PASS: 34 cantos, 4,720 lines, 798 passages, {len(parsed)} HTML pages, {len(offline["files"])} offline resources; local links and identifiers checked.')
