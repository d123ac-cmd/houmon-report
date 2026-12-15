/* 訪問介護 月次報告書づくり：オフライン用（版 20261215100920）
   ツール本体のファイルだけを端末に保存する。記録PDFや報告書には一切触れない。
   開くときは端末に保存した版をすぐに表示し（電波がなくても開ける）、
   ネットにつながっていれば裏で最新版を取り込んで、次に開いたときから新しい版になる。 */
const CACHE='houmon-report-20261215100920';
const FILES=['./','./index.html','./manifest.webmanifest','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
const SHELL='./index.html';
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})));await self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('houmon-report-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})());});
async function refresh(req,key){try{const res=await fetch(req,{cache:'no-store'});if(res&&res.ok){const c=await caches.open(CACHE);await c.put(key||req,res.clone())}return res}catch(err){return null}}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const url=new URL(r.url);if(url.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(CACHE);const hit=(await c.match(SHELL))||(await c.match('./'));
    if(hit){e.waitUntil(refresh(new Request(SHELL),SHELL));return hit}
    return (await refresh(r))||new Response('<!doctype html><meta charset="utf-8"><p style="font:16px sans-serif;padding:24px">ネットにつながっていません。一度ネットにつながった状態で開くと、次からは電波がなくても使えます。</p>',{headers:{'Content-Type':'text/html; charset=utf-8'}});})());return;}
  e.respondWith((async()=>{const hit=await caches.match(r,{ignoreSearch:true});if(hit)return hit;return (await refresh(r))||Response.error();})());
});
self.addEventListener('message',e=>{if(e.data==='status')e.waitUntil((async()=>{const c=await caches.open(CACHE);const ok=!!(await c.match(SHELL));e.source&&e.source.postMessage({type:'hr-offline',ok,ver:'20261215100920'});})());});
