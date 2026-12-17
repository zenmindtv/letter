/* 写信 · Letter V1 —— 导出：Markdown / PNG / PDF / 打印 */
'use strict';
(function () {
  const L = window.Letter;
  const $ = s => document.querySelector(s);

  /* 字体文件（导出图片时要把字体嵌进去，否则会退回系统字体） */
  const FACE_FILES = {
    'LT NotoSerifSC': [{ u: 'fonts/NotoSerifSC.woff2' }],
    'LT NotoSansSC': [{ u: 'fonts/NotoSansSC.woff2' }],
    'LT LXGWWenKai': [{ u: 'fonts/LXGWWenKai.woff2' }],
    'LT ChironGoRound': [{ u: 'fonts/ChironGoRound.woff' }],
    'LT ZCOOLKuaiLe': [{ u: 'fonts/ZCOOLKuaiLe.woff2' }],
    'LT LongCang': [{ u: 'fonts/LongCang.woff2' }],
    'LT Yozai': [{ u: 'fonts/Yozai.woff2' }],
    'LT Xiaolai': [{ u: 'fonts/Xiaolai.woff2' }],
    'LT Caveat': [{ u: 'fonts/Caveat.woff2', w: '400 700' }],
    'LT Lora': [{ u: 'fonts/Lora.woff', w: '400 700' }, { u: 'fonts/Lora-Italic.woff', w: '400 700', st: 'italic' }],
    'LT Crimson': [{ u: 'fonts/CrimsonText.woff' }, { u: 'fonts/CrimsonText-Bold.woff', w: '700' }, { u: 'fonts/CrimsonText-Italic.woff', st: 'italic' }],
    'LT Anonymous': [{ u: 'fonts/AnonymousPro.woff' }, { u: 'fonts/AnonymousPro-Bold.woff', w: '700' }, { u: 'fonts/AnonymousPro-Italic.woff', st: 'italic' }],
    'LT LXGWMarker': [{ u: 'fonts/LXGWMarkerGothic.woff' }],
    'LT MaShanZheng': [{ u: 'fonts/MaShanZheng.woff' }],
    'LT ZhiMangXing': [{ u: 'fonts/ZhiMangXing.woff' }],
    'LT EBGaramond': [{ u: 'fonts/EBGaramond.woff', w: '400 800' }, { u: 'fonts/EBGaramond-Italic.woff', w: '400 800', st: 'italic' }],
    'LT Playfair': [{ u: 'fonts/Playfair.woff', w: '400 900' }, { u: 'fonts/Playfair-Italic.woff', w: '400 900', st: 'italic' }],
    'LT SpecialElite': [{ u: 'fonts/SpecialElite.woff' }],
    'LT SmileySans': [{ u: 'fonts/SmileySans.woff2' }],
    'LT ChillRound': [{ u: 'fonts/ChillRound.woff2' }],
    'LT MaoKen': [{ u: 'fonts/MaoKenTangYuan.woff2' }],
    'LT YouShe': [{ u: 'fonts/YouSheBiaoTiHei.woff2' }],
    'LT QianTu': [{ u: 'fonts/QianTuBiFeng.woff2' }],
    'LT ZiZhi': [{ u: 'fonts/ZiZhiXiHuan.woff2' }],
    'LT YouRan': [{ u: 'fonts/YanShiYouRan.woff2' }],
    'LT Xuandong': [{ u: 'fonts/XuandongKaishu.woff2' }],
    'LT CourierPrime': [{ u: 'fonts/CourierPrime.woff2' }, { u: 'fonts/CourierPrime-Bold.woff2', w: '700' }, { u: 'fonts/CourierPrime-Italic.woff2', st: 'italic' }],
    'LT Cormorant': [{ u: 'fonts/CormorantGaramond.woff2', w: '300 700' }, { u: 'fonts/CormorantGaramond-Italic.woff2', w: '300 700', st: 'italic' }],
    'LT Baskerville': [{ u: 'fonts/LibreBaskerville.woff2', w: '400 700' }, { u: 'fonts/LibreBaskerville-Italic.woff2', w: '400 700', st: 'italic' }],
    'LT Dancing': [{ u: 'fonts/DancingScript.woff2', w: '400 700' }],
  };
  const dataCache = {};
  function toDataURL(url) {
    if (!dataCache[url]) {
      dataCache[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); })
        .then(b => new Promise((res, rej) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.onerror = rej; fr.readAsDataURL(b); }))
        .catch(e => { delete dataCache[url]; throw e; });
    }
    return dataCache[url];
  }
  async function fontFaceCSS(s, md) {
    const f = L.fontById(s.font);
    const fams = new Set(f.fam);
    if (/`/.test(md)) fams.add('LT Anonymous');
    // 文字样式里单独选的字体也要嵌进去
    for (const m of (md || '').matchAll(/data-ts-font="([a-z0-9_-]+)"/gi)) { const g = L.fontById(m[1]); if (g && g.id === m[1]) g.fam.forEach(x => fams.add(x)); }
    const out = [];
    for (const fam of fams) {
      for (const face of FACE_FILES[fam] || []) {
        try {
          const data = await toDataURL(face.u);
          const fmt = face.u.endsWith('woff2') ? 'woff2' : 'woff';
          out.push(`@font-face{font-family:"${fam}";src:url(${data}) format("${fmt}");font-weight:${face.w || '400'};font-style:${face.st || 'normal'}}`);
        } catch (e) { console.warn('字体嵌入失败', face.u, e); }
      }
    }
    return out.join('\n');
  }

  /* 一页 → canvas（SVG foreignObject，所见即所得） */
  async function rasterize(page, w, h, k, faceCSS) {
    const css = $('#paper-css').textContent;
    const clone = page.cloneNode(true);
    const xhtml = new XMLSerializer().serializeToString(clone);
    // 不用 viewBox 缩放（Safari / Mac 桌面版不认，会只画在左上角）：外框直接是放大后的尺寸，里面用 CSS transform 放大
    const W = Math.round(w * k), H = Math.round(h * k);
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">` +
      `<foreignObject x="0" y="0" width="${W}" height="${H}">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;margin:0;padding:0;transform:scale(${k});transform-origin:0 0"><style>${escXml(faceCSS + '\n' + css)}</style>${xhtml}</div>` +
      `</foreignObject></svg>`;
    const img = new Image();
    img.decoding = 'sync';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode().catch(() => new Promise((res, rej) => { img.onload = res; img.onerror = rej; }));
    const c = document.createElement('canvas');
    c.width = Math.round(w * k); c.height = Math.round(h * k);
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0, c.width, c.height);
    // Safari 偶尔第一次画不出字体，等一下再画一遍
    if (/^((?!chrome|android).)*safari/i.test(navigator.userAgent)) { await new Promise(r => setTimeout(r, 250)); x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); }
    return c;
  }
  function escXml(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  async function buildCanvases(k) {
    const doc = L.cur, s = doc.s;
    const { pages, L: lay } = L.paginate(doc.md, s);
    const face = await fontFaceCSS(s, doc.md);
    const out = [];
    for (let i = 0; i < pages.length; i++) {
      L.busy(true, pages.length > 1 ? `正在生成第 ${i + 1} / ${pages.length} 页…` : '正在生成…');
      out.push(await rasterize(pages[i], lay.F.w, lay.F.h, k, face));
    }
    return { canvases: out, lay };
  }
  function exportScale(F) { return Math.max(2, Math.min(4, 1300 / F.w)); }   // A4 → 1588px 宽；小卡片放大到 4 倍，便签 → 1152px

  function fileBase() {
    const d = new Date(), p = n => String(n).padStart(2, '0');
    const t = (L.docTitle(L.cur) || '信').replace(/[\\/:*?"<>|#&'\u0000-\u001f]/g, '').trim().slice(0, 40) || '信';
    return `${t} ${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }
  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  /* ---------- 存到哪里：能选的就让用户选文件夹和文件名（Chrome、Edge、Windows 桌面版），不能选就下载 ---------- */
  const TYPES = { md: { description: 'Markdown', accept: { 'text/markdown': ['.md'] } }, png: { description: 'PNG 图片', accept: { 'image/png': ['.png'] } }, webp: { description: 'WebP 图片', accept: { 'image/webp': ['.webp'] } }, pdf: { description: 'PDF', accept: { 'application/pdf': ['.pdf'] } } };
  let target = null;   // 这一次导出要写到的地方，在点按钮那一刻就选好（之后浏览器就不让弹窗了）
  async function pickTarget(names) {
    const start = (L.getDir && L.getDir()) || 'documents';
    try {
      if (names.length === 1 && window.showSaveFilePicker) {
        const ext = names[0].split('.').pop();
        const h = await window.showSaveFilePicker({ id: 'letter-export', suggestedName: names[0], types: TYPES[ext] ? [TYPES[ext]] : undefined, startIn: start });
        return { label: h.name, write: async blob => { const w = await h.createWritable(); await w.write(blob); await w.close(); } };
      }
      if (names.length > 1 && window.showDirectoryPicker) {
        const dir = await window.showDirectoryPicker({ id: 'letter-export', mode: 'readwrite', startIn: start });
        return { label: dir.name, write: async (blob, name) => { const fh = await dir.getFileHandle(name, { create: true }), w = await fh.createWritable(); await w.write(blob); await w.close(); } };
      }
    } catch (e) { if (e && e.name === 'AbortError') return false; }
    return null;   // 选不了：下载
  }
  async function save(blob, name) {
    if (target) { await target.write(blob, name); return; }
    download(blob, name);
  }
  const where = () => target ? t('，存在「{}」', target.label) : '';
  const toBlob = (c, type, q) => new Promise((res, rej) => {
    try { c.toBlob(b => b ? res(b) : rej(new Error('toBlob 失败')), type, q); } catch (e) { rej(e); }
  });

  /* ---------- 各种导出 ---------- */
  async function exportMd() {
    const doc = L.cur;
    let md = window.LetterPhotos ? LetterPhotos.embed(doc.md) : doc.md;
    if (doc.title && !md.trimStart().startsWith('#')) md = `# ${doc.title}\n\n` + md;
    await save(new Blob([md], { type: 'text/markdown;charset=utf-8' }), fileBase() + '.md');
    if (L.markFileSaved) L.markFileSaved();
    L.toast(t('已导出 Markdown{}', where()));
  }
  async function exportPng(long) {
    const F = L.FORMATS[L.cur.s.format];
    let k = exportScale(F);
    const { canvases } = await buildCanvases(k);
    if (canvases.length === 1 || !long) {
      for (let i = 0; i < canvases.length; i++) {
        const b = await toBlob(canvases[i], 'image/png');
        await save(b, fileBase() + (canvases.length > 1 ? `-${i + 1}` : '') + '.png');
        if (canvases.length > 1 && !target) await new Promise(r => setTimeout(r, 350));
      }
      L.toast(canvases.length > 1 ? t('已导出 {} 张 PNG（每页一张）{}', canvases.length, where()) : t('已导出 PNG{}', where()));
      return;
    }
    // 长图：竖着拼起来，超过浏览器画布上限就缩小
    const W = canvases[0].width, H = canvases.reduce((n, c) => n + c.height, 0);
    const f = Math.min(1, 30000 / H);
    const big = document.createElement('canvas'); big.width = Math.round(W * f); big.height = Math.round(H * f);
    const x = big.getContext('2d'); let y = 0;
    for (const c of canvases) { x.drawImage(c, 0, y, c.width * f, c.height * f); y += c.height * f; }
    await save(await toBlob(big, 'image/png'), fileBase() + '-长图.png');
    L.toast(t('已导出长图（{} 页拼成一张）{}', canvases.length, where()));
  }
  // 小图：每页约 1000px 宽。WebP 用 0.85 的质量，体积通常是 PNG 的十分之一左右；浏览器不会编码 WebP 时改存 JPG
  async function exportSmall(kind) {
    const F = L.FORMATS[L.cur.s.format];
    const { canvases } = await buildCanvases(kFor(F, SIZES.s));
    let total = 0, ext = kind === 'webp' ? 'webp' : 'png', fell = false;
    for (let i = 0; i < canvases.length; i++) {
      let b;
      if (kind === 'webp') {
        b = await toBlob(canvases[i], 'image/webp', .85);
        if (!b || b.type !== 'image/webp') { fell = true; ext = 'jpg'; const c = document.createElement('canvas'); c.width = canvases[i].width; c.height = canvases[i].height; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(canvases[i], 0, 0); b = await toBlob(c, 'image/jpeg', .86); }
      } else { b = await toBlob(canvases[i], 'image/png'); for (const st of [6, 12]) { if (b.size <= 1000000) break; b = await toBlob(posterize(canvases[i], st), 'image/png'); } }
      total += b.size;
      await save(b, fileBase() + (canvases.length > 1 ? `-${i + 1}` : '') + '.' + ext);
      if (canvases.length > 1 && !target) await new Promise(r => setTimeout(r, 350));
    }
    const sz = total > 1048576 ? (total / 1048576).toFixed(1) + ' MB' : Math.round(total / 1024) + ' KB';
    L.toast(t('已导出 {} 张 {} 小图（{}px 宽，共 {}）', canvases.length, ext.toUpperCase(), canvases[0].width, sz) + (fell ? t('。这个浏览器不能存 WebP，已改成 JPG') : '') + where(), 4500);
  }
  async function exportPdf() {
    const F = L.FORMATS[L.cur.s.format];
    const { canvases } = await buildCanvases(exportScale(F) + .5);
    const pages = [];
    for (const c0 of canvases) {
      // JPEG 没有透明：毛边纸被咬掉的边缘垫成白色
      const c = document.createElement('canvas'); c.width = c0.width; c.height = c0.height;
      const x = c.getContext('2d'); x.fillStyle = '#ffffff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(c0, 0, 0);
      pages.push({ jpg: new Uint8Array(await (await toBlob(c, 'image/jpeg', .92)).arrayBuffer()), pw: c.width, ph: c.height, w: F.w * .75, h: F.h * .75 });
    }
    await save(new Blob([makePdf(pages)], { type: 'application/pdf' }), fileBase() + '.pdf');
    L.toast(t('已导出 PDF（{} 页）{}', pages.length, where()));
  }
  /** 极简 PDF：每页一张 JPEG */
  function makePdf(pages) {
    const enc = new TextEncoder(), parts = [], offs = [];
    let len = 0;
    const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
    put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
    const N = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
    obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
    obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${N} >>`));
    pages.forEach((p, i) => {
      const po = 3 + i * 3, co = po + 1, io = po + 2;
      const w = p.w.toFixed(2), h = p.h.toFixed(2);
      obj(po, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Im${i} ${io} 0 R >> >> /Contents ${co} 0 R >>`));
      const cs = `q ${w} 0 0 ${h} 0 0 cm /Im${i} Do Q`;
      obj(co, () => { put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`); });
      obj(io, () => { put(`<< /Type /XObject /Subtype /Image /Width ${p.pw} /Height ${p.ph} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.jpg.length} >>\nstream\n`); put(p.jpg); put('\nendstream'); });
    });
    const total = 3 + N * 3, xref = len;
    let x = `xref\n0 ${total}\n0000000000 65535 f \n`;
    for (let n = 1; n < total; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    put(x + `trailer\n<< /Size ${total} /Root 1 0 R /Info << /Producer (Letter ${L.VERSION} letter.zenmind.club) >> >>\nstartxref\n${xref}\n%%EOF\n`);
    const out = new Uint8Array(len); let o = 0; for (const b of parts) { out.set(b, o); o += b.length; }
    return out;
  }

  /* 打印：浏览器自带「存为 PDF」得到可选中文字的 PDF */
  function preparePrint() {
    const s = L.cur.s, F = L.FORMATS[s.format];
    const { pages } = L.paginate(L.cur.md, s);
    const root = $('#printRoot'); root.innerHTML = '';
    pages.forEach(p => root.appendChild(p));
    $('#pageRule').textContent =
      `@page{size:${F.w}px ${F.h}px;margin:0}
@media print{
  html,body{height:auto!important;overflow:visible!important;background:none!important}
  body>*:not(#printRoot){display:none!important}
  #printRoot{display:block!important}
  #printRoot .lt-page{break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact;height:${F.h - 1}px!important}
  #printRoot .lt-page:last-child{break-after:auto;page-break-after:auto}
}`;
  }
  async function doPrint() {
    const f = L.fontById(L.cur.s.font);
    await Promise.all(f.fam.map(fam => document.fonts.load(`16px "${fam}"`, '见字如面Aa').catch(() => {})));
    preparePrint();
    setTimeout(() => window.print(), 60);
  }
  addEventListener('beforeprint', () => { if (!$('#printRoot').children.length) preparePrint(); });
  addEventListener('afterprint', () => { $('#printRoot').innerHTML = ''; });

  async function run(kind) {
    $('#exportMenu').classList.remove('open');
    target = null;
    try {
      // 先问存到哪里（必须在点击的当下弹出），再慢慢生成
      if (kind !== 'print') {
        let names;
        if (kind === 'md') names = [fileBase() + '.md'];
        else if (kind === 'pdf') names = [fileBase() + '.pdf'];
        else if (kind === 'png-long') names = [fileBase() + '-长图.png'];
        else if (kind === 'webp' || kind === 'png-small') { const n = L.paginate(L.cur.md, L.cur.s).pages.length, x = kind === 'webp' ? 'webp' : 'png'; names = n > 1 ? Array.from({ length: n }, (_, i) => `${fileBase()}-${i + 1}.${x}`) : [fileBase() + '.' + x]; }
        else { const n = L.paginate(L.cur.md, L.cur.s).pages.length; names = n > 1 ? Array.from({ length: n }, (_, i) => `${fileBase()}-${i + 1}.png`) : [fileBase() + '.png']; }
        const t = await pickTarget(names);
        if (t === false) return;   // 用户取消了
        target = t;
      }
      if (kind === 'md') return await exportMd();
      if (kind === 'print') return doPrint();
      if (location.protocol === 'file:') L.toast('本地直接打开时，图片里的字体可能无法嵌入；部署到网站上就正常。', 4000);
      L.busy(true, '正在排版…');
      await document.fonts.ready;
      if (kind === 'png') await exportPng(false);
      else if (kind === 'png-long') await exportPng(true);
      else if (kind === 'png-small' || kind === 'webp') await exportSmall(kind);
      else if (kind === 'pdf') await exportPdf();
    } catch (e) {
      console.error(e);
      L.toast(e && e.name === 'SecurityError' ? '这个浏览器不允许导出图片。请换 Chrome / Edge，或用「打印 / 存为 PDF」。' : '导出失败：' + (e && e.message || e), 5000);
    } finally { L.busy(false); }
  }
  $('#exportMenu .pop').addEventListener('click', e => { const b = e.target.closest('button[data-ex]'); if (b) run(b.dataset.ex); });

  /* ---------- 复制成图片：整封信（多页竖着拼成一张）放进剪贴板 ---------- */
  // 三种大小：按目标宽度算放大倍数，直接用这个倍数排版成图（比先画大再缩小更清楚）
  const SIZES = { s: 1000, m: 1600, l: 2400 };
  const kFor = (F, w) => Math.max(.6, Math.min(5, w / F.w));
  function stitch(canvases, maxH) {
    if (canvases.length === 1) return canvases[0];
    const W = canvases[0].width, H = canvases.reduce((n, x) => n + x.height, 0), f = Math.min(1, maxH / H);
    const c = document.createElement('canvas'); c.width = Math.round(W * f); c.height = Math.round(H * f);
    const x = c.getContext('2d'); let y = 0; for (const p of canvases) { x.drawImage(p, 0, y, p.width * f, p.height * f); y += p.height * f; }
    return c;
  }
  // 把每个颜色通道取整到 step 的倍数：纸纹里肉眼看不出的细小起伏被抹平，PNG 能压小很多
  function posterize(c, step) {
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height;
    const x = o.getContext('2d'); x.drawImage(c, 0, 0);
    const im = x.getImageData(0, 0, o.width, o.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { d[i] = Math.round(d[i] / step) * step; d[i + 1] = Math.round(d[i + 1] / step) * step; d[i + 2] = Math.round(d[i + 2] / step) * step; }
    x.putImageData(im, 0, 0); return o;
  }
  // 小图：先按 1000px 宽做；超过 1 MB 就依次抹平纸纹细节，还不够才缩小
  async function smallPng(k, maxH, limit) {
    let blob, c;
    for (let tries = 0; tries < 6; tries++) {
      const { canvases } = await buildCanvases(k);
      c = stitch(canvases, maxH);
      for (const step of [1, 6, 12]) {
        blob = await toBlob(step > 1 ? posterize(c, step) : c, 'image/png');
        if (blob.size <= limit) return { blob, w: c.width };
      }
      k *= Math.max(.7, Math.sqrt(limit * .95 / blob.size));
    }
    return { blob, w: c.width };
  }
  async function copyImage(size) {
    $('#copyMenu').classList.remove('open');
    if (L.setCopySize) L.setCopySize(size);
    if (!navigator.clipboard || !window.ClipboardItem) { L.toast('这个浏览器不支持把图片放进剪贴板，请用「导出 → PNG」。', 4000); return; }
    let bytes = 0, w = 0;
    const make = (async () => {
      await document.fonts.ready;
      const F = L.FORMATS[L.cur.s.format];
      const k = kFor(F, SIZES[size] || SIZES.m);
      let blob;
      if (size === 's') ({ blob, w } = await smallPng(k, 9000, 1000000));
      else { const { canvases } = await buildCanvases(k); const c = stitch(canvases, 16000); w = c.width; blob = await toBlob(posterize(c, 4), 'image/png'); }   // 中、大图：抹掉看不出的细小起伏，体积少一半左右
      bytes = blob.size; return blob;
    })();
    try {
      L.busy(true, '正在生成图片…');
      // 把「生成中的图片」直接交给剪贴板，Safari 也认
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': make })]);
      const n = L.paginate(L.cur.md, L.cur.s).pages.length, sz = bytes > 1048576 ? (bytes / 1048576).toFixed(1) + ' MB' : Math.round(bytes / 1024) + ' KB';
      L.toast(n > 1 ? t('已复制成图片（{} 页拼成一张，{}px 宽 · {}），可以直接粘贴', n, w, sz) : t('已复制成图片，{}px 宽 · {}，可以直接粘贴', w, sz));
    } catch (e) {
      console.error(e);
      L.toast('复制失败：' + (e && e.message || e) + '。可以改用「导出 → PNG」。', 5000);
    } finally { L.busy(false); }
  }
  $('#copyMenu .pop').addEventListener('click', e => { const b = e.target.closest('button[data-cp]'); if (b) copyImage(b.dataset.cp); });
  window.LetterExport = { run, makePdf, copyImage };
})();
