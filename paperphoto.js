/* 写信 · Letter —— 照片纸（V5.9）
 * 用户上传一张照片当信纸：先按当前纸张比例裁剪，再用透明度把它调淡，叠在纸色上。
 * 存在 IndexedDB「letter-paperphoto」：{ orig 原图(长边≤2400) , crop 归一化裁剪框 , aspect 宽高比 , out 裁好的图 }。
 * 信的设置里只记 s.photo = { id, op }。 */
'use strict';
(function () {
  const cache = new Map();
  let db = null;
  function openDB() {
    return new Promise(res => {
      try { const rq = indexedDB.open('letter-paperphoto', 1); rq.onupgradeneeded = () => rq.result.createObjectStore('p'); rq.onsuccess = () => res(rq.result); rq.onerror = () => res(null); }
      catch { res(null); }
    });
  }
  const tx = (mode, fn) => new Promise(res => {
    if (!db) return res(null);
    try { const t = db.transaction('p', mode), r = fn(t.objectStore('p')); t.oncomplete = () => res(r && r.result); t.onerror = () => res(null); } catch { res(null); }
  });
  const ready = (async () => {
    db = await openDB(); if (!db) return;
    await new Promise(res => {
      try { const c = db.transaction('p').objectStore('p').openCursor(); c.onsuccess = () => { const k = c.result; if (!k) return res(); cache.set(k.key, k.value); k.continue(); }; c.onerror = () => res(); }
      catch { res(); }
    });
  })();
  const put = (id, rec) => { cache.set(id, rec); tx('readwrite', st => st.put(rec, id)); };
  const get = id => cache.get(id);
  const url = id => { const r = cache.get(id); return r ? r.out : ''; };
  function gc(used) { for (const id of [...cache.keys()]) if (!used.has(id)) { cache.delete(id); tx('readwrite', st => st.delete(id)); } }

  const loadImg = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
  const newId = () => 'pp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  // 裁剪框：给定宽高比，在原图里取最大的、居中于 (cx,cy) 的框
  function fitCrop(W, H, aspect, cx = .5, cy = .5) {
    let w = W, h = w / aspect;
    if (h > H) { h = H; w = h * aspect; }
    let x = cx * W - w / 2, y = cy * H - h / 2;
    x = Math.max(0, Math.min(W - w, x)); y = Math.max(0, Math.min(H - h, y));
    return { x: x / W, y: y / H, w: w / W, h: h / H };
  }
  async function render(rec) {
    const im = await loadImg(rec.orig), W = im.naturalWidth, H = im.naturalHeight, c = rec.crop;
    const sw = c.w * W, sh = c.h * H, ow = Math.round(Math.min(1600, sw)), oh = Math.round(ow / rec.aspect);
    const cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
    const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, ow, oh);
    x.imageSmoothingQuality = 'high';
    x.drawImage(im, c.x * W, c.y * H, sw, sh, 0, 0, ow, oh);
    rec.out = cv.toDataURL('image/jpeg', .86);
    return rec;
  }
  async function fromFile(file) {
    const u = URL.createObjectURL(file);
    try {
      const im = await loadImg(u), k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
      const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const x = cv.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(im, 0, 0, w, h);
      return { src: cv.toDataURL('image/jpeg', .9), w, h };
    } finally { URL.revokeObjectURL(u); }
  }
  /** 纸张尺寸变了：沿用原来裁剪框的中心，按新比例重新取最大框 */
  async function fit(id, aspect) {
    const rec = cache.get(id); if (!rec || Math.abs(rec.aspect - aspect) < .005) return false;
    const im = await loadImg(rec.orig), W = im.naturalWidth, H = im.naturalHeight;
    const c = rec.crop;
    rec.crop = fitCrop(W, H, aspect, c.x + c.w / 2, c.y + c.h / 2); rec.aspect = aspect;
    await render(rec); put(id, rec); return true;
  }

  /* ---------- 裁剪窗口 ---------- */
  const T = s => (window.t ? window.t(s) : s);
  function cropUI(src, aspect, start) {
    return new Promise(async resolve => {
      const im = await loadImg(src), W = im.naturalWidth, H = im.naturalHeight;
      const ov = document.createElement('div'); ov.id = 'ppCropOv';
      ov.innerHTML = `<div class="ppbox"><div class="pph"><b>${T('裁剪照片')}</b><span>${T('拖动框选范围，拖四角缩放；比例跟当前纸张一致')}</span></div>
        <div class="ppstage"><img alt=""><div class="ppframe"><i data-c="nw"></i><i data-c="ne"></i><i data-c="sw"></i><i data-c="se"></i><em></em></div></div>
        <div class="ppf"><button class="btn" data-a="all">${T('尽量大')}</button><span style="flex:1"></span><button class="btn" data-a="no">${T('取消')}</button><button class="btn dark" data-a="ok">${T('用这张')}</button></div></div>`;
      document.body.appendChild(ov);
      const img = ov.querySelector('img'), fr = ov.querySelector('.ppframe'), stage = ov.querySelector('.ppstage');
      img.src = src;
      const maxW = Math.min(innerWidth * .86, 900), maxH = innerHeight * .66, k = Math.min(maxW / W, maxH / H);
      const dw = W * k, dh = H * k; stage.style.width = dw + 'px'; stage.style.height = dh + 'px';
      let c = start ? { ...start } : fitCrop(W, H, aspect);   // 归一化
      const ratio = aspect * H / W;                            // 归一化坐标里 w/h 的比
      const draw = () => { fr.style.left = c.x * dw + 'px'; fr.style.top = c.y * dh + 'px'; fr.style.width = c.w * dw + 'px'; fr.style.height = c.h * dh + 'px'; };
      draw();
      let drag = null;
      fr.addEventListener('pointerdown', e => {
        e.preventDefault(); fr.setPointerCapture(e.pointerId);
        drag = { mode: e.target.dataset.c || 'move', x: e.clientX, y: e.clientY, c0: { ...c } };
      });
      fr.addEventListener('pointermove', e => {
        if (!drag) return;
        const dx = (e.clientX - drag.x) / dw, dy = (e.clientY - drag.y) / dh, o = drag.c0;
        if (drag.mode === 'move') { c.x = Math.max(0, Math.min(1 - o.w, o.x + dx)); c.y = Math.max(0, Math.min(1 - o.h, o.y + dy)); }
        else {
          // 四角缩放：锁定比例，以对角为固定点
          const right = drag.mode.includes('e'), bottom = drag.mode.includes('s');
          const ax = right ? o.x : o.x + o.w, ay = bottom ? o.y : o.y + o.h;
          let w = o.w + (right ? dx : -dx), h = o.h + (bottom ? dy : -dy);
          w = Math.max(w, h * ratio); w = Math.max(.08, w); h = w / ratio;
          const maxw = right ? 1 - ax : ax, maxh = bottom ? 1 - ay : ay;
          if (w > maxw) { w = maxw; h = w / ratio; } if (h > maxh) { h = maxh; w = h * ratio; }
          c = { x: right ? ax : ax - w, y: bottom ? ay : ay - h, w, h };
        }
        draw();
      });
      fr.addEventListener('pointerup', () => { drag = null; });
      const done = v => { ov.remove(); removeEventListener('keydown', key); resolve(v); };
      const key = e => { if (e.key === 'Escape') done(null); if (e.key === 'Enter') done(c); };
      addEventListener('keydown', key);
      ov.addEventListener('click', e => {
        const a = e.target.closest('[data-a]'); if (!a) { if (e.target === ov) done(null); return; }
        if (a.dataset.a === 'all') { c = fitCrop(W, H, aspect, c.x + c.w / 2, c.y + c.h / 2); draw(); }
        if (a.dataset.a === 'no') done(null);
        if (a.dataset.a === 'ok') done(c);
      });
    });
  }
  /** 选照片 → 裁剪 → 存好，返回 id（取消返回 null） */
  function pick(aspect) {
    return new Promise(resolve => {
      const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
      inp.onchange = async () => {
        const f = inp.files && inp.files[0]; if (!f) return resolve(null);
        try {
          const o = await fromFile(f);
          const crop = await cropUI(o.src, aspect); if (!crop) return resolve(null);
          const rec = await render({ orig: o.src, crop, aspect });
          const id = newId(); put(id, rec); resolve(id);
        } catch (e) { console.warn(e); resolve(null); }
      };
      inp.click();
    });
  }
  async function recrop(id, aspect) {
    const rec = cache.get(id); if (!rec) return false;
    const im = await loadImg(rec.orig);
    const start = Math.abs(rec.aspect - aspect) < .005 ? rec.crop : fitCrop(im.naturalWidth, im.naturalHeight, aspect, rec.crop.x + rec.crop.w / 2, rec.crop.y + rec.crop.h / 2);
    const crop = await cropUI(rec.orig, aspect, start); if (!crop) return false;
    rec.crop = crop; rec.aspect = aspect; await render(rec); put(id, rec); return true;
  }
  window.LetterPaperPhoto = { ready, get, url, pick, recrop, fit, gc };
})();
