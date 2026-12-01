"""Optional Chromium integration checks: pip install playwright; playwright install chromium."""
import os, subprocess, time, tempfile, threading, http.server, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT/'out')))
threading.Thread(target=server.serve_forever,daemon=True).start(); base=f'http://127.0.0.1:{server.server_port}'
with sync_playwright() as p:
    opts={'headless':True,'args':['--no-sandbox']}
    if os.environ.get('CHROMIUM_PATH'):opts['executable_path']=os.environ['CHROMIUM_PATH']
    browser=p.chromium.launch(**opts); context=browser.new_context(viewport={'width':1440,'height':1000}); context.route('https://fonts.*/**',lambda r:r.abort()); page=context.new_page(); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base+'/',wait_until='load');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');page.wait_for_selector('.chapter-card');assert page.locator('.chapter-card').count()==34
    if os.environ.get('PREVIEW_DIR'):page.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-home.png')
    page.evaluate('window.__navigationSentinel = 1');page.locator('.chapter-card').first.click();page.wait_for_function('document.documentElement.dataset.readerPath === "/canto/01/"');page.wait_for_selector('#reader');assert page.locator('.passage').count()>10;assert page.evaluate('window.__navigationSentinel') == 1, 'Canto navigation performed a full reload'
    page.locator('[data-mode=modern]').click();assert not page.locator('.original .verse').first.is_visible();page.locator('[data-mode=parallel]').click();assert page.locator('.original .verse').first.is_visible()
    page.locator('#jump-line').fill('6');page.locator('#jump-form button').click();assert '#line-6' in page.url;assert page.locator('#line-1').evaluate('(e)=>e.classList.contains("link-focus")')
    page.locator('[data-note="1:1"]').click();page.locator('#note-text').fill('Test annotation');page.locator('#highlight-setting').check();page.locator('#note-save').click();assert page.locator('#line-1 .personal-note').inner_text()=='Test annotation'
    page.locator('#bookmark-canto').click();page.reload(wait_until='load');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');assert page.locator('#line-1 .personal-note').inner_text()=='Test annotation';assert 'Bookmarked' in page.locator('#bookmark-canto').inner_text()
    page.locator('#search-open').click();page.locator('#global-query').fill('Francesca');page.wait_for_selector('.result-item');assert page.locator('.result-item').count()>0;page.locator('#search-dialog [data-close]').click()
    page.locator('#settings-open').click();page.locator('#theme').select_option('dark');assert page.locator('html').get_attribute('data-theme')=='dark';page.locator('#theme').select_option('paper');page.locator('#settings-dialog [data-close]').click()
    if os.environ.get('PREVIEW_DIR'):
        page.locator('#line-1').scroll_into_view_if_needed();page.evaluate('window.scrollTo(0, document.querySelector("#line-1").offsetTop - 200)');page.wait_for_timeout(400);page.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-reader.png')
    page.goto(base+'/study/');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');assert page.locator('#personal-list').inner_text().find('Test annotation')>=0;page.wait_for_function('document.querySelector("#card-term").textContent.length>0');page.locator('#reveal-card').click();assert page.locator('#card-answer').is_visible()
    page.goto(base+'/map/');assert page.locator('.region').count()==11;page.goto(base+'/glossary/');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');assert page.locator('.glossary-entry').count()==37;page.locator('#glossary-filter').fill('Francesca');assert page.locator('.glossary-entry:visible').count()>0
    page.goto(base+'/gallery/');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');assert page.locator('.art-button img').first.get_attribute('srcset');page.locator('.art-button').first.click();assert page.locator('#image-dialog').is_visible();page.locator('#image-dialog [data-close]').click();
    page.goto(base+'/canto/34/');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');page.wait_for_function('navigator.serviceWorker.controller !== null');page.locator('#settings-open').click();page.locator('#offline-save').click();page.wait_for_function('document.querySelector("#offline-status").textContent.includes("Complete edition saved")',timeout=60000);page.locator('#settings-dialog [data-close]').click();context.set_offline(True);page.goto(base+'/canto/05/',wait_until='load');page.wait_for_function('document.documentElement.dataset.readerReady === "true"');assert page.locator('.passage').count()>0;page.locator('#search-open').click();page.locator('#global-query').fill('Minos');page.wait_for_selector('.result-item');context.set_offline(False)
    assert not errors,errors;context.close()
    mobile=browser.new_context(viewport={'width':390,'height':844},device_scale_factor=1,is_mobile=True,has_touch=True);mobile.route('https://fonts.*/**',lambda r:r.abort());m=mobile.new_page();m.goto(base+'/canto/05/',wait_until='load');m.wait_for_function('document.documentElement.dataset.readerReady === "true"');m.wait_for_selector('.passage');assert m.evaluate('document.documentElement.scrollWidth <= innerWidth+1');assert m.locator('.mobile-label').first.is_visible();m.locator('#menu').click();assert m.locator('#sidebar').is_visible();m.locator('#scrim').click(position={'x':380,'y':200});assert not m.locator('#sidebar').is_visible()
    if os.environ.get('PREVIEW_DIR'):
        m.evaluate('window.scrollTo(0,document.querySelector(".passage").offsetTop-190)');m.wait_for_timeout(400);m.screenshot(path=os.environ['PREVIEW_DIR']+'/inferno-v2-mobile.png')
    for i in [1,5,11,20,34]:
        m.goto(base+f'/canto/{i:02}/');assert m.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),i
    browser.close();print('PASS: desktop/mobile reading, settings, verse jump, search, notes, persistence, map, glossary, flashcards, gallery, complete offline download, offline search; no JS errors.')
server.shutdown()
