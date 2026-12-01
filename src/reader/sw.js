'use strict';
const VERSION='__VERSION__',CACHE='inferno-'+VERSION,STATUS='inferno-offline-status';
const CORE=['/assets/icon.svg','/manifest.webmanifest','/offline/'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
// Retain the preceding complete offline edition until the new one has been explicitly saved.
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// Return network responses immediately; caching runs alongside the response.
function remember(event,cache,request,response){
  if(response.ok&&response.status===200){
    const copy=response.clone();
    event.waitUntil(cache.put(request,copy).catch(()=>{}));
  }
}
function originalForVariant(path){
  const m=path.match(/^\/assets\/responsive\/v1\/([a-f0-9]+)-\d+\.webp$/);
  return m?'/assets/art/'+m[1]+'.webp':null;
}
self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin)return;
  const immutable=url.pathname.startsWith('/_next/static/')||url.pathname.startsWith('/assets/art/')||url.pathname.startsWith('/assets/responsive/');
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(immutable){const hit=await cache.match(request)||await caches.match(request);if(hit)return hit}
    try{
      const response=await fetch(request);
      remember(event,cache,request,response);
      return response;
    }catch{
      const hit=await cache.match(request)||await caches.match(request);
      if(hit)return hit;
      const original=originalForVariant(url.pathname);
      if(original){const full=await caches.match(original);if(full)return full}
      if(request.mode==='navigate')return await caches.match(url.pathname.endsWith('/')?url.pathname:url.pathname+'/')||await caches.match('/offline/')||Response.error();
      return Response.error();
    }
  })());
});
let saving=false;self.addEventListener('message',e=>{if(e.data?.type!=='SAVE_OFFLINE')return;const client=e.source;if(saving){client?.postMessage({type:'OFFLINE_ERROR',message:'A download is already running.'});return}saving=true;e.waitUntil((async()=>{try{const r=await fetch('/offline-files.json',{cache:'no-store'});if(!r.ok)throw Error('Offline manifest unavailable.');const m=await r.json();if(m.version!==VERSION)throw Error('The site has updated. Reload this page and retry.');const c=await caches.open(CACHE);let done=0;for(let i=0;i<m.files.length;i+=6){await Promise.all(m.files.slice(i,i+6).map(async path=>{if(!await c.match(path)){const res=await fetch(path);if(!res.ok)throw Error('Could not save '+path);await c.put(path,res)}done++}));client?.postMessage({type:'OFFLINE_PROGRESS',done,total:m.files.length})}const status=await caches.open(STATUS);await status.put('/offline-ready',new Response(VERSION));for(const key of await caches.keys())if(key.startsWith('inferno-')&&key!==CACHE&&key!==STATUS)await caches.delete(key);client?.postMessage({type:'OFFLINE_DONE'})}catch(err){client?.postMessage({type:'OFFLINE_ERROR',message:err.message||'Offline download failed.'})}finally{saving=false}})())});
