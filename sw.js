/* أفق للأعمال — Service Worker: تخزين احتياطي (شبكة أولًا) + استقبال إشعارات FCM وفتح الشاشة المناسبة عند الضغط */
const V='inv-v2',F=['./investor.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(u.origin!==location.origin||e.request.method!=='GET')return; /* لا نخزّن أي طلب للخادم (بيانات مالية) */
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)))});
const APP=new URL('./sales-invest.html',self.registration.scope).href;
/* رسالة FCM (بيانات فقط): نعرض إشعارًا دائمًا (آيفون يشترط ذلك)، ونبلّغ النافذة المفتوحة لتحدّث العدّاد */
self.addEventListener('push',e=>{let j={};try{j=e.data?e.data.json():{}}catch(x){}
 const d=j.data||j||{};if(!d.title&&!d.body)return;
 e.waitUntil((async()=>{const L=await clients.matchAll({type:'window',includeUncontrolled:true});L.forEach(c=>c.postMessage({t:'push',d}));
  const ios=/iPhone|iPad|iPod/.test(self.navigator.userAgent||''),vis=L.some(c=>c.visibilityState==='visible');
  if(vis&&!ios&&d.kind!=='test')return;
  await self.registration.showNotification(d.title||'أفق للأعمال',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||('n'+(d.id||Date.now())),renotify:true,dir:'rtl',lang:'ar',data:d})})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const d=e.notification.data||{};
 e.waitUntil((async()=>{const L=await clients.matchAll({type:'window',includeUncontrolled:true}),a=L.find(c=>/sales-invest|ofuq\/?$/.test(c.url))||L[0];
  if(a){await a.focus();if(d.go)a.postMessage({t:'go',d});return}
  const q=d.go?'#go='+encodeURIComponent(d.go)+(d.sale?'&sale='+encodeURIComponent(d.sale):'')+(d.no?'&no='+encodeURIComponent(d.no):''):'';
  await clients.openWindow(d.go||d.kind?APP+q:'./investor.html')})())});
