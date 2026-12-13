/* 写信 · Letter V1 —— 编辑器、纸张、分页、信件夹 */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const VERSION = 'V1.1';
const KEY_DOCS = 'letter.v1.docs', KEY_CUR = 'letter.v1.current', KEY_UI = 'letter.v1.ui';

/* ---------- 尺寸（CSS 像素，96dpi：A4 = 210×297mm） ---------- */
const FORMATS = {
  a5:    { n: 'A5',     w: 559, h: 794 },
  a4:    { n: 'A4',     w: 794, h: 1123 },
  letter:{ n: 'Letter', w: 816, h: 1056 },
  sq:    { n: '方形 1:1', w: 720, h: 720 },
  p34:   { n: '竖版 3:4', w: 720, h: 960 },
  story: { n: '故事 9:16', w: 540, h: 960 },
};
const MARGINS = { s: .075, m: .105, l: .14 };   // × 短边

/* ---------- 纸张 ---------- */
const PAPERS = [
  { id: 'plain',  n: '素白',   bg: '#fbfaf6', ink: '#1f1d1a', rule: 'rgba(0,0,0,0)',          pat: 'none',  noise: .5 },
  { id: 'cream',  n: '横线信纸', bg: '#f6f0e1', ink: '#2a2420', rule: 'rgba(120,92,55,.24)',   pat: 'lines', noise: .7 },
  { id: 'red',    n: '红线信笺', bg: '#f8f3e8', ink: '#2a2420', rule: 'rgba(196,66,44,.38)',   pat: 'lines', noise: .6 },
  { id: 'grid',   n: '方格',   bg: '#f8f6f0', ink: '#22272e', rule: 'rgba(70,110,150,.16)',  pat: 'grid',  noise: .5 },
  { id: 'dots',   n: '点阵',   bg: '#f7f5ef', ink: '#22201d', rule: 'rgba(0,0,0,.22)',       pat: 'dots',  noise: .5 },
  { id: 'kraft',  n: '牛皮纸',  bg: '#d9c29d', ink: '#33251a', rule: 'rgba(80,50,20,.2)',     pat: 'none',  noise: 1.4 },
  { id: 'rose',   n: '胭脂',   bg: '#f4e3dc', ink: '#3b1d1c', rule: 'rgba(178,52,70,.2)',    pat: 'lines', noise: .6 },
  { id: 'sage',   n: '青瓷',   bg: '#e2eadf', ink: '#1f3329', rule: 'rgba(31,51,41,.14)',    pat: 'none',  noise: .6 },
  { id: 'night',  n: '夜色',   bg: '#1c1e22', ink: '#ece6d8', rule: 'rgba(255,255,255,.09)', pat: 'lines', noise: .9 },
];
const INKS = [
  { id: 'auto', n: '随纸', c: null },
  { id: 'black', n: '墨黑', c: '#1d1b18' },
  { id: 'blue', n: '蓝黑', c: '#1e2c4c' },
  { id: 'brown', n: '褐', c: '#4b3324' },
  { id: 'red', n: '绛红', c: '#7b2430' },
  { id: 'green', n: '松绿', c: '#23453a' },
  { id: 'white', n: '月白', c: '#f1ece0' },
];

