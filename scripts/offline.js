const root=self.registration.scope
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(core.map(path=>new Request(new URL(path,root),{cache:'reload'})))))
})
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('diji-')&&k!==version).map(k=>caches.delete(k)))))
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(root)||req.headers.has('range'))return
 const path=req.url.slice(root.length).split('?')[0]
 const key=req.mode==='navigate'&&(!path||path==='index.html')?root:req.url
 if(!core.includes(path)&&key!==root&&!/^(assets\/|rulers-|quiz-v2\.json|about\.html)/.test(path))return
 event.respondWith((async()=>{
  const cache=await caches.open(version)
  const hit=req.cache==='reload'?undefined:await cache.match(key)
  if(hit)return hit
  const res=await fetch(req)
  if(res.ok&&!res.redirected)await cache.put(key,res.clone()).catch(()=>{})
  return res
 })())
})
