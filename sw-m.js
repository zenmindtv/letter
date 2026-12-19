/* 写信手机简版的离线缓存：装到桌面后没网也能打开、写字。
   页面和脚本先走网络（有新版就用新版），没网用缓存；字体和图标一直用缓存。只管手机简版用到的文件，完整版不受影响。 */
const V = 'letter-m-v1';
const CORE = ['/m.html', '/textures.js?v=6.9', '/sound.js?v=6.9', '/m-md.js?v=6.9', '/colorpick.js?v=6.9', '/icon.svg', '/icon.png', '/icon-192.png', '/m.webmanifest'];
const FONTS = ['/fonts/Xiaolai.woff2', '/fonts/LXGWWenKai.woff2', '/fonts/Yozai.woff2', '/fonts/XuandongKaishu.woff2', '/fonts/NotoSerifSC.woff2', '/fonts/Caveat.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(CORE).then(() => Promise.all(FONTS.map(f => c.add(f).catch(() => {}))))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('letter-m-') && k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const path = u.pathname, key = path === '/m.html' ? '/m.html' : path + u.search;
  if (path.startsWith('/fonts/') && FONTS.includes(path)) {   // 字体：缓存优先
    e.respondWith(caches.match(path).then(r => r || fetch(e.request).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(path, cp)); return res; })));
    return;
  }
  if (CORE.includes(key)) {   // 页面和脚本：网络优先，没网用缓存
    e.respondWith(fetch(e.request).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(key, cp)); } return res; }).catch(() => caches.match(key)));
  }
});