/* ---------- 字体（与 Poster 一致，外加 3 款英文） ---------- */
const CJK_SERIF = '"LT NotoSerifSC"', CJK_SANS = '"LT NotoSansSC"';
const FONTS = [
  { id: 'serif',   g: '中文', n: '思源宋体',  fam: ['LT NotoSerifSC'], stack: `${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'sans',    g: '中文', n: '思源黑体',  fam: ['LT NotoSansSC'], stack: `${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'wenkai',  g: '中文', n: '霞鹜文楷',  fam: ['LT LXGWWenKai'], stack: `"LT LXGWWenKai",${CJK_SERIF},serif`, ls: '.03em' },
  { id: 'xiaowei', g: '中文', n: '站酷小薇',  fam: ['LT ZCOOLXiaoWei'], stack: `"LT ZCOOLXiaoWei",${CJK_SERIF},serif`, ls: '.03em' },
  { id: 'kuaile',  g: '中文', n: '站酷快乐',  fam: ['LT ZCOOLKuaiLe'], stack: `"LT ZCOOLKuaiLe",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'yozai',   g: '手写', n: '悠哉钢笔',  fam: ['LT Yozai'], stack: `"LT Yozai",${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'xiaolai', g: '手写', n: '小赖手写',  fam: ['LT Xiaolai'], stack: `"LT Xiaolai",${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'longcang',g: '手写', n: '龙藏行书',  fam: ['LT LongCang'], stack: `"LT LongCang",${CJK_SERIF},serif`, ls: '.04em', scale: 1.12 },
  { id: 'caveat',  g: '手写', n: 'Caveat 手写', fam: ['LT Caveat', 'LT Xiaolai'], stack: `"LT Caveat","LT Xiaolai",sans-serif`, ls: '0', scale: 1.12, sample: 'Dear friend' },
  { id: 'lora',    g: '英文（中文配思源宋体）', n: 'Lora 衬线', fam: ['LT Lora', 'LT NotoSerifSC'], stack: `"LT Lora",${CJK_SERIF},serif`, ls: '0', sample: 'Dear friend' },
  { id: 'crimson', g: '英文（中文配思源宋体）', n: 'Crimson 书卷', fam: ['LT Crimson', 'LT NotoSerifSC'], stack: `"LT Crimson",${CJK_SERIF},serif`, ls: '0', scale: 1.08, sample: 'Dear friend' },
  { id: 'typewriter', g: '英文（中文配思源宋体）', n: 'Anonymous 打字机', fam: ['LT Anonymous', 'LT NotoSerifSC'], stack: `"LT Anonymous",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
];
const fontById = id => FONTS.find(f => f.id === id) || FONTS[0];
const paperById = id => PAPERS.find(p => p.id === id) || PAPERS[0];

const DEFAULTS = { paper: 'cream', format: 'a5', font: 'serif', size: 16, lh: 1.9, margin: 'm', align: 'justify', para: 'gap', ink: 'auto', pno: false, decor: 'none' };

const SAMPLE = `# 见字如面

亲爱的朋友：

好久不见。这是一个**安静写信**的地方——选一张纸，挑一支笔，慢慢写。

你可以用 *Markdown* 的写法来排版：一个空行开始新的段落，\`#\` 写标题，\`**两个星号**\` 让字变粗，\`==两个等号==\` 像荧光笔一样划重点。

> 写信的人，总是把最好的时光留在纸上。

想说的事情也可以列出来：

- 最近读的书
- 窗外的天气
- 下次见面想去的地方

---

右边的「纸与笔」可以换纸张、字体、字号和尺寸；写完点「预览」看看成品，再从「导出」存成 Markdown、PNG 或 PDF。

祝好

-> 你的朋友
-> 二〇二六年十二月
`;

/* ---------- 存储 ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } },
};
let docs = store.get(KEY_DOCS, []);
let cur = null;
let mode = 'write';
const ui = Object.assign({ panel: innerWidth > 860, drawer: false, tw: true, head: 'classic', sound: 'typewriter', vol: .5 }, store.get(KEY_UI, {}));

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function newDoc(md = '', settings) {
  return { id: uid(), title: '', md, s: Object.assign({}, DEFAULTS, settings || {}), created: Date.now(), updated: Date.now() };
}
function saveDocs() {
  const ok = store.set(KEY_DOCS, docs);
  store.set(KEY_CUR, cur && cur.id);
  $('#saveState').textContent = ok ? '已自动保存' : '保存失败（浏览器存储已满？）';
}
let saveT = 0;
function touch() {
  cur.updated = Date.now();
  $('#saveState').textContent = '保存中…';
  clearTimeout(saveT); saveT = setTimeout(() => { saveDocs(); renderDocs(); }, 400);
}

/* ---------- 工具 ---------- */
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms);
}
function busy(on, text) { $('#busy').classList.toggle('show', !!on); if (text) $('#busyText').textContent = text; }
function plainTitle(md) {
  for (const line of md.split('\n')) {
    const t = line.replace(/^\s*(#{1,6}|>|->|[-*+]|\d+\.)\s*/, '').replace(/\s*<-\s*$/, '').replace(/[*_~=`]/g, '').trim();
    if (t && !/^-{3,}$/.test(t)) return t.slice(0, 30);
  }
  return '';
}
function docTitle(d) { return d.title || plainTitle(d.md) || '未命名信件'; }
function countWords(md) {
  const t = md.replace(/```[\s\S]*?```/g, m => m.replace(/`/g, ''))
    .replace(/^\s*(#{1,6}|>|->|[-*+]\s|\d+\.\s)/gm, '').replace(/<-\s*$/gm, '')
    .replace(/[*_~=`#>]/g, '').replace(/^-{3,}$/gm, '');
  const cjk = (t.match(/[㐀-鿿豈-﫿　-〿＀-￯]/g) || []).length;
  const words = (t.replace(/[㐀-鿿豈-﫿　-〿＀-￯]/g, ' ').match(/[A-Za-z0-9À-ɏ'’-]+/g) || []).length;
  return cjk + words;
}
function fmtDate(ts) {
  const d = new Date(ts), now = new Date();
  const p = n => String(n).padStart(2, '0');
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${hm}`;
}

/* ---------- 纸张纹理（一次生成，供页面和导出共用） ---------- */
const NOISE = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 180;
  const x = c.getContext('2d'), img = x.createImageData(180, 180), d = img.data;
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) {
    const r = rnd(), light = rnd() > .5;
    const v = light ? 255 : 60; d[i] = d[i + 1] = d[i + 2] = v;
    d[i + 3] = r < .5 ? Math.round(r * 26) : Math.round((1 - r) * 10);
  }
  // 少量纤维
  x.putImageData(img, 0, 0);
  x.globalAlpha = .05; x.strokeStyle = '#6b5a40'; x.lineWidth = .6;
  for (let i = 0; i < 24; i++) { x.beginPath(); const a = rnd() * 180, b = rnd() * 180; x.moveTo(a, b); x.quadraticCurveTo(a + rnd() * 20 - 10, b + rnd() * 20 - 10, a + rnd() * 30 - 15, b + rnd() * 30 - 15); x.stroke(); }
  return c.toDataURL('image/png');
})();

/* ---------- 计算版式 ---------- */
function layout(s) {
  const F = FORMATS[s.format] || FORMATS.a5, f = fontById(s.font), P = paperById(s.paper);
  const S = Math.min(F.w, F.h);
  const m = Math.round(S * (MARGINS[s.margin] || MARGINS.m));
  const fs = Math.round(s.size * (f.scale || 1) * 10) / 10;
  const lh = Math.round(fs * s.lh * 100) / 100;
  const pnoSpace = s.pno ? Math.round(m * .5) : 0;
  const decor = window.LetterDecor ? LetterDecor.decorFor(s.decor || 'none', F.w, F.h, m, P.id === 'night', P.bg) : { layers: [] };
  const rb = Math.round(decor.reserveBottom || 0);
  const lines = Math.max(1, Math.floor((F.h - 2 * m - Math.max(pnoSpace, rb)) / lh));
  const H = lines * lh;
  const ink = (INKS.find(i => i.id === s.ink) || INKS[0]).c || P.ink;
  return { F, f, P, m, fs, lh, H, ink, cw: F.w - 2 * m, decor, rb };
}
function hexA(hex, a) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
/** 纸的样式（内联，导出时随元素一起带走） */
function paperStyle(s, L, fixedHeight) {
  const { F, P, m, fs, lh, ink, f } = L;
  const dark = P.id === 'night';
  const layers = [`url("${NOISE}")`], sizes = ['180px 180px'], pos = ['0 0'], origin = ['padding-box'], clip = ['padding-box'];
  // 横线位置：文字基线下方一点
  const y = Math.round((lh / 2 + fs * .66) * 10) / 10;
  if (P.pat === 'lines') {
    layers.push(`linear-gradient(to bottom,transparent ${y - 1}px,${P.rule} ${y - 1}px,${P.rule} ${y}px,transparent ${y}px)`);
    sizes.push(`100% ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  } else if (P.pat === 'grid') {
    layers.push(`linear-gradient(to bottom,${P.rule} 1px,transparent 1px)`, `linear-gradient(to right,${P.rule} 1px,transparent 1px)`);
    sizes.push(`${lh}px ${lh}px`, `${lh}px ${lh}px`); pos.push('0 0', '0 0'); origin.push('content-box', 'content-box'); clip.push('content-box', 'content-box');
  } else if (P.pat === 'dots') {
    layers.push(`radial-gradient(circle at 1px 1px,${P.rule} 1px,transparent 1.4px)`);
    sizes.push(`${lh}px ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  }
  const noiseOpacityHack = P.noise; // 纹理强度通过叠两层实现
  if (noiseOpacityHack > 1) { layers.splice(1, 0, `url("${NOISE}")`); sizes.splice(1, 0, '137px 137px'); pos.splice(1, 0, '40px 70px'); origin.splice(1, 0, 'padding-box'); clip.splice(1, 0, 'padding-box'); }
  const rep = layers.map(() => 'repeat');
  // 装饰放在最上层
  const dl = (L.decor && L.decor.layers) || [];
  for (let i = dl.length - 1; i >= 0; i--) {
    const d = dl[i];
    layers.unshift(d.img); sizes.unshift(`${typeof d.w === 'number' ? d.w + 'px' : d.w} ${typeof d.h === 'number' ? d.h + 'px' : d.h}`);
    pos.unshift(d.pos); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
  const vign = dark ? 'rgba(0,0,0,.35)' : 'rgba(120,90,40,.10)';
  layers.push(`radial-gradient(ellipse at 50% 45%,transparent 60%,${vign} 100%)`); sizes.push('100% 100%'); pos.push('0 0'); origin.push('border-box'); clip.push('border-box'); rep.push('no-repeat');
  return [
    `width:${F.w}px`, fixedHeight ? `height:${F.h}px` : `min-height:${F.h}px`,
    fixedHeight || !L.rb ? `padding:${m}px` : `padding:${m}px ${m}px ${m + L.rb}px`,
    `background-color:${P.bg}`,
    `background-image:${layers.join(',')}`,
    `background-size:${sizes.join(',')}`,
    `background-position:${pos.join(',')}`,
    `background-origin:${origin.join(',')}`,
    `background-clip:${clip.join(',')}`,
    `background-repeat:${rep.join(',')}`,
    `--ink-c:${ink}`, `--muted-c:${hexA(ink.length === 7 ? ink : '#1d1b18', .62)}`, `--rule-c:${P.rule}`,
    `--hl:${dark ? 'rgba(230,190,80,.28)' : 'rgba(240,200,60,.38)'}`,
    `--ff:${f.stack}`, `--fs:${fs}px`, `--lh:${lh}px`, `--ls:${f.ls}`,
  ].join(';');
}
function pageClasses(s) {
  return 'lt-page' + (s.align === 'justify' ? ' lt-justify' : '') + (s.para === 'indent' ? ' lt-indent' : '');
}

/* ---------- Markdown ---------- */
const mdLib = window.marked && (window.marked.parse ? window.marked : window.marked.marked);
function esc(t) { return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
/** ==高亮==，但不动 `代码` 里的内容 */
function markHL(t) { return t.split(/(`+[^`]*`+)/).map((x, i) => i % 2 ? x : x.replace(/==([^=\n]+)==/g, '<mark>$1</mark>')).join(''); }
function inline(t) {
  t = markHL(t);
  return mdLib ? mdLib.parseInline(t, { breaks: true, gfm: true }) : esc(t);
}
/** 处理信件专用写法：-> 靠右，-> 居中 <-，==高亮== */
function preprocess(md) {
  const out = []; let fence = false, group = null;
  const flush = () => {
    if (!group) return;
    out.push('', `<p class="lt-${group.k}">${group.lines.map(inline).join('<br>')}</p>`, '');
    group = null;
  };
  for (const line of md.replace(/\r\n?/g, '\n').split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { flush(); fence = !fence; out.push(line); continue; }
    if (fence) { out.push(line); continue; }
    const m = line.match(/^\s*->\s?(.*?)\s*$/);
    if (m) {
      let txt = m[1], k = 'r';
      const c = txt.match(/^(.*?)\s*<-$/); if (c) { txt = c[1]; k = 'c'; }
      if (group && group.k !== k) flush();
      if (!group) group = { k, lines: [] };
      group.lines.push(txt);
      continue;
    }
    flush();
    out.push(/^( {4}|\t)/.test(line) ? line : markHL(line));
  }
  flush();
  return out.join('\n');
}
function sanitize(root) {
  root.querySelectorAll('script,style,iframe,object,embed,link,meta,form,input,button,textarea,select,video,audio,svg').forEach(n => n.remove());
  root.querySelectorAll('img').forEach(img => { const s = document.createElement('em'); s.textContent = img.alt ? `［图：${img.alt}］` : ''; img.replaceWith(s); });
  root.querySelectorAll('*').forEach(el => {
    for (const a of [...el.attributes]) {
      const n = a.name.toLowerCase();
      if (n.startsWith('on') || (n === 'href' && /^\s*javascript:/i.test(a.value)) || n === 'style' || n === 'src') el.removeAttribute(a.name);
    }
    if (el.tagName === 'A') { el.removeAttribute('target'); }
  });
  root.querySelectorAll('input[type=checkbox]').forEach(n => n.remove());
}
function renderBlocks(md, s) {
  const src = document.createElement('div');
  src.innerHTML = mdLib ? mdLib.parse(preprocess(md), { breaks: true, gfm: true }) : '<p>' + esc(md).replace(/\n/g, '<br>') + '</p>';
  sanitize(src);
  let blocks = [...src.childNodes].filter(n => n.nodeType === 1);
  if (s.para === 'indent') {
    // 每次回车即新段落：把顶层 <p> 按 <br> 拆开
    const nb = [];
    for (const b of blocks) {
      if (b.tagName !== 'P' || b.className) { nb.push(b); continue; }
      const parts = []; let curP = document.createElement('p');
      for (const n of [...b.childNodes]) {
        if (n.nodeName === 'BR') { parts.push(curP); curP = document.createElement('p'); }
        else curP.appendChild(n);
      }
      parts.push(curP);
      const kept = parts.filter(p => p.textContent.trim());
      kept.forEach(p => { if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.data = p.firstChild.data.replace(/^\s+/, ''); });
      if (kept.length) kept[kept.length - 1].classList.add('lt-pe');
      nb.push(...kept);
    }
    blocks = nb;
  }
  const firstP = blocks.find(b => b.tagName === 'P' && !b.className.includes('lt-r') && !b.className.includes('lt-c'));
  if (firstP && blocks.indexOf(firstP) <= 1) firstP.classList.add('lt-first');
  return blocks;
}

/* ---------- 分页 ---------- */
function textNodes(el) {
  const out = []; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: n => (n.nodeType === 3 || n.nodeName === 'BR') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP,
  });
  while (w.nextNode()) out.push(w.currentNode);
  return out;
}
function textLen(el) { return textNodes(el).reduce((n, t) => n + (t.nodeType === 3 ? t.data.length : 1), 0); }
function sliceEl(el, a, b) {
  const c = el.cloneNode(true); let pos = 0; const rm = [];
  for (const n of textNodes(c)) {
    const len = n.nodeType === 3 ? n.data.length : 1, s = pos, e = pos + len; pos = e;
    if (n.nodeType === 3) {
      const ks = Math.max(a, s) - s, ke = Math.min(b, e) - s;
      if (ke <= ks) rm.push(n); else n.data = n.data.slice(ks, ke);
    } else if (!(s >= a && e <= b)) rm.push(n);
  }
  rm.forEach(n => n.remove());
  [...c.querySelectorAll('*')].reverse().forEach(x => { if (x.nodeName !== 'BR' && !x.textContent && !x.querySelector('br')) x.remove(); });
  while (c.firstChild && (c.firstChild.nodeName === 'BR')) c.firstChild.remove();
  const ft = textNodes(c)[0]; if (ft && ft.nodeType === 3 && a > 0) ft.data = ft.data.replace(/^\s+/, '');
  return c;
}
function paginate(md, s) {
  const L = layout(s);
  const meas = $('#measure'); meas.innerHTML = '';
  const blocks = renderBlocks(md, s);
  const pages = [];
  let page, content;
  const newPage = () => {
    page = document.createElement('div');
    page.className = pageClasses(s);
    page.setAttribute('style', paperStyle(s, L, true));
    content = document.createElement('div');
    content.className = 'lt-content';
    content.style.height = L.H + 'px';
    page.appendChild(content); meas.appendChild(page); pages.push(page);
  };
  const fits = () => { const last = content.lastElementChild; return !last || last.offsetTop + last.offsetHeight <= L.H + 0.5; };
  const splitFit = b => {
    if (b.tagName === 'P' || b.tagName === 'PRE') {
      const total = textLen(b); if (total < 2) return null;
      let lo = 0, hi = total - 1, best = 0;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        const part = sliceEl(b, 0, mid); content.appendChild(part);
        const ok = mid > 0 && fits(); part.remove();
        if (ok) { best = mid; lo = mid + 1; } else hi = mid - 1;
      }
      if (best < 1) return null;
      // 不要把英文单词从中间切开
      const full = b.textContent;
      if (/[A-Za-z0-9]/.test(full[best - 1] || '') && /[A-Za-z0-9]/.test(full[best] || '')) {
        let k = best; while (k > best - 25 && k > 0 && /[A-Za-z0-9'’-]/.test(full[k - 1])) k--;
        if (k > 0 && k > best - 25) best = k;
      }
      const head = sliceEl(b, 0, best), tail = sliceEl(b, best, total);
      head.classList.add('lt-cut'); head.classList.remove('lt-pe');
      tail.classList.add('lt-cont'); tail.classList.remove('lt-first');
      if (!tail.textContent.trim()) return null;
      return [head, tail];
    }
    if (b.tagName === 'UL' || b.tagName === 'OL' || b.tagName === 'BLOCKQUOTE') {
      const head = b.cloneNode(false), tail = b.cloneNode(true);
      content.appendChild(head); let moved = 0;
      while (tail.firstElementChild) {
        const li = tail.firstElementChild; head.appendChild(li);
        if (!fits()) { tail.insertBefore(li, tail.firstChild); break; }
        moved++;
      }
      head.remove();
      if (!moved || !tail.firstElementChild) return null;
      if (b.tagName === 'OL') tail.setAttribute('start', (parseInt(b.getAttribute('start') || '1', 10) + moved));
      head.style.marginBottom = '0';
      return [head, tail];
    }
    return null;
  };
  newPage();
  const q = blocks.slice();
  let guard = 0;
  while (q.length && guard++ < 5000) {
    const b = q.shift();
    content.appendChild(b);
    if (fits()) continue;
    b.remove();
    const r = splitFit(b);
    if (r) { content.appendChild(r[0]); q.unshift(r[1]); newPage(); continue; }
    if (!content.lastElementChild) { content.appendChild(b); newPage(); continue; } // 单块超过一页：照放
    // 标题不要孤零零留在页底
    const last = content.lastElementChild;
    if (/^H[1-4]$/.test(last.tagName) && content.children.length > 1) { last.remove(); q.unshift(b); q.unshift(last); }
    else q.unshift(b);
    newPage();
  }
  // 去掉末尾空页
  while (pages.length > 1 && !pages[pages.length - 1].querySelector('.lt-content').children.length) pages.pop().remove();
  if (s.pno && pages.length) {
    pages.forEach((p, i) => {
      const n = document.createElement('div'); n.className = 'lt-pno';
      n.style.bottom = Math.round(L.m * .5) + 'px';
      n.textContent = pages.length > 1 ? `— ${i + 1} / ${pages.length} —` : '— 1 —';
      p.appendChild(n);
    });
  }
  return { pages, L };
}

/* ---------- 界面渲染 ---------- */
const ed = $('#ed');
let scale = 1;
function applyWritePaper() {
  const s = cur.s, L = layout(s);
  const wp = $('#writePaper');
  wp.className = pageClasses(s);
  wp.setAttribute('style', paperStyle(s, L, false));
  ed.style.minHeight = (L.F.h - 2 * L.m) + 'px';
  autoGrow();
}
function autoGrow() {
  ed.style.height = 'auto';
  ed.style.height = ed.scrollHeight + 'px';
  fitStage();
}
function fitStage() {
  const s = cur.s, F = FORMATS[s.format];
  const avail = $('#desk').clientWidth - 40;
  scale = Math.min(1.15, avail / F.w);
  if (F.w * scale > 900 && F.w > 760) scale = Math.min(scale, 1); // 大纸不放大
  const wrap = $('#sheetWrap'), box = $('#sheetBox');
  wrap.style.transform = `scale(${scale})`;
  wrap.style.width = F.w + 'px';
  box.style.width = F.w * scale + 'px';
  box.style.height = wrap.offsetHeight * scale + 'px';
  if (window.LetterHeads) requestAnimationFrame(updateRail);
}
let fontsReady = Promise.resolve();
function loadFont(id) {
  const f = fontById(id);
  const sample = '见字如面Aa';
  const jobs = [];
  for (const fam of f.fam) for (const w of ['400', '700']) jobs.push(document.fonts.load(`${w} 16px "${fam}"`, sample).catch(() => {}));
  jobs.push(document.fonts.load(`italic 16px "${f.fam[0]}"`, 'Aa').catch(() => {}));
  return Promise.all(jobs);
}
let pageT = 0, pageSeq = 0;
function renderPreview() {
  const seq = ++pageSeq;
  const doIt = () => {
    if (seq !== pageSeq) return;
    const { pages } = paginate(cur.md, cur.s);
    const box = $('#pages'); box.innerHTML = '';
    pages.forEach((p, i) => {
      const w = document.createElement('div'); w.className = 'pwrap';
      w.appendChild(p);
      if (pages.length > 1) { const l = document.createElement('div'); l.className = 'plabel'; l.textContent = `第 ${i + 1} / ${pages.length} 页`; w.appendChild(l); }
      box.appendChild(w);
    });
    fitStage();
  };
  fontsReady.then(doIt);
}
function setMode(m) {
  mode = m;
  document.body.classList.toggle('preview', m === 'preview');
  $$('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  if (m === 'preview') { renderPreview(); updateRail(); } else { fitStage(); ed.focus({ preventScroll: true }); typewriter(); }
}
function applySettings(changed) {
  const s = cur.s;
  if (!changed || changed === 'font') fontsReady = loadFont(s.font);
  applyWritePaper();
  fontsReady.then(() => { applyWritePaper(); });
  if (mode === 'preview') { clearTimeout(pageT); pageT = setTimeout(renderPreview, 60); }
  syncPanel();
}

/* ---------- 设置面板 ---------- */
function buildPanel() {
  $('#papers').innerHTML = PAPERS.map(p => {
    const L = layout(Object.assign({}, DEFAULTS, { paper: p.id, size: 7, lh: 1.6, format: 'a5', margin: 's' }));
    const st = paperStyle(Object.assign({}, DEFAULTS, { paper: p.id }), L, false).split(';').filter(x => /^background/.test(x)).join(';');
    return `<button data-v="${p.id}"><div class="sw" style="${st.replace(/"/g, '&quot;')}"></div>${p.n}</button>`;
  }).join('');
  $('#formats').innerHTML = Object.entries(FORMATS).map(([k, F]) => {
    const r = F.w / F.h, h = 30, w = Math.round(h * r);
    return `<button data-v="${k}"><i style="width:${Math.min(w, 34)}px;height:${w > 34 ? Math.round(34 / r) : h}px"></i>${F.n}</button>`;
  }).join('');
  let g = '';
  $('#fonts').innerHTML = FONTS.map(f => {
    const head = f.g !== g ? `<div class="grp">${(g = f.g)}</div>` : '';
    return `${head}<button data-v="${f.id}"><span style="font-family:${f.stack.replace(/"/g, '&quot;')}">${f.sample || '见字如面'}</span><em>${f.n}</em></button>`;
  }).join('');
  // 装饰
  $('#decors').innerHTML = Object.entries(LetterDecor.DECORS).map(([k, D]) => {
    const d = LetterDecor.decorFor(k, 420, 560, 44, false, '#f6f0e1');
    const bg = d.layers.map(l => l.img).join(',');
    const sz = d.layers.map(l => `${typeof l.w === 'number' ? (l.w / 420 * 100).toFixed(1) + '%' : l.w} ${typeof l.h === 'number' ? (l.h / 560 * 100).toFixed(1) + '%' : l.h}`).join(',');
    const ps = d.layers.map(l => /px/.test(l.pos) ? l.pos.replace(/([\d.]+)px/g, (_, n) => (n / 420 * 100).toFixed(1) + '%') : l.pos).join(',');
    return `<button data-v="${k}"><div class="sw" style="${bg ? `background-image:${bg};background-size:${sz};background-position:${ps}`.replace(/"/g, '&quot;') : ''}"></div>${D.n}</button>`;
  }).join('');
  // 字头
  $('#heads').innerHTML = Object.entries(LetterHeads.HEADS).map(([k, H]) => `<button data-v="${k}" title="${H.artist || ''}">${LetterHeads.preview(k)}${H.n}${H.artist ? `<em>${H.artist}</em>` : ''}</button>`).join('');
  $('#heads').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.head = b.dataset.v; setUI(); ed.focus(); updateRail(); });
  $('#segSound').innerHTML = `<button data-v="off">关</button>` + Object.entries(LetterSound.PROFILES).map(([k, P]) => `<button data-v="${k}">${P.n}</button>`).join('');
  $('#segSound').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.sound = b.dataset.v; setUI(); LetterSound.play('key'); });
  $('#vol').addEventListener('input', e => { ui.vol = +e.target.value; setUI(); });
  $('#vol').addEventListener('change', () => LetterSound.play('key'));
  $('#inks').innerHTML = INKS.map(i => `<button data-v="${i.id}" title="${i.n}" style="${i.c ? 'background:' + i.c : ''}">${i.c ? '' : '自'}</button>`).join('');

  const bind = (sel, key) => $(sel).addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    cur.s[key] = b.dataset.v; touch(); applySettings(key);
  });
  bind('#decors', 'decor'); bind('#papers', 'paper'); bind('#formats', 'format'); bind('#fonts', 'font'); bind('#inks', 'ink');
  bind('#segMargin', 'margin'); bind('#segAlign', 'align'); bind('#segPara', 'para');
  $('#papers').addEventListener('click', e => { // 换夜色纸时，墨色若是深色则改回「随纸」
    const b = e.target.closest('button[data-v]'); if (!b) return;
    const dark = b.dataset.v === 'night', ink = INKS.find(i => i.id === cur.s.ink);
    if (ink && ink.c && (dark !== (ink.id === 'white'))) { cur.s.ink = 'auto'; applySettings('ink'); }
  });
  $('#size').addEventListener('input', e => { cur.s.size = +e.target.value; touch(); applySettings('size'); });
  $('#lh').addEventListener('input', e => { cur.s.lh = +e.target.value; touch(); applySettings('lh'); });
  $('#pno').addEventListener('change', e => { cur.s.pno = e.target.checked; touch(); applySettings('pno'); });
}
function syncPanel() {
  const s = cur.s;
  const on = (sel, v) => $$(sel + ' button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
  on('#papers', s.paper); on('#formats', s.format); on('#decors', s.decor || 'none'); on('#fonts', s.font); on('#inks', s.ink);
  on('#segMargin', s.margin); on('#segAlign', s.align); on('#segPara', s.para);
  $('#size').value = s.size; $('#vSize').textContent = s.size + ' px';
  $('#lh').value = s.lh; $('#vLh').textContent = (+s.lh).toFixed(2);
  $('#pno').checked = !!s.pno;
}

/* ---------- 信件夹 ---------- */
function renderDocs() {
  const list = docs.slice().sort((a, b) => b.updated - a.updated);
  $('#docCount').textContent = list.length + ' 封';
  $('#docs').innerHTML = list.map(d => {
    const snip = d.md.replace(/^\s*#.*$/m, '').replace(/[#>*_~=`-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    return `<div class="it${d.id === cur.id ? ' on' : ''}" data-id="${d.id}"><b>${esc(docTitle(d))}</b><p>${esc(snip) || '（空白）'}</p><time>${fmtDate(d.updated)}</time><button class="x" data-del="${d.id}" title="删除">×</button></div>`;
  }).join('');
}
function openDoc(d) {
  cur = d; store.set(KEY_CUR, d.id);
  ed.value = d.md; $('#title').value = d.title || '';
  $('#title').placeholder = plainTitle(d.md) || '未命名信件';
  $('#wc').textContent = countWords(d.md);
  applySettings();
  renderDocs();
  if (mode === 'preview') renderPreview();
}
$('#docs').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    const d = docs.find(x => x.id === del.dataset.del); if (!d) return;
    if (!confirm(`删除「${docTitle(d)}」？删除后无法恢复。`)) return;
    docs = docs.filter(x => x !== d);
    if (!docs.length) docs.push(newDoc('', cur.s));
    if (d === cur) openDoc(docs.slice().sort((a, b) => b.updated - a.updated)[0]);
    saveDocs(); renderDocs(); return;
  }
  const it = e.target.closest('.it'); if (!it) return;
  const d = docs.find(x => x.id === it.dataset.id); if (d && d !== cur) openDoc(d);
});
$('#btnNew').addEventListener('click', () => {
  const d = newDoc('', cur.s); docs.push(d); saveDocs(); openDoc(d); setMode('write'); ed.focus();
  toast('新的一页。纸张和字体沿用上一封信的设置。');
});
$('#btnImport').addEventListener('click', () => $('#fileIn').click());
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  const text = await f.text();
  const d = newDoc(text.replace(/\r\n?/g, '\n'), cur.s); d.title = f.name.replace(/\.(md|markdown|txt)$/i, '');
  docs.push(d); saveDocs(); openDoc(d); toast(`已导入「${d.title}」`);
});

