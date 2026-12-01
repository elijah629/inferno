"""Check the generated DOM without network access, using local assets and browser storage mocks.
This does not test service-worker installation or actual HTTP routing; use browser_test.py for those.
"""
import base64, json, os, re
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1];P=ROOT/'public'
css=(P/'assets/styles.css').read_text();js=(P/'assets/app.js').read_text();data={name:json.loads((P/'data'/name).read_text()) for name in ('search.json','glossary.json')}
def inline(path):
    h=(P/path).read_text();h=re.sub(r'<link[^>]*>', '',h); h=h.replace('<script src="/assets/app.js" defer></script>','')
    def image(m):
        file=P/m[1].lstrip('/');ext=file.suffix.lstrip('.');return 'src="data:image/'+ext+';base64,'+base64.b64encode(file.read_bytes()).decode()+'"'
    h=re.sub(r'src="(/assets/art/[^"]+)"',image,h)
    mock='''<script>const testStore=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>testStore.get(k)??null,setItem:(k,v)=>testStore.set(k,v)}});Object.defineProperty(navigator,'serviceWorker',{value:undefined,configurable:true});const testData=DATA;window.fetch=async url=>({ok:true,json:async()=>testData[String(url).split('/').pop()]});</script>'''.replace('DATA',json.dumps(data,ensure_ascii=False).replace('</','<\\/'))
    # The isolated test intentionally disables offline registration, not production code.
    code=js.replace("if('serviceWorker' in navigator)","if(navigator.serviceWorker)")
    h=h.replace('</head>','<style>'+css+'</style></head>');return h.replace('</body>',mock+'<script>'+code+'</script></body>')
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),headless=True,args=['--no-sandbox']);page=browser.new_page(viewport={'width':1440,'height':1000});errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content(inline('index.html'),wait_until='domcontentloaded');assert page.locator('.chapter-card').count()==34
    if os.environ.get('PREVIEW_DIR'):page.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-home.png')
    page.close();page=browser.new_page(viewport={'width':1440,'height':1000});page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(inline('canto/01/index.html'),wait_until='domcontentloaded');assert page.locator('.passage').count()>10
    page.locator('button[data-mode=modern]').click();assert not page.locator('.original .verse').first.is_visible(),errors;page.locator('button[data-mode=parallel]').click();assert page.locator('.original .verse').first.is_visible()
    page.locator('[data-note="1:1"]').click();page.locator('#note-text').fill('Test annotation');page.locator('#highlight-setting').check();page.locator('#note-save').click();assert page.locator('#line-1 .personal-note').inner_text()=='Test annotation';assert page.locator('#line-1').evaluate('(x)=>x.classList.contains("highlighted")');page.locator('[data-note="1:1"]').click();page.locator('#note-delete').click()
    page.locator('#bookmark-canto').click();assert 'Bookmarked' in page.locator('#bookmark-canto').inner_text();page.locator('#bookmark-canto').click();page.locator('#search-open').click();page.locator('#global-query').fill('Francesca');page.wait_for_selector('.result-item');assert page.locator('.result-item').count()>0;page.locator('#search-dialog [data-close]').click()
    page.locator('#settings-open').click();page.locator('#theme').select_option('dark');assert page.locator('html').get_attribute('data-theme')=='dark';page.locator('#theme').select_option('paper');page.locator('#settings-dialog [data-close]').click()
    if os.environ.get('PREVIEW_DIR'):
        page.locator('#toast').evaluate('(x)=>x.hidden=true');page.evaluate('window.scrollTo({top:document.querySelector("#line-1").offsetTop-185,behavior:"instant"})');page.wait_for_timeout(250);page.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-reader.png')
    assert not errors,errors
    mobile=browser.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True);mobile.set_content(inline('canto/05/index.html'),wait_until='domcontentloaded');assert mobile.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert mobile.locator('.mobile-label').first.is_visible();mobile.locator('#menu').click();assert mobile.locator('#sidebar').is_visible();mobile.locator('#menu').click();assert not mobile.locator('#sidebar').is_visible()
    if os.environ.get('PREVIEW_DIR'):
        mobile.evaluate('window.scrollTo({top:document.querySelector(".passage").offsetTop-190,behavior:"instant"})');mobile.wait_for_timeout(250);mobile.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-mobile.png')
    page=browser.new_page();page.set_content(inline('study/index.html'),wait_until='domcontentloaded');page.wait_for_function('document.querySelector("#card-term").textContent.length>0');page.locator('#reveal-card').click();assert page.locator('#card-answer').is_visible();browser.close();print('PASS: isolated Chromium DOM tests of desktop/mobile layouts, translation modes, annotations, bookmarks, search, themes, sidebar, and flashcards.')
