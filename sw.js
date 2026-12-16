'use strict';
// Only the public map is cached. Journal progress stays on this device.
const prefix='winter-duo-20261217-', cacheName=prefix+'shows-photos-v1';
const urls=['./show.html','./park.webp','./show-card.png','./thumb.png'].map(x=>new URL(x,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old=(await caches.keys()).filter(x=>x.startsWith(prefix)&&x!==cacheName);
  await Promise.all(old.map(x=>caches.delete(x)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  u.search='';u.hash='';
  if(u.href===self.registration.scope+'park.html'||u.href===self.registration.scope+'index.html'||u.href===self.registration.scope+'route.html'||u.href===self.registration.scope+'0800.html'||u.href===self.registration.scope)u.href=urls[0];
  if(!urls.includes(u.href))return;
  event.respondWith((async()=>{
    const cache=await caches.open(cacheName);
    const saved=await cache.match(u.href);
    if(saved)return saved;
    return fetch(req);
  })());
});