/* ---------- 编辑 ---------- */
$('#title').addEventListener('input', e => { cur.title = e.target.value.trim(); touch(); });
ed.addEventListener('input', () => {
  cur.md = ed.value; touch(); autoGrow();
  document.body.classList.add('typing');
  $('#wc').textContent = countWords(cur.md);
  $('#title').placeholder = plainTitle(cur.md) || '未命名信件';
  typewriter();
});
function insert(text, selStart, selEnd) {
  ed.focus();
  const ok = document.execCommand && document.execCommand('insertText', false, text);
  if (!ok) { ed.setRangeText(text, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); }
  if (selStart != null) ed.setSelectionRange(selStart, selEnd);
}
function wrap(a, b = a, ph = '文字') {
  const s = ed.selectionStart, e = ed.selectionEnd, sel = ed.value.slice(s, e) || ph;
  if (ed.value.slice(s - a.length, s) === a && ed.value.slice(e, e + b.length) === b && e > s) { // 再点一次取消
    ed.setSelectionRange(s - a.length, e + b.length); insert(sel, s - a.length, s - a.length + sel.length); return;
  }
  insert(a + sel + b, s + a.length, s + a.length + sel.length);
}
function lineRange() {
  const v = ed.value, s = v.lastIndexOf('\n', ed.selectionStart - 1) + 1;
  let e = v.indexOf('\n', ed.selectionEnd); if (e < 0) e = v.length;
  return [s, e];
}
function prefixLines(pre, re) {
  const [s, e] = lineRange(); const block = ed.value.slice(s, e);
  const lines = block.split('\n');
  const allHave = lines.every(l => re.test(l) || !l.trim());
  const out = lines.map(l => !l.trim() ? l : allHave ? l.replace(re, '') : pre + l.replace(/^(#{1,6}\s|>\s?|[-*+]\s|->\s?)/, '').replace(/\s*<-\s*$/, '')).join('\n');
  ed.setSelectionRange(s, e); insert(out, s, s + out.length);
}
const TOOLS = {
  bold: () => wrap('**'), italic: () => wrap('*'), strike: () => wrap('~~'), mark: () => wrap('=='),
  h1: () => prefixLines('# ', /^#\s/), h2: () => prefixLines('## ', /^##\s/),
  quote: () => prefixLines('> ', /^>\s?/), list: () => prefixLines('- ', /^[-*+]\s/),
  right: () => prefixLines('-> ', /^->\s?(?!.*<-\s*$)/),
  center: () => {
    const [s, e] = lineRange(); const l = ed.value.slice(s, e);
    const out = /^->.*<-\s*$/.test(l) ? l.replace(/^->\s?/, '').replace(/\s*<-\s*$/, '') : '-> ' + l.replace(/^->\s?/, '').replace(/\s*<-\s*$/, '') + ' <-';
    ed.setSelectionRange(s, e); insert(out, s, s + out.length);
  },
  hr: () => { const [, e] = lineRange(); ed.setSelectionRange(e, e); insert('\n\n---\n\n'); },
  date: () => {
    const d = new Date();
    const fontEn = /^(lora|crimson|typewriter|caveat)$/.test(cur.s.font);
    const t = fontEn ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
    insert(t);
  },
};
$('#tools').addEventListener('mousedown', e => e.preventDefault());
$('#tools').addEventListener('click', e => { const b = e.target.closest('button[data-t]'); if (b) { if (mode !== 'write') setMode('write'); TOOLS[b.dataset.t](); } });
ed.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && !e.shiftKey && !e.altKey) {
    const k = e.key.toLowerCase();
    if (k === 'b') { e.preventDefault(); TOOLS.bold(); return; }
    if (k === 'i') { e.preventDefault(); TOOLS.italic(); return; }
  }
  if (e.key === 'Enter' && !e.shiftKey && !mod && !e.isComposing) {
    // 列表 / 引用自动续行
    const v = ed.value, p = ed.selectionStart; if (p !== ed.selectionEnd) return;
    const ls = v.lastIndexOf('\n', p - 1) + 1, line = v.slice(ls, p);
    const m = line.match(/^(\s*)([-*+]\s|(\d+)\.\s|>\s?)(.*)$/);
    if (!m) return;
    e.preventDefault();
    if (!m[4].trim()) { ed.setSelectionRange(ls, p); insert(''); insert('\n'); return; }
    const marker = m[3] ? (parseInt(m[3], 10) + 1) + '. ' : m[2];
    insert('\n' + m[1] + marker);
  }
});
['click', 'keyup', 'focus'].forEach(ev => ed.addEventListener(ev, () => typewriter()));

/* 打字机：光标所在行停在屏幕中间 */
function caretPos() {
  const L = layout(cur.s), meas = $('#measure');
  const mir = document.createElement('div');
  mir.className = 'lt-page';
  mir.setAttribute('style', `width:${L.cw}px;font-family:${L.f.stack};font-size:${L.fs}px;line-height:${L.lh}px;letter-spacing:${L.f.ls};white-space:pre-wrap;overflow-wrap:break-word;padding:0`);
  mir.textContent = ed.value.slice(0, ed.selectionStart);
  const mk = document.createElement('span'); mk.textContent = '​'; mir.appendChild(mk);
  meas.appendChild(mir); const p = { x: mk.offsetLeft, top: mk.offsetTop, L }; mir.remove();
  return p;
}
function caretY() { const p = caretPos(); return p.top + p.L.lh / 2; }
let twRaf = 0;
function typewriter() {
  if (mode !== 'write') return;
  cancelAnimationFrame(twRaf);
  twRaf = requestAnimationFrame(() => {
    if (ui.tw && document.activeElement === ed) {
      const desk = $('#desk'), L = layout(cur.s);
      const y = $('#sheetBox').offsetTop + (L.m + caretY()) * scale;
      const target = Math.max(0, y - desk.clientHeight * .42);
      if (Math.abs(desk.scrollTop - target) > 2) desk.scrollTop = target;
    }
    updateRail();
  });
}
/* 导轨跟着光标：导轨在当前行下方，字头停在光标处 */
let railLine = -1, bellLine = -1;
function updateRail() {
  if (!window.LetterHeads || !cur) return;
  if (mode !== 'write' || ui.head === 'none') { LetterHeads.place(0, 0, 0, 0, false); return; }
  const p = caretPos(), L = p.L;
  const r = $('#writePaper').getBoundingClientRect(), d = $('#desk').getBoundingClientRect();
  const x = r.left + (L.m + p.x) * scale;
  const y = r.top + (L.m + p.top + L.lh) * scale;
  const vis = y > d.top + 20 && y < d.bottom - 40;
  LetterHeads.place(x, y, d.left, d.width - 14, vis);
  railLine = Math.round(p.top / L.lh);
  // 快到行尾时「叮」一声，像真的打字机
  if (p.x > L.cw * .9 && bellLine !== railLine && ed.selectionStart === ed.value.length) { bellLine = railLine; if (soundArmed) LetterSound.play('bell'); }
}
let soundArmed = false;
ed.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key;
  let what = null;
  if (k === 'Enter') what = 'enter';
  else if (k === 'Backspace' || k === 'Delete') what = 'back';
  else if (k === ' ') what = 'space';
  else if (k.length === 1 || k === 'Process' || e.isComposing || e.keyCode === 229) what = 'key';
  if (!what) return;
  soundArmed = true;
  LetterSound.play(what);
  if (what !== 'back') LetterHeads.strike();
  setTimeout(() => { soundArmed = false; }, 300);
});
$('#desk').addEventListener('scroll', () => { if (mode === 'write') requestAnimationFrame(updateRail); }, { passive: true });

/* ---------- 顶栏与状态栏 ---------- */
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
function setUI() {
  document.body.classList.toggle('panel-open', ui.panel);
  document.body.classList.toggle('drawer-open', ui.drawer);
  $('#btnPanel').classList.toggle('on', ui.panel);
  $('#btnDrawer').classList.toggle('on', ui.drawer);
  $('#btnTw').classList.toggle('on', ui.tw);
  if (ui.sound !== 'off') ui.lastSound = ui.sound;
  LetterSound.setKind(ui.sound); LetterSound.setVolume(ui.vol);
  LetterHeads.setStyle(ui.head);
  $$('#heads button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.head));
  $$('#segSound button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.sound));
  $('#vol').value = ui.vol; $('#vVol').textContent = Math.round(ui.vol * 100) + '%';
  $('#btnSound').classList.toggle('on', ui.sound !== 'off');
  $('#btnSound').textContent = ui.sound === 'off' ? '静音' : '声音';
  $('#vHead').textContent = (LetterHeads.HEADS[ui.head] || {}).n || '';
  updateRail();
  store.set(KEY_UI, { panel: ui.panel, drawer: ui.drawer, tw: ui.tw, head: ui.head, sound: ui.sound, vol: ui.vol, lastSound: ui.lastSound });
  setTimeout(fitStage, 220);
}
$('#btnPanel').addEventListener('click', () => { ui.panel = !ui.panel; if (ui.panel && innerWidth <= 860) ui.drawer = false; setUI(); });
$('#btnDrawer').addEventListener('click', () => { ui.drawer = !ui.drawer; if (ui.drawer && innerWidth <= 860) ui.panel = false; setUI(); });
$('#btnSound').addEventListener('click', () => { ui.sound = ui.sound === 'off' ? (ui.lastSound || 'typewriter') : 'off'; setUI(); LetterSound.play('key'); ed.focus(); });
$('#btnTw').addEventListener('click', () => { ui.tw = !ui.tw; setUI(); if (ui.tw) { ed.focus(); typewriter(); } });
$('#btnFocus').addEventListener('click', () => { document.body.classList.toggle('focus'); $('#btnFocus').classList.toggle('on'); if (mode !== 'write') setMode('write'); ed.focus(); });
const exportMenu = $('#exportMenu');
$('#btnExport').addEventListener('click', e => { e.stopPropagation(); exportMenu.classList.toggle('open'); });
document.addEventListener('click', e => { if (!exportMenu.contains(e.target)) exportMenu.classList.remove('open'); });

/* 计时（自由写作） */
const TIMES = [0, 10, 15, 25];
let timerIdx = 0, timerEnd = 0, timerInt = 0;
$('#btnTimer').addEventListener('click', () => {
  timerIdx = (timerIdx + 1) % TIMES.length;
  clearInterval(timerInt);
  const b = $('#btnTimer');
  if (!TIMES[timerIdx]) { b.textContent = '计时'; b.classList.remove('on'); return; }
  timerEnd = Date.now() + TIMES[timerIdx] * 60000; b.classList.add('on');
  const tick = () => {
    const left = Math.max(0, timerEnd - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000);
    b.textContent = `${m}:${String(s).padStart(2, '0')}`;
    if (!left) { clearInterval(timerInt); timerIdx = 0; b.classList.remove('on'); b.textContent = '计时'; toast('时间到。可以停下笔，读一读刚写的。', 5000); }
  };
  tick(); timerInt = setInterval(tick, 1000);
  ed.focus();
});

document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === 'e') { e.preventDefault(); setMode(mode === 'write' ? 'preview' : 'write'); }
  else if (mod && k === 's') { e.preventDefault(); saveDocs(); toast('已保存在这台设备的浏览器里'); }
  else if (mod && k === 'p') { e.preventDefault(); window.LetterExport && LetterExport.run('print'); }
  else if (e.key === 'Escape') {
    if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); $('#btnFocus').classList.remove('on'); }
    exportMenu.classList.remove('open');
  }
});
addEventListener('resize', () => { fitStage(); updateRail(); });
addEventListener('mousemove', () => document.body.classList.remove('typing'), { passive: true });
addEventListener('beforeunload', () => { clearTimeout(saveT); saveDocs(); });

/* ---------- 启动 ---------- */
(function init() {
  if (!mdLib) console.warn('marked 没有载入，Markdown 将按纯文本显示');
  buildPanel();
  if (!docs.length) { const d = newDoc(SAMPLE); docs.push(d); saveDocs(); }
  const id = store.get(KEY_CUR, null);
  const d = docs.find(x => x.id === id) || docs.slice().sort((a, b) => b.updated - a.updated)[0];
  setUI();
  openDoc(d);
  // 首次打开时把光标放在最后
  requestAnimationFrame(() => { fitStage(); });
})();

/* 给 export.js 用 */
window.Letter = { get cur() { return cur; }, paginate, layout, fontById, FORMATS, docTitle, toast, busy, VERSION, setMode: m => setMode(m), get mode() { return mode; } };
