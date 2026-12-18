/* 写信 · Letter V1.2 —— 编辑器、纸张、分页、信件夹 */
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const VERSION = 'V6.8.1';
const KEY_DOCS = 'letter.v1.docs', KEY_CUR = 'letter.v1.current', KEY_UI = 'letter.v1.ui';

/* ---------- 尺寸（CSS 像素，96dpi：A4 = 210×297mm） ---------- */
const FORMATS = {
  a5:    { g: '信纸', n: 'A5',     w: 559, h: 794 },
  a4:    { g: '信纸', n: 'A4',     w: 794, h: 1123 },
  letter:{ g: '信纸', n: 'Letter', w: 816, h: 1056 },
  a4l:   { g: '信纸', n: 'A4 横版', w: 1123, h: 794 },
  a5l:   { g: '信纸', n: 'A5 横版', w: 794, h: 559 },
  // 写一点小感慨：明信片、卡片、便签、书签（96dpi 换算的真实尺寸）
  post:  { g: '卡片与便签', n: '明信片', w: 559, h: 378 },        // 148×100mm
  postv: { g: '卡片与便签', n: '明信片 竖', w: 378, h: 559 },
  a6:    { g: '卡片与便签', n: 'A6 卡片', w: 397, h: 559 },      // 105×148mm
  index: { g: '卡片与便签', n: '卡片 3×5', w: 480, h: 288 },     // 3×5 英寸索引卡
  memo:  { g: '卡片与便签', n: '便签 方', w: 288, h: 288 },      // 3×3 英寸便利贴
  memol: { g: '卡片与便签', n: '便签 长', w: 384, h: 576 },      // 4×6 英寸
  mark:  { g: '卡片与便签', n: '书签', w: 189, h: 567 },         // 50×150mm
  sq:    { g: '社交分享', n: '方形 1:1', w: 720, h: 720 },
  p34:   { g: '社交分享', n: '竖版 3:4', w: 720, h: 960 },
  story: { g: '社交分享', n: '故事 9:16', w: 540, h: 960 },
  wide:  { g: '社交分享', n: '宽屏 16:9', w: 960, h: 540 },
};
const MARGINS = { s: .075, m: .105, l: .14 };   // × 短边

/* ---------- 纸张：底色 × 材质 × 线格 ---------- */
const PRESETS = [
  // 纯色
  { id: 'sage',     g: '纯色', n: '青瓷',   c: '#e0e9de', mat: 'cotton',  rule: 'none' },
  { id: 'plain',    g: '纯色', n: '素白',   c: '#fbfaf6', mat: 'smooth',  rule: 'none' },
  { id: 'kblue',    g: '纯色', n: '素蓝',   c: '#e6ebf0', mat: 'smooth',  rule: 'none' },
  { id: 'kgray',    g: '纯色', n: '暖灰',   c: '#eeebe5', mat: 'smooth',  rule: 'none' },
  { id: 'kraft',    g: '纯色', n: '牛皮纸',  c: '#d6bd96', mat: 'kraft',   rule: 'none' },
  { id: 'kivory',   g: '纯色', n: '米白',   c: '#f6f2ea', mat: 'smooth',  rule: 'none' },
  { id: 'xgreen',   g: '纯色', n: '圣诞绿',  c: '#1f4a3a', mat: 'cotton',  rule: 'none' },
  { id: 'goldred',  g: '纯色', n: '洒金红',  c: '#a8322a', mat: 'gold',    rule: 'none' },
  // 带纹理
  { id: 'airmail',  g: '纹理', n: '航空信纸', c: '#f3f0e7', mat: 'laid',    rule: 'none', orn: 'airmail' },
  { id: 'night',    g: '纹理', n: '夜色',   c: '#1c1e22', mat: 'smooth',  rule: 'lines' },
  { id: 'linen',    g: '纹理', n: '亚麻',   c: '#ece6d8', mat: 'linen',   rule: 'none' },
  { id: 'laid',     g: '纹理', n: '直纹信纸', c: '#f5f0e4', mat: 'laid',    rule: 'none' },
  { id: 'notebook', g: '纹理', n: '笔记本',  c: '#fbfaf6', mat: 'smooth',  rule: 'lines', orn: 'notebook' },
  { id: 'red',      g: '纹理', n: '红线信笺', c: '#f8f3e8', mat: 'xuan',    rule: 'red' },
  { id: 'deckle',   g: '纹理', n: '毛边手工纸', c: '#f2ecdf', mat: 'deckle', rule: 'none' },
  { id: 'parch',    g: '纹理', n: '羊皮纸',  c: '#ead9b5', mat: 'parchment', rule: 'none' },
  { id: 'sticky',   g: '纹理', n: '贴纸',   c: '#f7e77d', mat: 'smooth',  rule: 'none', orn: 'sticky' },
  { id: 'stele',    g: '纹理', n: '石碑',   c: '#d4bd93', mat: 'stele',   rule: 'none', orn: 'stele', ink: '#4a2e18' },
  { id: 'poster',   g: '纹理', n: '折纸',   c: '#f1ede3', mat: 'poster',  rule: 'none' },
  { id: 'pocket',   g: '纹理', n: '口袋本',  c: '#f2e8d4', mat: 'cotton',  rule: 'none', orn: 'pocket' },
  // 节日与派对：纸自带图案，选的时候把装饰清掉，免得两层撞在一起
  { id: 'goldnote', g: '节日', n: '洒金信笺', c: '#f5ead3', mat: 'gold',     rule: 'none', orn: 'goldframe', decor: 'none' },
  { id: 'cny',      g: '节日', n: '新春信笺', c: '#b3271f', mat: 'gold',     rule: 'none', orn: 'cny', decor: 'none' },
  { id: 'xmas',     g: '节日', n: '圣诞夜',  c: '#1f4a3a', mat: 'snow',     rule: 'none', orn: 'xmas', decor: 'none' },
  { id: 'moonfest', g: '节日', n: '中秋月明', c: '#1f2a44', mat: 'stars',    rule: 'none', orn: 'moonfest', decor: 'none' },
  { id: 'birthday', g: '节日', n: '生日派对', c: '#fdf1ec', mat: 'confetti', rule: 'none', orn: 'birthday', decor: 'none' },
  { id: 'love',     g: '节日', n: '情人节',  c: '#f8e4e6', mat: 'cotton',   rule: 'none', orn: 'love', decor: 'none' },
  { id: 'newyear',  g: '节日', n: '新年烟花', c: '#151a2e', mat: 'stars',    rule: 'none', orn: 'fireworks', decor: 'none' },
  { id: 'starry',   g: '节日', n: '蓝色星空', c: '#132450', mat: 'stars',    rule: 'none', orn: 'starry', decor: 'none' },
];
const PAPER_COLORS = ['#fbfaf6', '#f6f2ea', '#eeebe5', '#f6f0e1', '#ead9b5', '#d6bd96', '#e0e9de', '#e7ece3', '#e6ebf0', '#e4e2f0', '#f4e3dc', '#e8d7d1', '#d6dee4', '#e3dccf', '#d9dfd3', '#a8322a', '#2b3a4a', '#1c1e22'];
const RULES = [['none', '无'], ['lines', '横线'], ['red', '红线'], ['grid', '方格'], ['dots', '点阵'], ['gaozhi', '稿纸']];
const INKS = [
  // 深色七种（浅色纸用）
  { n: '海军蓝', c: '#2b4c8c' }, { n: '墨黑', c: '#1d1b18' }, { n: '褐', c: '#4b3324' }, { n: '绛红', c: '#7b2430' },
  { n: '松绿', c: '#23453a' }, { n: '黛紫', c: '#3d2f55' }, { n: '石板灰', c: '#3c4654' },
  // 浅色七种（深色纸用）
  { n: '月白', c: '#f1ece0' }, { n: '象牙', c: '#f3e4c4' }, { n: '浅金', c: '#e6cb84' }, { n: '樱粉', c: '#f2c3cc' },
  { n: '天青', c: '#bcdbe6' }, { n: '薄荷', c: '#c6e3cc' }, { n: '薰衣草', c: '#d8cdef' },
];
function lum(hex) { const n = parseInt(hex.slice(1), 16); const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(n >> 16 & 255) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); }
const isDark = hex => lum(hex) < .18;
function paperOf(s) {
  const dark = isDark(s.paperColor);
  const ink = s.ink;
  const rule = s.rule === 'gaozhi' ? 'rgba(196,72,50,.45)' : s.rule === 'red' ? 'rgba(196,66,44,.4)' : s.rule === 'grid' ? hexA(ink, .13) : s.rule === 'dots' ? hexA(ink, .28) : hexA(ink, dark ? .16 : .2);
  return { bg: s.paperColor, mat: s.material, pat: s.rule === 'red' ? 'lines' : s.rule, rule, dark, orn: s.orn || '' };
}

/* ---------- 字体（与 Poster 一致，外加 3 款英文） ---------- */
const CJK_SERIF = '"LT NotoSerifSC"', CJK_SANS = '"LT NotoSansSC"';
const FONTS = [
  { id: 'serif',   g: '中文', n: '思源宋体',  fam: ['LT NotoSerifSC'], stack: `${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'sans',    g: '中文', n: '思源黑体',  fam: ['LT NotoSansSC'], stack: `${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'wenkai',  g: '中文', n: '霞鹜文楷',  fam: ['LT LXGWWenKai'], stack: `"LT LXGWWenKai",${CJK_SERIF},serif`, ls: '.03em' },
  { id: 'goround', g: '中文', n: '昭源甜圆',  fam: ['LT ChironGoRound'], stack: `"LT ChironGoRound",${CJK_SANS},sans-serif`, ls: '.04em' },
  { id: 'kuaile',  g: '中文', n: '站酷快乐',  fam: ['LT ZCOOLKuaiLe'], stack: `"LT ZCOOLKuaiLe",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'marker',  g: '中文', n: '霞鹜漫黑',  fam: ['LT LXGWMarker'], stack: `"LT LXGWMarker",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'smiley',  g: '中文', n: '得意黑',   fam: ['LT SmileySans'], stack: `"LT SmileySans",${CJK_SANS},sans-serif`, ls: '.03em', scale: 1.06 },
  { id: 'chill',   g: '中文', n: '寒蝉全圆体', fam: ['LT ChillRound'], stack: `"LT ChillRound",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'maoken',  g: '中文', n: '猫啃糖圆',  fam: ['LT MaoKen'], stack: `"LT MaoKen",${CJK_SANS},sans-serif`, ls: '.03em' },
  { id: 'youshe',  g: '中文', n: '优设标题黑', fam: ['LT YouShe'], stack: `"LT YouShe",${CJK_SANS},sans-serif`, ls: '.05em', scale: 1.04 },
  { id: 'yozai',   g: '中文', n: '悠哉钢笔',  fam: ['LT Yozai'], stack: `"LT Yozai",${CJK_SERIF},serif`, ls: '.02em' },
  { id: 'xiaolai', g: '中文', n: '小赖手写',  fam: ['LT Xiaolai'], stack: `"LT Xiaolai",${CJK_SANS},sans-serif`, ls: '.02em' },
  { id: 'xuandong',g: '中文', n: '玄冬楷书',  fam: ['LT Xuandong'], stack: `"LT Xuandong",${CJK_SERIF},serif`, ls: '.03em' },
  { id: 'lora',    g: '英文', n: 'Lora 衬线', fam: ['LT Lora', 'LT NotoSerifSC'], stack: `"LT Lora",${CJK_SERIF},serif`, ls: '0', sample: 'Dear friend' },
  { id: 'crimson', g: '英文', n: 'Crimson 书卷', fam: ['LT Crimson', 'LT NotoSerifSC'], stack: `"LT Crimson",${CJK_SERIF},serif`, ls: '0', scale: 1.08, sample: 'Dear friend' },
  { id: 'typewriter', g: '英文', n: 'Anonymous 等宽', fam: ['LT Anonymous', 'LT NotoSerifSC'], stack: `"LT Anonymous",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
  { id: 'garamond', g: '英文', n: 'EB Garamond 古典', fam: ['LT EBGaramond', 'LT NotoSerifSC'], stack: `"LT EBGaramond",${CJK_SERIF},serif`, ls: '0', scale: 1.08, sample: 'Dear friend' },
  { id: 'playfair', g: '英文', n: 'Playfair 优雅', fam: ['LT Playfair', 'LT NotoSerifSC'], stack: `"LT Playfair",${CJK_SERIF},serif`, ls: '0', sample: 'Dear friend' },
  { id: 'courier',  g: '英文', n: 'Courier Prime 打字机', fam: ['LT CourierPrime', 'LT NotoSerifSC'], stack: `"LT CourierPrime",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
  { id: 'cormorant', g: '英文', n: 'Cormorant 雅致', fam: ['LT Cormorant', 'LT NotoSerifSC'], stack: `"LT Cormorant",${CJK_SERIF},serif`, ls: '0', scale: 1.14, sample: 'Dear friend' },
  { id: 'baskerville', g: '英文', n: 'Baskerville 书信', fam: ['LT Baskerville', 'LT NotoSerifSC'], stack: `"LT Baskerville",${CJK_SERIF},serif`, ls: '0', scale: .94, sample: 'Dear friend' },
  { id: 'dancing',  g: '英文', n: 'Dancing 花体', fam: ['LT Dancing', 'LT NotoSerifSC'], stack: `"LT Dancing",${CJK_SERIF},cursive`, ls: '0', scale: 1.18, sample: 'Dear friend' },
  { id: 'elite',    g: '英文', n: 'Special Elite 打字机', fam: ['LT SpecialElite', 'LT NotoSerifSC'], stack: `"LT SpecialElite",${CJK_SERIF},monospace`, ls: '0', sample: 'Dear friend' },
  { id: 'caveat',  g: '英文', n: 'Caveat 手写', fam: ['LT Caveat', 'LT Xiaolai'], stack: `"LT Caveat","LT Xiaolai",sans-serif`, ls: '0', scale: 1.12, sample: 'Dear friend' },
];
const fontById = id => FONTS.find(f => f.id === id) || FONTS[0];
/* 本机字体（V6.8）：用户自己电脑上的字体，存在浏览器 IndexedDB（localfonts.js），不上传；字体 id 是 local-编号 */
const escHTML = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
function renderFontGrid() {
  let g = '';
  $('#fonts').innerHTML = FONTS.map(f => {
    const head = f.g !== g ? `<div class="grp">${(g = f.g)}</div>` : '';
    return `${head}<button data-v="${f.id}"><span style="font-family:${f.stack.replace(/"/g, '&quot;')}">${f.sample || '见字如面'}</span><em>${escHTML(f.n)}</em></button>`;
  }).join('') + (FONTS.some(f => f.local) ? '' : `<div class="grp">本机字体</div>`) + `<button class="lfadd" type="button" title="导入自己电脑上的字体文件，只存在这个浏览器里"><span>＋</span><em>本机字体…</em></button>`;
}
function tsFontRow() {
  return `<span class="tsl">字体</span><button data-ts-font="" title="跟随正文字体">跟随正文</button>${FONTS.map(f => `<button data-ts-font="${f.id}" style="font-family:${f.stack.replace(/"/g, '&quot;')}" title="${escHTML(f.n)}">${escHTML(f.n)}</button>`).join('')}<button type="button" class="lfadd2" title="导入自己电脑上的字体文件，只存在这个浏览器里">＋ 本机字体…</button>`;
}
function syncLocalFonts(list) {
  for (let i = FONTS.length - 1; i >= 0; i--) if (FONTS[i].local) FONTS.splice(i, 1);
  list.forEach(e => FONTS.push({ id: 'local-' + e.id, g: '本机字体', n: e.name, fam: [e.family], stack: `"${e.family}",${CJK_SANS},sans-serif`, ls: '.02em', local: true }));
  renderFontGrid();
  const row = document.querySelector('#tsPop .tsfonts'); if (row) row.innerHTML = tsFontRow();
  if (typeof syncPanel === 'function' && cur) { syncPanel(); applySettings('font'); }
}

const DEFAULTS = { paper: 'plain', paperColor: '#fbfaf6', material: 'smooth', rule: 'none', format: 'a4', font: 'xiaolai', size: 16, lh: 1.5, margin: 'm', align: 'left', para: 'gap', ink: '#2b4c8c', pno: true, decor: 'mountain', orn: '', v: 2 };
/** 旧版设置升级：V1 的纸张 id / 墨色 id 换成颜色 + 材质 */
const OLD_PAPER = { plain: 'plain', cream: 'cream', red: 'red', grid: 'grid', dots: 'dots', kraft: 'kraft', rose: 'rose', sage: 'sage', night: 'night' };
const OLD_INK = { black: '#1d1b18', blue: '#1e2c4c', brown: '#4b3324', red: '#7b2430', green: '#23453a', white: '#f1ece0' };
// V5.9.7 删掉的 6 款手写字：旧信改用风格最接近的保留字体
const FONT_GONE = { longcang: 'xuandong', mashan: 'xuandong', zhimang: 'xuandong', qiantu: 'xuandong', youran: 'xuandong', zizhi: 'yozai' };
function normalizeS(s) {
  s = Object.assign({}, s);
  if (FONT_GONE[s.font]) s.font = FONT_GONE[s.font];
  if (!s.v) {
    const pr = PRESETS.find(p => p.id === OLD_PAPER[s.paper]) || PRESETS[0];
    s.paper = pr.id; s.paperColor = pr.c; s.material = pr.mat; s.rule = pr.rule;
    s.ink = OLD_INK[s.ink] || (isDark(pr.c) ? '#f1ece0' : '#2b4c8c');
    s.v = 2;
  }
  if (s.material === 'folded') s.material = 'smooth';
  if (['folded', 'grid', 'dots', 'aged', 'gaozhi'].includes(s.paper)) s.paper = '';
  if (s.decor === 'cloud' || s.decor === 'opera') s.decor = 'none';
  if (s.paper === 'stone') s.paper = '';   // V5.0：大理石纸换成石碑，已写的信保留原来的样子   // V3.9：去掉祥云和悉尼歌剧院
  // V3.6：纸张缩成 24 款，下面这些不再单列，信的样子保持不变
  if (s.paper && !PRESETS.some(p => p.id === s.paper)) s.paper = ({ goldred: 'goldred' })[s.paper] || '';   // V3.2：这几款和线格 / 材质重复，去掉
  if (s.font === 'xiaowei') s.font = 'goround';   // V2.6：站酷小薇、庆科黄油换成昭源甜圆、霞鹜漫黑
  if (s.font === 'qingke') s.font = 'marker';
  if (s.paper === 'water' || s.paper === 'sky') s.paper = '';
  return Object.assign({}, DEFAULTS, s);
}

const OLD_SAMPLE = `# 见字如面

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
const SAMPLE = `# 见字如面

亲爱的朋友：
好久不见。这是一个**安静写信**的地方——选一张纸，挑一支笔，慢慢写。
在这里写下的字，就是最后寄出去的样子。想加粗就在字的两边各打两个星号，想划重点就用两个等号把字包起来，打完那一刻它就变了样子；也可以用上方的工具条。

> 写信的人，总是把最好的时光留在纸上。

想说的事情也可以列出来：

- 最近读的书
- 窗外的天气
- 下次见面想去的地方

右边的「纸与笔」可以换纸张、材质、颜色、字体和装饰；写完从「导出」存成 PNG、PDF 或 Markdown。需要 Markdown 原文时，点右上角的「Markdown」。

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
const ui = Object.assign({ panel: innerWidth > 860, drawer: innerWidth > 1100, tw: true, head: 'stone', sound: 'vintage', vol: .7, v2: false }, store.get(KEY_UI, {}));
if (ui.head === 'p911' || ui.head === 's2000') ui.head = 'ae86';   // V6.8：911、S2000 字头已删除

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function newDoc(md = '', settings) {
  return { id: uid(), title: '', md, s: normalizeS(Object.assign({}, DEFAULTS, settings || {})), created: Date.now(), updated: Date.now() };
}
function saveDocs() {
  const ok = store.set(KEY_DOCS, docs);
  store.set(KEY_CUR, cur && cur.id);
  $('#saveState').textContent = ok ? '已自动保存' : '保存失败（浏览器存储已满？）';
}
let saveT = 0;
let fileDirty = false;
function touch() {
  cur.updated = Date.now(); fileDirty = true;
  $('#saveState').textContent = '保存中…';
  clearTimeout(saveT); saveT = setTimeout(() => { saveDocs(); renderDocs(); fsAuto(); }, 400);
}

/* ---------- 工具 ---------- */
function toast(msg, ms = 2600) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), ms);
}
function busy(on, text) { $('#busy').classList.toggle('show', !!on); if (text) $('#busyText').textContent = text; }
const PH_LINE = /!\[([^\]\n]*)\]\(img:[^)\n]*\)/g;
function plainTitle(md) {
  for (const line of md.replace(PH_LINE, '').split('\n')) {
    const t = line.replace(/^\s*(#{1,6}|>|->|[-*+]|\d+\.)\s*/, '').replace(/\s*<-\s*$/, '').replace(/[*_~=`]/g, '').trim();
    if (t && !/^-{3,}$/.test(t)) return t.slice(0, 30);
  }
  return '';
}
function docTitle(d) { return d.title || plainTitle(d.md) || t('未命名信件'); }
function countWords(md) {
  const t = md.replace(PH_LINE, '$1').replace(/```[\s\S]*?```/g, m => m.replace(/`/g, ''))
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

/* ---------- 计算版式 ---------- */
function layout(s) {
  const F = FORMATS[s.format] || FORMATS.a4, f = fontById(s.font), P = paperOf(s);
  const S = Math.min(F.w, F.h);
  const m = Math.round(S * (MARGINS[s.margin] || MARGINS.m));
  const fs = Math.round(s.size * (f.scale || 1) * 10) / 10;
  const lh = Math.round(fs * s.lh * 100) / 100;
  const pnoSpace = s.pno ? Math.round(m * .5) : 0;
  const decor = window.LetterDecor ? LetterDecor.decorFor(s.decor || 'none', F.w, F.h, m, P.dark, P.bg) : { layers: [] };
  const orn = P.orn && window.LetterDecor ? LetterDecor.ornament(P.orn, F.w, F.h, m, P.dark) : { layers: [] };
  const rb = Math.round(Math.max(decor.reserveBottom || 0, orn.padB || 0));
  const pT = m + (orn.padT || 0), pL = m + (orn.padL || 0);
  let pR = m + (orn.padR || 0);
  let ls = f.ls, gz = 0;
  if (s.rule === 'gaozhi') {
    // 稿纸：每个字占一个正方形格子
    ls = Math.round((lh - fs) * 100) / 100 + 'px';
    const cw0 = F.w - pL - pR, cells = Math.max(1, Math.floor(cw0 / lh));
    pR += cw0 - cells * lh; gz = (lh - fs) / 2;
  }
  const lines = Math.max(1, Math.floor((F.h - pT - m - (rb ? rb + pnoSpace : pnoSpace)) / lh));
  const H = lines * lh;
  const ink = /^#[0-9a-f]{6}$/i.test(s.ink) ? s.ink : '#2b4c8c';
  return { F, f, P, m, fs, lh, H, ink, cw: F.w - pL - pR, decor, orn, rb, pT, pR, pL, ls, gz };
}
function hexA(hex, a) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.replace(/./g, '$&$&') : h, 16);
  return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
}
/** 纸的样式（内联，导出时随元素一起带走） */
function paperStyle(s, L, fixedHeight) {
  const { F, P, m, fs, lh, ink, f } = L;
  const dark = P.dark;
  const M = LetterTextures.MATERIALS[P.mat] || LetterTextures.MATERIALS.smooth;
  const layers = [`url("${LetterTextures.textureURL(P.mat)}")`], sizes = [`${M.size}px ${M.size}px`], pos = ['0 0'], origin = ['padding-box'], clip = ['padding-box'];
  // 横线位置：文字基线下方一点
  const y = Math.round((lh / 2 + fs * .66) * 10) / 10;
  if (P.pat === 'lines') {
    layers.push(`linear-gradient(to bottom,transparent ${y - 1}px,${P.rule} ${y - 1}px,${P.rule} ${y}px,transparent ${y}px)`);
    sizes.push(`100% ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  } else if (P.pat === 'grid') {
    layers.push(`linear-gradient(to bottom,${P.rule} 1px,transparent 1px)`, `linear-gradient(to right,${P.rule} 1px,transparent 1px)`);
    sizes.push(`${lh}px ${lh}px`, `${lh}px ${lh}px`); pos.push('0 0', '0 0'); origin.push('content-box', 'content-box'); clip.push('content-box', 'content-box');
  } else if (P.pat === 'gaozhi') {
    const ox = -L.gz;
    layers.push(`linear-gradient(to bottom,${P.rule} 1px,transparent 1px)`, `linear-gradient(to right,${P.rule} 1px,transparent 1px)`);
    sizes.push(`${lh}px ${lh}px`, `${lh}px ${lh}px`); pos.push(`${ox}px 0`, `${ox}px 0`); origin.push('content-box', 'content-box'); clip.push('content-box', 'content-box');
  } else if (P.pat === 'dots') {
    layers.push(`radial-gradient(circle at 1px 1px,${P.rule} 1px,transparent 1.4px)`);
    sizes.push(`${lh}px ${lh}px`); pos.push('0 0'); origin.push('content-box'); clip.push('content-box');
  }
  const rep = layers.map(() => 'repeat');
  // 照片纸（V5.9）：照片铺满每一页，上面盖一层半透明纸色来调浓淡
  const pu = s.photo && window.LetterPaperPhoto && LetterPaperPhoto.url(s.photo.id);
  if (pu) {
    const op = Math.max(.05, Math.min(1, +s.photo.op || .6));
    layers.push(`linear-gradient(${hexA(P.bg, r2(1 - op))},${hexA(P.bg, r2(1 - op))})`, `url("${pu}")`);
    sizes.push(`${F.w}px ${F.h}px`, `${F.w}px ${F.h}px`); pos.push('0 0', '0 0'); origin.push('border-box', 'border-box'); clip.push('border-box', 'border-box'); rep.push('repeat-y', 'repeat-y');
  }
  // 折痕：信纸折成三折再打开
  if (M.folds) {
    const fk = typeof M.folds === 'number' ? M.folds : 1;
    const fh = F.h, sh = dark ? `rgba(0,0,0,${.35 * fk})` : `rgba(80,60,30,${.1 * fk})`, hi = dark ? `rgba(255,255,255,${.06 * fk})` : `rgba(255,255,255,${.75 * fk})`;
    for (const fy of [fh / 3, fh * 2 / 3]) {
      layers.unshift(`linear-gradient(to bottom,transparent ${r2(fy - 14)}px,${sh} ${r2(fy - .5)}px,${hi} ${r2(fy + .5)}px,${dark ? 'rgba(0,0,0,.12)' : 'rgba(80,60,30,.04)'} ${r2(fy + 6)}px,transparent ${r2(fy + 16)}px)`);
      sizes.unshift(`100% ${fh}px`); pos.unshift('0 0'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
    }
    if (M.foldX) {   // 再对折一次：页面正中一道竖折痕
      const fx = F.w / 2;
      layers.unshift(`linear-gradient(to right,transparent ${r2(fx - 14)}px,${sh} ${r2(fx - .5)}px,${hi} ${r2(fx + .5)}px,${dark ? 'rgba(0,0,0,.12)' : 'rgba(80,60,30,.04)'} ${r2(fx + 6)}px,transparent ${r2(fx + 16)}px)`);
      sizes.unshift(`${F.w}px 100%`); pos.unshift('0 0'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
    }
    layers.unshift(`linear-gradient(to bottom,transparent 0,transparent ${r2(fh / 3)}px,${dark ? 'rgba(255,255,255,.02)' : 'rgba(255,255,255,.18)'} ${r2(fh / 3)}px,${dark ? 'rgba(255,255,255,.02)' : 'rgba(255,255,255,.18)'} ${r2(fh * 2 / 3)}px,transparent ${r2(fh * 2 / 3)}px)`);
    sizes.unshift(`100% ${fh}px`); pos.unshift('0 0'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
  // 水印纸：页面正中一个淡淡的水印徽记（羽毛笔 + 月桂环），像对着光才看得见
  if (M.watermark) {
    const wd = Math.round(F.w * .42), hi = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.75)', lo = dark ? 'rgba(0,0,0,.25)' : 'rgba(90,70,40,.06)';
    const leafs = Array.from({ length: 9 }, (_, i) => { const a = (200 + i * 15) * Math.PI / 180, x = 100 + Math.cos(a) * 74, y = 100 - Math.sin(a) * 74; return `<ellipse cx='${r2(x)}' cy='${r2(y)}' rx='7' ry='3' transform='rotate(${r2(-(200 + i * 15) + 90 + 35)} ${r2(x)} ${r2(y)})'/><ellipse cx='${r2(200 - x)}' cy='${r2(y)}' rx='7' ry='3' transform='rotate(${r2((200 + i * 15) - 90 - 35)} ${r2(200 - x)} ${r2(y)})'/>`; }).join('');
    const mark = (col, dx, dy) => `<g transform='translate(${dx} ${dy})' fill='none' stroke='${col}' stroke-width='2.2'><circle cx='100' cy='100' r='88'/><circle cx='100' cy='100' r='81' stroke-width='1'/><g fill='${col}' stroke='none'>${leafs}</g><path d='M128 52C104 66 86 96 76 136L82 138C92 104 108 76 128 52Z' fill='${col}' stroke='none'/><path d='M76 136L72 150' stroke-width='2.6' stroke-linecap='round'/><path d='M84 116C96 106 106 92 114 76M90 104L102 98M96 92L108 86' stroke-width='1.2'/><path d='M60 158H140' stroke-width='1.4'/></g>`;
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${wd}' height='${wd}' viewBox='0 0 200 200'>${mark(lo, .8, .8)}${mark(hi, 0, 0)}</svg>`;
    layers.unshift(`url("data:image/svg+xml,${encodeURIComponent(svg)}")`); sizes.unshift(`${wd}px ${wd}px`); pos.unshift('center 46%'); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
    // 纸张自带的版式（航空信纸边框、明信片、笔记本孔）
  const ol = (L.orn && L.orn.layers) || [];
  for (let i = ol.length - 1; i >= 0; i--) {
    const d = ol[i];
    layers.unshift(d.img); sizes.unshift(`${typeof d.w === 'number' ? d.w + 'px' : d.w} ${typeof d.h === 'number' ? d.h + 'px' : d.h}`);
    pos.unshift(d.pos); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift(d.rep || 'no-repeat');
  }
  // 装饰放在最上层
  const dl = (L.decor && L.decor.layers) || [];
  for (let i = dl.length - 1; i >= 0; i--) {
    const d = dl[i];
    layers.unshift(d.img); sizes.unshift(`${typeof d.w === 'number' ? d.w + 'px' : d.w} ${typeof d.h === 'number' ? d.h + 'px' : d.h}`);
    pos.unshift(d.pos); origin.unshift('border-box'); clip.unshift('border-box'); rep.unshift('no-repeat');
  }
  const vk = M.vign || 1;
  const vign = dark ? `rgba(0,0,0,${.35 * vk})` : `rgba(110,80,35,${.1 * vk})`;
  layers.push(`radial-gradient(ellipse at 50% 45%,transparent 60%,${vign} 100%)`); sizes.push('100% 100%'); pos.push('0 0'); origin.push('border-box'); clip.push('border-box'); rep.push('no-repeat');
  return [
    `width:${F.w}px`, fixedHeight ? `height:${F.h}px` : `min-height:${F.h}px`,
    `padding:${L.pT}px ${L.pR}px ${fixedHeight || !L.rb ? m : m + L.rb}px ${L.pL}px`,
    `background-color:${P.bg}`,
    `background-image:${layers.join(',')}`,
    `background-size:${sizes.join(',')}`,
    `background-position:${pos.join(',')}`,
    `background-origin:${origin.join(',')}`,
    `background-clip:${clip.join(',')}`,
    `background-repeat:${rep.join(',')}`,
    `--ink-c:${ink}`, `--muted-c:${hexA(ink.length === 7 ? ink : '#1d1b18', .62)}`, `--rule-c:${P.rule}`,
    `--hl:${dark ? 'rgba(230,190,80,.28)' : 'rgba(240,200,60,.38)'}`,
    `--ff:${f.stack}`, `--fs:${fs}px`, `--lh:${lh}px`, `--ls:${L.ls}`,
  ].concat(sunVars(s, F)).concat(window.LetterAged && LetterAged.on(s.aged) ? (A => [`--aged:url("${LetterAged.maskURL(A.m, A.w, A.d)}")`])(LetterAged.norm(s.aged)) : []).concat(M.mask ? deckleMask(L, M.mask === 'torn') : []).join(';');
}

/* 阳光（V6.6）：在纸上洒一道光。s.sun = { on, dir 0–360（光从哪个方向来，0 = 上方，顺时针）, temp 0–1（暖 → 冷）, w 10–180（开口角度） }
   光源在纸外，朝纸中心打一个锥形光：::after 是光（screen 叠加，越远越淡），::before 是光外面的一点阴影（multiply），
   这样浅色纸上也看得出光的形状。导出走同一份 CSS。 */
function hsl2rgb(h, s, l) {
  const f = n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); };
  return [f(0), f(8), f(4)];
}
function sunVars(s, F) {
  const S = s.sun; if (!S || !S.on) return [];
  const dir = ((+S.dir || 0) % 360 + 360) % 360, w = Math.max(10, Math.min(180, +S.w || 60)), t = Math.max(0, Math.min(1, +S.temp || 0));
  const lerp = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const warm = [255, 196, 118], mid = [255, 246, 228], cold = [168, 204, 255];
  let c = t < .5 ? lerp(warm, mid, t * 2) : lerp(mid, cold, (t - .5) * 2);
  // V6.7 强度（0.1–1.5，默认 1）；霓虹（0 = 关，1–360 = 色相：用饱和的霓虹色代替冷暖）
  const k = Math.max(.1, Math.min(1.5, S.k == null ? 1 : +S.k)), neon = +S.neon || 0;
  const darkP = !!(typeof paperOf === 'function' && paperOf(s).dark);
  // 霓虹在浅色纸上用「染色」（multiply，颜色调浅一点），深色纸上用「提亮」（screen）
  if (neon > 0) c = hsl2rgb(neon % 360, 1, darkP ? .58 : .7);
  const A = v => Math.min(.95, v * k * (neon > 0 ? (darkP ? 1.15 : .5) : 1)).toFixed(3);

  const rad = dir * Math.PI / 180, R = Math.hypot(F.w, F.h) * .62;
  const x = F.w / 2 + Math.sin(rad) * R, y = F.h / 2 - Math.cos(rad) * R;
  const from = (dir + 180 - w / 2).toFixed(1), e = Math.min(w * .28, 14);
  const at = `at ${x.toFixed(0)}px ${y.toFixed(0)}px`, far = (R + Math.hypot(F.w, F.h) * .62).toFixed(0);
  const col = a => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const light = `conic-gradient(from ${from}deg ${at},${col(0)} 0deg,${col(A(.62))} ${e}deg,${col(A(.7))} ${w / 2}deg,${col(A(.62))} ${w - e}deg,${col(0)} ${w}deg,${col(0)} 360deg)`;
  const rays = `repeating-conic-gradient(from ${from}deg ${at},rgba(255,255,255,0) 0deg,rgba(255,255,255,${A(.1)}) ${Math.max(.6, w / 60).toFixed(2)}deg,rgba(255,255,255,0) ${Math.max(1.4, w / 26).toFixed(2)}deg)`;
  const sh = (.13 * Math.min(k, 1.3) * (neon > 0 ? 1.5 : 1)).toFixed(3);
  const shade = `conic-gradient(from ${from}deg ${at},rgba(40,28,10,0) 0deg,rgba(40,28,10,0) ${w}deg,rgba(40,28,10,${sh}) ${Math.min(360, w + e * 1.6)}deg,rgba(40,28,10,${sh}) ${Math.max(w + e * 1.6, 360 - e * 1.6)}deg,rgba(40,28,10,0) 360deg)`;
  const fade = `radial-gradient(circle ${far}px ${at},#000 0,rgba(0,0,0,.85) 45%,rgba(0,0,0,.25) 85%,transparent 100%)`;
  return [`--sun-l:${neon > 0 && !darkP ? '' : rays + ','}${light}`, `--sun-s:${shade}`, `--sun-m:${fade}`, `--sun-b:${neon > 0 && !darkP ? 'multiply' : 'screen'}`];
}
function pageClasses(s) {
  return 'lt-page' + (s.sun && s.sun.on ? ' lt-sun' : '') + (window.LetterAged && LetterAged.on(s.aged) ? ' lt-aged' : '') + (s.align === 'justify' && s.rule !== 'gaozhi' ? ' lt-justify' : '') + (s.para === 'indent' ? ' lt-indent' : '') + (((LetterTextures.MATERIALS[s.material] || {}).mask) ? ' lt-deckle' + (LetterTextures.MATERIALS[s.material].mask === 'torn' ? ' lt-torn' : '') : '');
}
const r2 = v => Math.round(v * 10) / 10;
/** 毛边手工纸：四边不规则的撕边（用遮罩把纸边咬掉一点） */
const deckleCache = {};
function deckleMask(L, torn) {
  // torn：牛皮纸、羊皮纸的手撕边，咬得更深、起伏更大
  const e = torn ? Math.max(12, Math.round(L.m * .24)) : Math.max(6, Math.round(L.m * .12)), k = e + (torn ? 't' : '');
  if (!deckleCache[k]) {
    let seed = torn ? 71 : 13; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const edge = (len, n) => {
      const pts = [];
      if (torn) {
        // 手撕：大的起伏（几个周期的正弦，保证首尾接得上）+ 疏密不一的锯齿 + 偶尔一个深缺口或小突起
        const ph = [R() * 6.3, R() * 6.3, R() * 6.3], am = [.22, .14, .08];
        const low = x => .5 + am.reduce((s, a, i) => s + a * Math.sin(Math.PI * 2 * (i + 1) * x / len + ph[i]), 0);
        let x = 0;
        while (x < len) {
          let d = low(x) + (R() - .5) * .28;
          const r = R(); if (r < .08) d += .3 + R() * .2; else if (r < .14) d -= .25;
          pts.push([x, e * Math.min(.96, Math.max(.04, d))]);
          x += 1.5 + Math.pow(R(), 2.2) * 15;         // 大多是细碎的小齿，偶尔一段长的平缓撕口
        }
        // 最后一段（在页面上正好落在四个角）撕得更深，角上就不会留下一块方方的纸
        for (const p of pts) { const k = (p[0] - (len - e * 1.4)) / (e * 1.4); if (k > 0) p[1] = Math.max(p[1], e * (.5 + .46 * Math.min(1, k))); }
        pts.push([len, e * .96]);
        return pts;
      }
      for (let i = 0; i <= n; i++) pts.push([len * i / n, e * (.15 + R() * .7)]);
      pts[n][1] = pts[0][1]; return pts;
    };
    const T = torn ? 620 : 180, pv = edge(T, 36), pv2 = torn ? edge(T, 36) : pv, ph = edge(T, 36), ph2 = torn ? edge(T, 36) : ph;
    const svg = (w, h, d) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><path d='${d}' fill='#000'/></svg>`)}")`;
    const left = svg(e, T, 'M' + pv.map(([y, x]) => `${r2(x)} ${r2(y)}`).join('L') + `L${e} ${T}L${e} 0Z`);
    const right = svg(e, T, 'M' + pv2.map(([y, x]) => `${r2(e - x)} ${r2(y)}`).join('L') + `L0 ${T}L0 0Z`);
    const top = svg(T, e, 'M' + ph.map(([x, y]) => `${r2(x)} ${r2(y)}`).join('L') + `L${T} ${e}L0 ${e}Z`);
    const bottom = svg(T, e, 'M' + ph2.map(([x, y]) => `${r2(x)} ${r2(e - y)}`).join('L') + `L${T} 0L0 0Z`);
    // 四个角：补一块圆角，不留缺口
    const cr = r2(e * (torn ? .3 : .62)), corner = at => `radial-gradient(circle at ${at},#000 ${cr}px,transparent ${r2(cr + .6)}px)`;
    const imgs = [left, right, top, bottom, 'linear-gradient(#000,#000)', corner('100% 100%'), corner('0 100%'), corner('100% 0'), corner('0 0')].join(',');
    const sizes = [`${e}px ${T}px`, `${e}px ${T}px`, `${T}px ${e}px`, `${T}px ${e}px`, `calc(100% - ${2 * e - 3}px) calc(100% - ${2 * e - 3}px)`, `${e}px ${e}px`, `${e}px ${e}px`, `${e}px ${e}px`, `${e}px ${e}px`].join(',');
    const posn = [`0 ${e}px`, `100% ${e}px`, `${e}px 0`, `${e}px 100%`, 'center', '0 0', '100% 0', '0 100%', '100% 100%'].join(',');
    const repn = ['repeat-y', 'repeat-y', 'repeat-x', 'repeat-x', 'no-repeat', 'no-repeat', 'no-repeat', 'no-repeat', 'no-repeat'].join(',');
    const clipY = `-webkit-mask-image:${imgs}`;
    deckleCache[k] = [clipY, `mask-image:${imgs}`, `-webkit-mask-size:${sizes}`, `mask-size:${sizes}`, `-webkit-mask-position:${posn}`, `mask-position:${posn}`, `-webkit-mask-repeat:${repn}`, `mask-repeat:${repn}`];
  }
  return deckleCache[k];
}

/* ---------- Markdown ---------- */
const mdLib = window.marked && (window.marked.parse ? window.marked : window.marked.marked);
function esc(t) { return t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
/** ==高亮==，但不动 `代码` 里的内容 */
function markHL(t) { return t.split(/(`+[^`]*`+)/).map((x, i) => i % 2 ? x : x.replace(/(?<!\\)==([^=\n]+)==/g, '<mark>$1</mark>')).join(''); }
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
    const ph = line.match(/^\s*!\[([^\]\n]*)\]\(img:([\w-]+)(?:\s+"([^"]*)")?\)\s*$/);
    if (ph) { flush(); out.push('', `<figure class="lt-photo" data-id="${esc(ph[2])}" data-o="${esc(ph[3] || '')}" data-cap="${esc(ph[1])}"></figure>`, ''); continue; }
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
  applyTs(src);
  const figs = src.querySelectorAll('figure.lt-photo');
  if (figs.length && window.LetterPhotos) { const L = layout(s); figs.forEach(f => LetterPhotos.fill(f, L)); }
  let blocks = [...src.childNodes].filter(n => n.nodeType === 1);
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
  blocks.forEach((b, i) => { b.dataset.bi = i; });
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
      tail.dataset.sc = (+(b.dataset.sc || 0)) + best;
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
      tail.dataset.li = (+(b.dataset.li || 0)) + moved;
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
      n.style.bottom = Math.round(L.rb ? L.rb + L.m * .55 + 4 : L.m * .5) + 'px';
      n.textContent = pages.length > 1 ? `— ${i + 1} / ${pages.length} —` : '— 1 —';
      p.appendChild(n);
    });
  }
  return { pages, L };
}

/* ====================================================================
   界面：写作（所见即所得）/ Markdown（源文本）
   ==================================================================== */
const wy = $('#wy');          // 所见即所得的编辑区（contenteditable）
const ed = $('#ed');          // Markdown 源文本
let scale = 1;
try { document.execCommand('defaultParagraphSeparator', false, 'p'); document.execCommand('styleWithCSS', false, false); } catch {}

function applyWritePaper() {
  const s = cur.s, L = layout(s);
  const wp = $('#writePaper');
  wp.className = pageClasses(s);
  wp.setAttribute('style', paperStyle(s, L, false));
  wy.style.minHeight = (L.F.h - 2 * L.m - L.rb) + 'px';
  phRefill(L);
  fitStage();
  scheduleMarkers();
}
function fitStage() {
  const s = cur.s, F = FORMATS[s.format] || FORMATS.a4;
  const avail = $('#desk').clientWidth - 40;
  scale = Math.min(1.15, avail / F.w);
  if (F.w * scale > 900 && F.w > 760) scale = Math.min(scale, 1);
  const wrap = $('#sheetWrap'), box = $('#sheetBox');
  if (mode === 'md') { wrap.style.transform = 'none'; wrap.style.width = ''; box.style.width = ''; box.style.height = ''; return; }
  wrap.style.transform = `scale(${scale})`;
  wrap.style.width = F.w + 'px';
  box.style.width = F.w * scale + 'px';
  box.style.height = wrap.offsetHeight * scale + 'px';
  if (window.LetterHeads) requestAnimationFrame(updateRail);
  if (typeof placeNav === 'function') requestAnimationFrame(placeNav);
}
let fontsReady = Promise.resolve();
function loadFont(id) {
  const f = fontById(id), sample = '见字如面Aa', jobs = [];
  for (const fam of f.fam) for (const w of ['400', '700']) jobs.push(document.fonts.load(`${w} 16px "${fam}"`, sample).catch(() => {}));
  jobs.push(document.fonts.load(`italic 16px "${f.fam[0]}"`, 'Aa').catch(() => {}));
  return Promise.all(jobs);
}

/* ---------- Markdown → 编辑区 ---------- */
function renderEditor() {
  const s = cur.s;
  const blocks = renderBlocks(cur.md, s);
  const frag = document.createDocumentFragment();
  blocks.forEach((b, i) => {
    b.classList.remove('lt-pe', 'lt-first'); if (!b.className) b.removeAttribute('class');
    if (b.tagName === 'FIGURE') b.contentEditable = 'false';
    frag.appendChild(b);
  });
  phSelect(null);
  HIST.restoring = true;
  wy.innerHTML = '';
  wy.appendChild(frag);
  if (!wy.firstElementChild) wy.innerHTML = '<p><br></p>';
  updBlank();
  if (HIST.id !== (cur && cur.id)) histReset(); else { HIST.brk = true; HIST.restoring = false; histRecord(); }
  setTimeout(() => { HIST.restoring = false; }, 0);
  fitStage(); scheduleMarkers();
}

/* ---------- 编辑区 → Markdown ---------- */
const ZW = /\u200b/g;
function escMd(t) { return t.replace(ZW, '').replace(/\u00a0/g, ' ').replace(/([\\*`~])/g, '\\$1').replace(/==/g, '\\=='); }
function inlineMd(node) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) { out += escMd(n.data); continue; }
    if (n.nodeType !== 1) continue;
    const t = n.tagName, inner = () => inlineMd(n);
    const wrapIn = (a, b = a) => { const x = inner(); if (!x.trim()) return x; const m = x.match(/^(\s*)([\s\S]*?)(\s*)$/); return m[1] + a + m[2] + b + m[3]; };
    if (t === 'BR') out += '\n';
    else if (t === 'B' || t === 'STRONG') out += wrapIn('**');
    else if (t === 'I' || t === 'EM') out += wrapIn('*');
    else if (t === 'S' || t === 'STRIKE' || t === 'DEL') out += wrapIn('~~');
    else if (t === 'MARK') { const c = (n.className.match(/hl-(green|blue|pink|orange)/) || [])[1]; if (c) { const x = inner(); out += x.trim() ? `<mark class="hl-${c}">${x}</mark>` : x; } else out += wrapIn('=='); }
    else if (t === 'SPAN' && n.classList.contains('ts')) { const x = inner(), at = tsAttrs(n); out += x.trim() && at ? `<span class="ts"${at}>${x}</span>` : x; }
    else if (t === 'U' || t === 'INS') { const x = inner(); out += x.trim() ? `<u>${x}</u>` : x; }
    else if (t === 'CODE') out += '`' + n.textContent.replace(ZW, '') + '`';
    else if (t === 'A') out += `[${inner()}](${n.getAttribute('href') || ''})`;
    else if (/^(P|DIV|LI|H\d)$/.test(t)) out += (out && !out.endsWith('\n') ? '\n' : '') + inner();
    else {
      const st = n.style || {};
      let x = inner();
      if (/bold|[6-9]00/.test(st.fontWeight || '')) x = x.trim() ? `**${x}**` : x;
      if (st.fontStyle === 'italic') x = x.trim() ? `*${x}*` : x;
      out += x;
    }
  }
  return out;
}
function alignOf(el) {
  if (el.classList && el.classList.contains('lt-c')) return 'c';
  if (el.classList && el.classList.contains('lt-r')) return 'r';
  const a = el.style && el.style.textAlign;
  return a === 'center' ? 'c' : a === 'right' ? 'r' : '';
}
function blockMd(el) {
  const t = el.tagName;
  if (/^H[1-6]$/.test(t)) return { type: 'o', text: '#'.repeat(Math.min(3, +t[1])) + ' ' + inlineMd(el).replace(/\n/g, ' ').trim() };
  if (t === 'HR') return { type: 'o', text: '---' };
  if (t === 'FIGURE' && el.dataset.id) return { type: 'o', text: `![${(el.dataset.cap || '').replace(/[\]\n]/g, ' ').trim()}](img:${el.dataset.id} "${el.dataset.o || ''}")` };
  if (t === 'BLOCKQUOTE') {
    const inner = [...el.children].length ? [...el.childNodes].map(c => c.nodeType === 1 ? (blockMd(c) || { text: '' }).text : escMd(c.data || '')).filter(x => x.trim()).join('\n>\n') : inlineMd(el);
    return { type: 'o', text: inner.split('\n').map(l => l.startsWith('>') ? l : '> ' + l).join('\n') };
  }
  if (t === 'UL' || t === 'OL') {
    let i = parseInt(el.getAttribute('start') || '1', 10);
    return { type: 'o', text: [...el.children].filter(li => li.tagName === 'LI').map(li => (t === 'OL' ? (i++) + '. ' : '- ') + inlineMd(li).replace(/\n/g, ' ').trim()).join('\n') };
  }
  if (t === 'PRE') return { type: 'o', text: '```\n' + el.textContent.replace(ZW, '').replace(/\n+$/, '') + '\n```' };
  const text = inlineMd(el).replace(/\n+$/, '');
  if (!text.trim()) return { type: 'e', text: '' };
  const al = alignOf(el);
  if (al) return { type: 'o', text: text.split('\n').map(l => '-> ' + l.trim() + (al === 'c' ? ' <-' : '')).join('\n') };
  return { type: 'p', text };
}
function serialize() {
  const indent = cur.s.para === 'indent';
  const items = [];
  for (const n of wy.childNodes) {
    if (n.nodeType === 3) { if (n.data.replace(ZW, '').trim()) items.push({ type: 'p', text: escMd(n.data) }); continue; }
    if (n.nodeType !== 1) continue;
    if (n.tagName === 'BR') { items.push({ type: 'e', text: '' }); continue; }
    const b = blockMd(n); if (b) items.push(b);
  }
  let out = '', prev = null, gap = false;
  for (const it of items) {
    if (it.type === 'e') { gap = true; continue; }
    if (prev) out += '\n\n';
    out += it.text; prev = it; gap = false;
  }
  return out ? out + '\n' : '';
}
let syncT = 0;
function syncFromEditor(now) {
  clearTimeout(syncT);
  const run = () => {
    const md = serialize();
    if (md !== cur.md) {
      cur.md = md; touch();
      $('#wc').textContent = countWords(md);
      $('#title').placeholder = plainTitle(md) || '未命名信件';
    }
    fitStage(); scheduleMarkers();
  };
  if (now) run(); else syncT = setTimeout(run, 160);
}

/* ---------- 分页标记：告诉你哪里会换页 ---------- */
let markT = 0;
function scheduleMarkers() { clearTimeout(markT); markT = setTimeout(drawMarkers, 450); }
function drawMarkers() {
  const box = $('#pbreaks'); if (!box || mode !== 'write') return;
  fontsReady.then(() => {
    const { pages, L } = paginate(cur.md, cur.s);
    $('#measure').innerHTML = '';
    box.innerHTML = '';
    pageStarts = [];
    if (pages.length < 2) { buildOutline(); return; }
    const blocks = [...wy.children].filter(el => !(el.tagName === 'P' && !el.textContent.replace(ZW, '').trim()));
    const pr = $('#writePaper').getBoundingClientRect();
    pages.slice(1).forEach((pg, i) => {
      const first = pg.querySelector('.lt-content').firstElementChild; if (!first) return;
      let el = blocks[+first.dataset.bi]; if (!el) return;
      let y;
      if (first.dataset.li && el.children[+first.dataset.li]) el = el.children[+first.dataset.li];
      if (first.dataset.sc) {
        const r = rangeAt(el, +first.dataset.sc);
        const rr = r && r.getClientRects()[0];
        if (rr) y = (rr.top + rr.height / 2 - pr.top) / scale - L.lh / 2;
      }
      if (y == null) y = (el.getBoundingClientRect().top - pr.top) / scale;
      pageStarts.push({ el: blocks[+first.dataset.bi], page: i + 2, mid: !!(first.dataset.sc || first.dataset.li) });
      const m = document.createElement('div'); m.className = 'pbreak';
      m.style.top = Math.round(y - 1) + 'px';
      m.innerHTML = `<span>第 ${i + 2} 页</span>`;
      box.appendChild(m);
    });
    buildOutline();
  });
}
/* ---------- 大纲：左侧列出这封信的标题和段落，点一下跳过去 ---------- */
let pageStarts = [];
function outlineText(el) { if (el.tagName === 'FIGURE') return '照片' + (el.dataset.cap ? '：' + el.dataset.cap : ''); return el.textContent.replace(ZW, '').replace(/\s+/g, ' ').trim(); }
function buildOutline() {
  const box = $('#outline'); if (!box) return;
  if (mode !== 'write') return;
  const items = []; let n = 0;
  [...wy.children].forEach((el, idx) => {
    const t = outlineText(el);
    const ps = pageStarts.find(p => p.el === el);
    if (ps) items.push(`<div class="pb">第 ${ps.page} 页${ps.mid ? '（从这一段中间开始）' : ''}</div>`);
    if (!t && el.tagName !== 'HR') return;
    let cls = '', mark = '¶';
    if (/^H[1-3]$/.test(el.tagName)) { cls = el.tagName.toLowerCase(); mark = el.tagName; }
    else if (el.tagName === 'BLOCKQUOTE') mark = '❝';
    else if (el.tagName === 'FIGURE') mark = '▣';
    else if (el.tagName === 'UL' || el.tagName === 'OL') mark = '•';
    else if (el.tagName === 'HR') { items.push(`<button data-i="${idx}"><i>—</i><span>分隔线</span></button>`); return; }
    else if (el.classList.contains('lt-r')) mark = '→';
    else if (el.classList.contains('lt-c')) mark = '⇔';
    n++;
    items.push(`<button data-i="${idx}" class="${cls}"><i>${mark}</i><span>${esc(t.slice(0, 40))}</span></button>`);
  });
  box.innerHTML = items.length ? items.join('') : '<div class="empty">写下第一行字，大纲就会出现在这里。</div>';
  // 纸边细线：每段一条，标题更长更粗
  const strip = []; 
  [...wy.children].forEach((el, idx) => {
    const ps = pageStarts.find(p => p.el === el); if (ps) strip.push('<b></b>');
    const t = outlineText(el); if (!t && el.tagName !== 'HR') return;
    const tg = el.tagName, w = tg === 'H1' ? 26 : tg === 'H2' ? 21 : tg === 'H3' ? 17 : tg === 'HR' ? 8 : Math.max(7, Math.min(15, 5 + t.length / 12));
    strip.push(`<i data-i="${idx}" class="${/^H[1-3]$/.test(tg) ? tg.toLowerCase() : ''}" style="width:${Math.round(w)}px"></i>`);
  });
  $('#olStrip').innerHTML = strip.join('');
  placeNav();
  $('#olCount').textContent = n ? n + ' 段' : '';
  markOutline();
}
function markOutline() {
  const sel = getSelection(); const t = sel.rangeCount && wy.contains(sel.anchorNode) ? topOf(sel.anchorNode) : null;
  const idx = t ? [...wy.children].indexOf(t) : -1;
  $$('#outline button').forEach(b => b.classList.toggle('on', +b.dataset.i === idx));
  $$('#olStrip i').forEach(b => b.classList.toggle('on', +b.dataset.i === idx));
}
/** 细线导航贴在纸的左边，跟着窗口位置走 */
function placeNav() {
  const nav = $('#olnav'); if (!nav) return;
  const n = $$('#olStrip i').length;
  if (mode !== 'write' || n < 2) { nav.classList.remove('show'); return; }
  const pr = $('#writePaper').getBoundingClientRect(), dr = $('#desk').getBoundingClientRect();
  const maxH = dr.height - 160;
  const gap = Math.max(2, Math.min(7, Math.floor((maxH - 20) / n) - 3));
  nav.style.setProperty('--olgap', gap + 'px');
  nav.style.left = Math.max(dr.left + 4, pr.left - 40) + 'px';
  nav.style.top = (dr.top + 70) + 'px';
  nav.style.maxHeight = maxH + 'px';
  nav.classList.add('show');
}
$('#olStrip').addEventListener('click', e => {
  const b = e.target.closest('i[data-i]'); if (b) { const ob = $(`#outline button[data-i="${b.dataset.i}"]`); ob && ob.click(); }
});
$('#outline').addEventListener('click', e => {
  const b = e.target.closest('button[data-i]'); if (!b) return;
  const el = wy.children[+b.dataset.i]; if (!el) return;
  if (mode !== 'write') setMode('write');
  wy.focus({ preventScroll: true });
  const tn = textNodes(el).find(n => n.nodeType === 3);
  if (tn) setCaret(tn, 0); else setCaret(el, 0);
  const desk = $('#desk'), dr = desk.getBoundingClientRect(), er = el.getBoundingClientRect();
  desk.scrollTop += (er.top - dr.top) - desk.clientHeight * .4;
  typewriter(); markOutline();
});
document.addEventListener('selectionchange', () => { if (mode === 'write') markOutline(); });

function rangeAt(el, off) {
  let pos = 0;
  for (const n of textNodes(el)) {
    const len = n.nodeType === 3 ? n.data.length : 1;
    if (pos + len >= off && n.nodeType === 3) { const r = document.createRange(); r.setStart(n, Math.min(n.data.length, off - pos)); r.collapse(true); return r; }
    pos += len;
  }
  return null;
}

/* ---------- 编辑区里的 Markdown 快捷写法 ---------- */
function blockOf(node) {
  while (node && node !== wy) {
    if (node.nodeType === 1 && /^(P|DIV|H[1-6]|LI|PRE)$/.test(node.tagName)) return node;
    node = node.parentNode;
  }
  return null;
}
function topOf(node) { while (node && node.parentNode !== wy) node = node.parentNode; return node; }
function setCaret(node, off) { const r = document.createRange(); r.setStart(node, off); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function stripPrefix(block, k) {
  const tn = textNodes(block).find(n => n.nodeType !== 3 || n.data.length);
  if (tn && tn.nodeType === 3) { tn.data = tn.data.slice(k); if (!tn.data) { tn.data = '\u200b'; } setCaret(tn, tn.data === '\u200b' ? 1 : 0); }
}
function retag(el, tag) {
  const n = document.createElement(tag);
  while (el.firstChild) n.appendChild(el.firstChild);
  if (el.className) n.className = el.className;
  el.replaceWith(n); return n;
}
/* 段落里按一次回车只是换行（<br>），一个 <p> 可能有好几行。
   「# 」「> 」「- 」这类写法只作用于光标所在的那一行：先把这一行拆成单独的段落（V5.9.4） */
const LINE_SC = /^(#{1,3}[\s\u00a0]|>[\s\u00a0]|[-*+][\s\u00a0]|1[.)][\s\u00a0]|->[\s\u00a0])/;
// 段落的纯文字（<br> 记作 \n），和 rangeAt / caretPos 的计数方式一致
const blockText = b => textNodes(b).map(n => n.nodeType === 3 ? n.data : '\n').join('');
function caretIn(b) { const r = getSelection().getRangeAt(0); return caretPos(r.startContainer, r.startOffset, b); }
function lineSpan(b) {
  const S = blockText(b), c = caretIn(b);
  const ls = S.lastIndexOf('\n', c - 1) + 1, nx = S.indexOf('\n', c), le = nx < 0 ? S.length : nx;
  return { S, c, ls, le, text: S.slice(ls, le) };
}
function trimEdge(frag, end) {
  // 去掉拆开处多出来的那个换行（\n 或 <br>）
  const ns = textNodes(frag).filter(n => n.nodeType !== 3 || n.data.length); if (!ns.length) return;
  const n = end ? ns[ns.length - 1] : ns[0];
  if (n.nodeType !== 3) { n.remove(); return; }
  n.data = end ? n.data.replace(/\n$/, '') : n.data.replace(/^\n/, '');
}
const fragHas = f => textNodes(f).some(n => n.nodeType === 3 && n.data.replace(ZW, '').replace(/\n/g, '').length);
function isolateLine(b) {
  const L = lineSpan(b); if (L.ls === 0 && L.le === L.S.length) return b;
  if (L.le < L.S.length) {
    const r = rangeAt(b, L.le);
    if (r) { r.setEnd(b, b.childNodes.length); const f = r.extractContents(); trimEdge(f, false); if (fragHas(f)) { const p2 = document.createElement('p'); p2.appendChild(f); b.after(p2); } }
  }
  if (L.ls > 0) {
    const r = rangeAt(b, L.ls);
    if (r) { r.setStart(b, 0); const f = r.extractContents(); trimEdge(f, true); if (fragHas(f)) { const p0 = document.createElement('p'); p0.appendChild(f); b.before(p0); } }
  }
  b.normalize();
  [...b.childNodes].forEach(n => { if (n.nodeType === 3 && !n.data.length) n.remove(); });
  const cr = rangeAt(b, L.c - L.ls); if (cr) { const s = getSelection(); s.removeAllRanges(); s.addRange(cr); }
  return b;
}
function blockShortcuts() {
  const sel = getSelection(); if (!sel.rangeCount) return false;
  let b = blockOf(sel.anchorNode); if (!b || b.parentNode !== wy || b.tagName !== 'P') return false;
  { const L = lineSpan(b); if ((L.ls > 0 || L.le < L.S.length) && LINE_SC.test(L.text.replace(ZW, ''))) b = isolateLine(b); }
  const t = b.textContent.replace(ZW, '');
  let m;
  if ((m = t.match(/^(#{1,3})[\s\u00a0]/))) { const h = retag(b, 'h' + m[1].length); h.removeAttribute('class'); stripPrefix(h, m[0].length); return true; }
  if ((m = t.match(/^>[\s\u00a0]/))) { const q = document.createElement('blockquote'); b.replaceWith(q); q.appendChild(b); stripPrefix(b, m[0].length); return true; }
  if ((m = t.match(/^([-*+]|1[.)])[\s\u00a0]/))) {
    const list = document.createElement(m[1].length > 1 ? 'ol' : 'ul'); const li = document.createElement('li');
    while (b.firstChild) li.appendChild(b.firstChild);
    list.appendChild(li); b.replaceWith(list); stripPrefix(li, m[0].length); return true;
  }
  if ((m = t.match(/^->[\s\u00a0]/))) { b.classList.add('lt-r'); stripPrefix(b, m[0].length); return true; }
  if (b.classList.contains('lt-r') && /\s<-$/.test(t)) {
    b.classList.remove('lt-r'); b.classList.add('lt-c');
    const tns = textNodes(b).filter(n => n.nodeType === 3), last = tns[tns.length - 1];
    if (last) { last.data = last.data.replace(/\s*<-$/, ''); setCaret(last, last.data.length); }
    return true;
  }
  return false;
}
const INLINE_RULES = [
  [/\*\*([^*]+)\*\*$/, 'strong'], [/~~([^~]+)~~$/, 'del'], [/==([^=]+)==$/, 'mark'],
  [/`([^`]+)`$/, 'code'], [/(?:^|[^*\\])\*([^*\s][^*]*)\*$/, 'em'],
];
function inlineShortcuts() {
  const sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return false;
  const node = sel.anchorNode; if (!node || node.nodeType !== 3) return false;
  if (node.parentNode.closest && node.parentNode.closest('code')) return false;
  const off = sel.anchorOffset, before = node.data.slice(0, off);
  for (const [re, tag] of INLINE_RULES) {
    const m = before.match(re); if (!m) continue;
    const whole = m[0].startsWith('*') || tag !== 'em' ? m[0] : m[0].slice(1);
    const start = off - whole.length;
    const after = node.data.slice(off);
    node.data = node.data.slice(0, start);
    const el = document.createElement(tag); el.textContent = m[1];
    const rest = document.createTextNode(after || '\u200b');
    node.parentNode.insertBefore(el, node.nextSibling);
    el.parentNode.insertBefore(rest, el.nextSibling);
    setCaret(rest, after ? 0 : 1);
    return true;
  }
  return false;
}
let composing = false;
// 空白提示（V5.9.8）：只有真的一个字都没有、也不在输入法拼字中时才显示
function updBlank() {
  let c = false; try { c = composing; } catch {}
  const empty = !c && !wy.textContent.replace(ZW, '').trim() && !wy.querySelector('img,figure,hr,li,pre,blockquote,h1,h2,h3');
  wy.classList.toggle('blank', empty);
}
wy.addEventListener('compositionstart', () => wy.classList.remove('blank'));
wy.addEventListener('compositionupdate', () => wy.classList.remove('blank'));
wy.addEventListener('beforeinput', e => { if (/^insert/.test(e.inputType)) wy.classList.remove('blank'); });
wy.addEventListener('input', () => updBlank());
wy.addEventListener('compositionend', () => requestAnimationFrame(updBlank));
wy.addEventListener('compositionstart', () => { composing = true; LetterHeads.ime(true); });
wy.addEventListener('compositionend', () => { composing = false; LetterHeads.ime(false); inlineShortcuts(); syncFromEditor(); typewriter(); });
wy.addEventListener('input', e => {
  document.body.classList.add('typing');
  if (!composing && !e.isComposing) { if (!blockShortcuts()) inlineShortcuts(); }
  normalizeEditor();
  syncFromEditor(); typewriter();
});
function normalizeEditor() {
  // 顶层的裸文字、div 一律包成段落；浏览器偶尔会插入带样式的 span
  for (const n of [...wy.childNodes]) {
    if (n.nodeType === 3 && n.data.trim()) { const p = document.createElement('p'); n.replaceWith(p); p.appendChild(n); }
    else if (n.nodeType === 1 && n.tagName === 'DIV') retag(n, 'p');
    // 浏览器有时把列表、代码框塞进段落里：把它们提出来
    if (n.nodeType === 1 && n.tagName === 'P' && n.querySelector(':scope > ul, :scope > ol, :scope > pre, :scope > blockquote')) {
      const kids = [...n.childNodes].filter(c => !(c.nodeType === 3 && !c.data.trim()) && c.nodeName !== 'BR');
      const sel = getSelection(), keep = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
      n.replaceWith(...kids);
      if (keep) { sel.removeAllRanges(); sel.addRange(keep); }
    }
  }
  wy.querySelectorAll('li > span[style], p > span[style]').forEach(sp => { if (!sp.className) unwrapEl(sp); });
  if (!wy.firstElementChild) { wy.innerHTML = '<p><br></p>'; setCaret(wy.firstChild, 0); }
}

/* ---------- 撤销 / 重做（V5.9.4） ----------
   编辑区里有不少改动是代码直接改 DOM（Markdown 快捷写法、回车规则、整理段落、文字样式……），
   浏览器自带的撤销栈记不住这些，撤销时会和真实内容错位、排版乱掉。
   所以自己记：每次改动后存一份整页快照 + 光标位置；连续打字 0.7 秒内合成一步。 */
const HIST = { id: null, stack: [], i: -1, t: 0, restoring: false, brk: true };
function caretPos(node, off, root = wy) {
  const r = document.createRange(); r.setStart(node, off); r.collapse(true);
  let pos = 0;
  for (const n of textNodes(root)) {
    if (n === node && n.nodeType === 3) return pos + off;
    if (r.comparePoint(n, 0) >= 0) return pos;
    pos += n.nodeType === 3 ? n.data.length : 1;
  }
  return pos;
}
function histSnap() {
  const s = getSelection(); let a = 0, b = 0;
  if (s.rangeCount && wy.contains(s.getRangeAt(0).startContainer)) { const r = s.getRangeAt(0); a = caretPos(r.startContainer, r.startOffset); b = r.collapsed ? a : caretPos(r.endContainer, r.endOffset); }
  return { html: wy.innerHTML, a, b };
}
function histBreak() { HIST.brk = true; }
function histRecord() {
  if (HIST.restoring || composing || mode !== 'write') return;
  const s = histSnap(), top = HIST.stack[HIST.i], now = Date.now();
  if (top && top.html === s.html) { top.a = s.a; top.b = s.b; return; }
  const merge = top && !HIST.brk && now - HIST.t < 700 && HIST.i > 0 && HIST.stack[HIST.i].typing;
  if (merge) HIST.stack[HIST.i] = Object.assign(s, { typing: true });
  else { HIST.stack.splice(HIST.i + 1); HIST.stack.push(Object.assign(s, { typing: !HIST.brk })); HIST.i = HIST.stack.length - 1; if (HIST.stack.length > 400) { HIST.stack.shift(); HIST.i--; } }
  HIST.t = now; HIST.brk = false;
}
function histReset() { HIST.id = cur && cur.id; HIST.stack = []; HIST.i = -1; HIST.brk = true; HIST.restoring = false; const s = histSnap(); HIST.stack.push(s); HIST.i = 0; }
function histGo(d) {
  if (mode !== 'write') return false;
  const j = HIST.i + d; if (j < 0 || j >= HIST.stack.length) return true;
  // 刚打的字还没记进去：先记一笔，撤销才不会跳过它
  if (d < 0) { const s = histSnap(); if (s.html !== HIST.stack[HIST.i].html) { HIST.brk = true; histRecord(); return histGo(d); } }
  HIST.i = j; const s = HIST.stack[j];
  HIST.restoring = true;
  wy.innerHTML = s.html;
  wy.focus({ preventScroll: true });
  const ra = rangeAt(wy, s.a), rb = s.b !== s.a ? rangeAt(wy, s.b) : null, sel = getSelection();
  if (ra) { if (rb) ra.setEnd(rb.startContainer, rb.startOffset); sel.removeAllRanges(); sel.addRange(ra); }
  else if (wy.firstChild) setCaret(wy.firstChild, 0);
  HIST.brk = true; updBlank();
  syncFromEditor(); typewriter();
  if (typeof markOutline === 'function') markOutline();
  setTimeout(() => { HIST.restoring = false; }, 0);
  return true;
}
let histQ = 0;
new MutationObserver(() => {
  if (HIST.restoring) return;
  if (histQ) return; histQ = requestAnimationFrame(() => { histQ = 0; histRecord(); });
}).observe(wy, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class', 'data-ts-size', 'data-ts-color', 'data-ts-font', 'style'] });
// 快捷键：Ctrl/⌘+Z 撤销，Ctrl/⌘+Shift+Z、Ctrl+Y 重做；菜单里的撤销（historyUndo）也走这里
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || mode !== 'write') return;
  if (!(wy.contains(document.activeElement) || document.activeElement === wy || document.activeElement === document.body)) return;
  const k = e.key.toLowerCase();
  if (k === 'z') { e.preventDefault(); histGo(e.shiftKey ? 1 : -1); }
  else if (k === 'y' && !e.metaKey) { e.preventDefault(); histGo(1); }
}, true);
wy.addEventListener('beforeinput', e => {
  if (e.inputType === 'historyUndo') { e.preventDefault(); histGo(-1); }
  else if (e.inputType === 'historyRedo') { e.preventDefault(); histGo(1); }
  else if (/^(insertParagraph|insertLineBreak|insertFromPaste|insertFromDrop|deleteByCut|format)/.test(e.inputType) || e.inputType === 'insertText' && /\s/.test(e.data || '')) histBreak();
}, true);
wy.addEventListener('compositionend', () => { histBreak(); requestAnimationFrame(histRecord); });
/* 回车：一次换行，连按两次才另起一段 */
let lastEnter = false;
wy.addEventListener('keydown', e => { if (e.key !== 'Enter') lastEnter = false; });
wy.addEventListener('mousedown', () => { lastEnter = false; });
wy.addEventListener('beforeinput', e => { if (e.inputType !== 'insertLineBreak' && e.inputType !== 'insertParagraph' && e.inputType !== 'deleteContentBackward') lastEnter = false; });
wy.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.isComposing || composing) return;
  const sel0 = getSelection(); if (!sel0.rangeCount) return;
  const b0 = blockOf(sel0.anchorNode);
  if (b0 && b0.tagName === 'PRE' && !e.shiftKey) {
    e.preventDefault();
    const txt = b0.textContent.replace(ZW, '');
    const r = sel0.getRangeAt(0), tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(b0, b0.childNodes.length);
    const atEnd = !tail.toString().replace(ZW, '').replace(/\n/g, '').length;
    if (atEnd && /\n\n$/.test(txt)) {
      // 代码框末尾连按回车：跳出代码框
      const code = b0.querySelector('code') || b0; code.textContent = txt.replace(/\n+$/, '');
      let p = b0.nextElementSibling; if (!p || p.tagName !== 'P' || p.textContent.trim()) { p = document.createElement('p'); p.innerHTML = '<br>'; b0.after(p); }
      setCaret(p, 0);
    } else {
      // 代码框里回车只换行
      r.deleteContents();
      const nl = document.createTextNode('\n'); r.insertNode(nl);
      let after = nl.nextSibling;
      if (atEnd) { after = document.createTextNode('\u200b'); nl.after(after); setCaret(after, 0); }
      else if (after && after.nodeType === 3) setCaret(after, 0);
      else { const z = document.createTextNode('\u200b'); nl.after(z); setCaret(z, 0); }
      (b0.querySelector('code') || b0).normalize && 0;
    }
    lastEnter = false; syncFromEditor(); typewriter(); return;
  }
  const plain = b0 && (b0.tagName === 'P' || b0.tagName === 'DIV');
  if (e.shiftKey && plain) { e.preventDefault(); document.execCommand('insertLineBreak'); lastEnter = false; syncFromEditor(); typewriter(); return; }
  if (e.shiftKey) return;
  if (plain && !/^(-{3,}|\*{3,})$/.test(b0.textContent.replace(ZW, '').trim())) {
    e.preventDefault();
    const emptyBlock = !b0.textContent.replace(ZW, '').trim();
    if (lastEnter || emptyBlock) {
      // 第二次回车：去掉刚才的换行，另起一段
      if (lastEnter && !emptyBlock) document.execCommand('delete');
      const wasAligned = b0.classList.contains('lt-r') || b0.classList.contains('lt-c');
      const top = topOf(b0);
      if (emptyBlock && wasAligned) { b0.classList.remove('lt-r', 'lt-c'); }
      else if (emptyBlock && top && top.tagName === 'BLOCKQUOTE' && b0 !== top) { const np = document.createElement('p'); np.innerHTML = '<br>'; b0.remove(); top.after(np); if (!top.textContent.trim()) top.remove(); setCaret(np, 0); }
      else if (top && top.tagName === 'BLOCKQUOTE' && b0 !== top && lastEnter) { const np = document.createElement('p'); np.innerHTML = '<br>'; top.after(np); setCaret(np, 0); }
      else {
        document.execCommand('insertParagraph');
        const nb = blockOf(getSelection().anchorNode);
        if (nb && nb !== b0) { nb.classList.remove('lt-r', 'lt-c'); if (!nb.className) nb.removeAttribute('class'); }
      }
      lastEnter = false;
    } else {
      document.execCommand('insertLineBreak');
      lastEnter = true;
    }
    normalizeEditor(); syncFromEditor(); typewriter();
    return;
  }
  lastEnter = false;
  if (e.shiftKey) return;
  const sel = getSelection(); if (!sel.rangeCount) return;
  const b = blockOf(sel.anchorNode); if (!b) return;
  const empty = !b.textContent.replace(ZW, '').trim();
  const top = topOf(b);
  // --- 回车变分隔线
  if (b.tagName === 'P' && b.parentNode === wy && /^(-{3,}|\*{3,})$/.test(b.textContent.replace(ZW, '').trim())) {
    e.preventDefault();
    const hr = document.createElement('hr'), p = document.createElement('p'); p.innerHTML = '<br>';
    b.replaceWith(hr); hr.after(p); setCaret(p, 0); syncFromEditor(); return;
  }
  // 空的靠右/居中行：回车取消对齐
  if (empty && b.tagName === 'P' && (b.classList.contains('lt-r') || b.classList.contains('lt-c'))) { e.preventDefault(); b.classList.remove('lt-r', 'lt-c'); syncFromEditor(); return; }
  // 引用里的空行：回车跳出引用
  if (empty && top && top.tagName === 'BLOCKQUOTE' && b !== top) {
    e.preventDefault(); const p = document.createElement('p'); p.innerHTML = '<br>';
    b.remove(); top.after(p); if (!top.textContent.trim()) top.remove(); setCaret(p, 0); syncFromEditor(); return;
  }
  // 标题末尾回车：下一行是普通段落
  if (/^H[1-6]$/.test(b.tagName)) {
    const r = sel.getRangeAt(0), tail = document.createRange(); tail.setStart(r.endContainer, r.endOffset); tail.setEnd(b, b.childNodes.length);
    if (!tail.toString().replace(ZW, '').length) { e.preventDefault(); const p = document.createElement('p'); p.innerHTML = '<br>'; b.after(p); setCaret(p, 0); syncFromEditor(); typewriter(); }
  }
});
wy.addEventListener('paste', e => {
  e.preventDefault();
  const pf = [...((e.clipboardData && e.clipboardData.files) || [])].filter(f => /^image\//.test(f.type));
  if (pf.length) { const sel = getSelection(); phRange = sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null; phAddFiles(pf); return; }
  const text = (e.clipboardData || window.clipboardData).getData('text/plain');
  if (!text) return;
  if (/\n/.test(text) || /^(#|>|- |\d+\. |->)/.test(text)) {
    const blocks = renderBlocks(text, cur.s);
    const html = blocks.map(b => { b.classList.remove('lt-pe', 'lt-first'); return b.outerHTML; }).join('');
    document.execCommand('insertHTML', false, html);
  } else document.execCommand('insertText', false, text);
  normalizeEditor(); syncFromEditor();
});

/* ---------- 工具条 ---------- */
function curBlocks() {
  const sel = getSelection(); if (!sel.rangeCount) return [];
  const r = sel.getRangeAt(0);
  const a = topOf(r.startContainer), b = topOf(r.endContainer);
  if (!a) return [];
  const out = []; let n = a;
  while (n) { if (n.nodeType === 1) out.push(n); if (n === b) break; n = n.nextSibling; }
  return out;
}
function toggleBlock(tag) {
  const bl = curBlocks(); if (!bl.length) return;
  const all = bl.every(b => b.tagName === tag.toUpperCase());
  document.execCommand('formatBlock', false, all ? 'p' : tag);
}
// V5.5 正文：选中的标题 / 引用变回普通段落，并去掉粘贴带进来的字号
function toBody() {
  if (!curBlocks().length) return;
  document.execCommand('formatBlock', false, 'p');
  curBlocks().forEach(b => b.querySelectorAll('span.ts').forEach(x => x.removeAttribute('data-ts-size')));
  curBlocks().forEach(b => b.querySelectorAll('[style]').forEach(x => { if (x.matches('span.ts')) return; x.style.fontSize = ''; x.style.lineHeight = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); }));
  applyTs(wy);
}
function toggleAlign(cls) {
  const bl = curBlocks().filter(b => b.tagName === 'P'); if (!bl.length) return;
  const on = bl.every(b => b.classList.contains(cls));
  bl.forEach(b => { b.classList.remove('lt-r', 'lt-c'); if (!on) b.classList.add(cls); });
}
const HL_COLORS = { yellow: '#f6e27a', green: '#b9e6a8', blue: '#b5d8f7', pink: '#f7c0d4', orange: '#f8c99a' };
function selAncestor(sel, tag) {
  if (!sel.rangeCount) return null;
  const n = sel.getRangeAt(0).commonAncestorContainer;
  const el = n.nodeType === 1 ? n : n.parentNode;
  return el && el.closest ? (el.closest(tag) && wy.contains(el.closest(tag)) ? el.closest(tag) : null) : null;
}
function unwrapEl(m) { const p = m.parentNode; while (m.firstChild) p.insertBefore(m.firstChild, m); m.remove(); }
function wrapSelection(tag, cls) {
  const sel = getSelection(); if (!sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  if (r.collapsed) { toast('先选中文字'); return null; }
  const el = document.createElement(tag); if (cls) el.className = cls;
  el.appendChild(r.extractContents()); r.insertNode(el);
  el.querySelectorAll(tag).forEach(unwrapEl);
  sel.removeAllRanges(); const nr = document.createRange(); nr.selectNodeContents(el); sel.addRange(nr);
  return el;
}
/* ---------- 文字样式（V5.8）：选中的字单独设字号、颜色、字体 ----------
   存成 <span class="ts" data-ts-size="1.6" data-ts-color="#c8352f" data-ts-font="wenkai">，
   Markdown 里原样保留；渲染时按白名单把 data 换成样式（sanitize 会去掉 style，所以不存 style）。 */
const TS_SIZES = [['小', .8], ['大', 1.25], ['很大', 1.6], ['特大', 2], ['巨大', 2.6]];
const tsOK = {
  size: v => { const z = +v; return z >= .5 && z <= 4 ? String(Math.round(z * 100) / 100) : ''; },
  color: v => /^#[0-9a-f]{6}$/i.test(v || '') ? v.toLowerCase() : '',
  font: v => FONTS.some(f => f.id === v) ? v : '',
};
function tsAttrs(n) {
  return ['size', 'color', 'font'].map(k => { const v = tsOK[k](n.getAttribute('data-ts-' + k)); return v ? ` data-ts-${k}="${v}"` : ''; }).join('');
}
function applyTs(root) {
  root.querySelectorAll('span.ts').forEach(sp => {
    const z = tsOK.size(sp.getAttribute('data-ts-size')), c = tsOK.color(sp.getAttribute('data-ts-color')), f = tsOK.font(sp.getAttribute('data-ts-font'));
    sp.style.fontSize = z ? z + 'em' : '';
    sp.style.lineHeight = z && +z > 1.15 ? '1.3' : '';
    sp.style.color = c;
    const F = f && fontById(f);
    sp.style.fontFamily = F ? F.stack : '';
    if (F) { sp.style.letterSpacing = F.ls || ''; loadFont(f); } else sp.style.letterSpacing = '';
    if (!sp.getAttribute('style')) sp.removeAttribute('style');
  });
}
let tsRange = null;
function tsKeepSel() {
  const s = getSelection();
  if (s.rangeCount && wy.contains(s.getRangeAt(0).commonAncestorContainer)) tsRange = s.getRangeAt(0).cloneRange();
}
function tsTarget() {
  const sel = getSelection();
  if (tsRange && !(sel.rangeCount && wy.contains(sel.getRangeAt(0).commonAncestorContainer) && !sel.getRangeAt(0).collapsed)) { sel.removeAllRanges(); sel.addRange(tsRange); }
  if (!sel.rangeCount) return null;
  const r = sel.getRangeAt(0);
  if (!wy.contains(r.commonAncestorContainer)) { toast('先在信里选中文字'); return null; }
  const anc = selAncestor(sel, 'span.ts');
  // 光标在已设样式的字里，或者正好选中整段已设样式的字：直接改它
  if (anc && (r.collapsed || anc.textContent.replace(ZW, '') === r.toString().replace(ZW, ''))) return anc;
  if (r.collapsed) { toast('先选中要突出的字'); return null; }
  if (curBlocks().length > 1) { toast('一次选一段里的字'); return null; }
  const keep = anc ? [...anc.attributes].filter(x => x.name.startsWith('data-ts-')).map(x => [x.name, x.value]) : [];
  const el = wrapSelection('span', 'ts'); if (!el) return null;
  keep.forEach(([k, v]) => el.setAttribute(k, v));
  // 里面原来的样式字已经被拆开；去掉空的 ts
  return el;
}
function tsSet(key, val) {
  const el = tsTarget(); if (!el) return;
  if (val) el.setAttribute('data-ts-' + key, val); else el.removeAttribute('data-ts-' + key);
  const has = ['size', 'color', 'font'].some(k => el.getAttribute('data-ts-' + k));
  const sel = getSelection(), nr = document.createRange();
  if (!has) {
    const first = el.firstChild, last = el.lastChild; unwrapEl(el);
    if (first && last) { nr.setStartBefore(first); nr.setEndAfter(last); }
  } else { applyTs(el.parentNode); nr.selectNodeContents(el); }
  sel.removeAllRanges(); sel.addRange(nr); tsRange = nr.cloneRange();
  normalizeEditor(); syncFromEditor(); typewriter(); tsSync();
}
function tsClear() { ['size', 'color', 'font'].forEach(k => { const el = selAncestor(getSelection(), 'span.ts'); if (el) el.removeAttribute('data-ts-' + k); }); tsSet('size', ''); }
function tsSync() {
  // 面板里标出当前选中字的样式
  const el = selAncestor(getSelection(), 'span.ts');
  const g = k => el ? el.getAttribute('data-ts-' + k) || '' : '';
  $$('#tsPop [data-ts-size]').forEach(b => b.classList.toggle('on', b.dataset.tsSize === (g('size') || '1')));
  $$('#tsPop [data-ts-color]').forEach(b => b.classList.toggle('on', b.dataset.tsColor === (g('color') || '')));
  $$('#tsPop [data-ts-font]').forEach(b => b.classList.toggle('on', b.dataset.tsFont === (g('font') || '')));
  const sw = $('#tsNow'); if (sw) sw.style.background = g('color') || ui.tsColor || '#c8352f';
}
function toggleMark(color) {
  color = color || ui.hl || 'yellow';
  const sel = getSelection(), m = selAncestor(sel, 'mark');
  const cls = color === 'yellow' ? '' : 'hl-' + color;
  if (m) {
    if (color === 'none' || (m.className || '') === cls) { unwrapEl(m); return; }
    m.className = cls; if (!cls) m.removeAttribute('class'); return;
  }
  if (color === 'none') return;
  const el = wrapSelection('mark', cls); if (el && !cls) el.removeAttribute('class');
}
function toggleCode() {
  const sel = getSelection(), c = selAncestor(sel, 'code');
  if (c && !c.closest('pre')) { unwrapEl(c); return; }
  const r = sel.rangeCount && sel.getRangeAt(0);
  if (r && !r.collapsed) { const t = r.toString(); r.deleteContents(); const el = document.createElement('code'); el.textContent = t; r.insertNode(el); const after = document.createTextNode('​'); el.after(after); setCaret(after, 1); return; }
  const el = document.createElement('code'); el.textContent = '​'; r.insertNode(el); setCaret(el.firstChild, 1);
}
function toggleCodeBlock() {
  const bl = curBlocks(); if (!bl.length) return;
  if (bl.length === 1 && bl[0].tagName === 'PRE') {
    const pre = bl[0], lines = pre.textContent.replace(ZW, '').replace(/\n+$/, '').split('\n');
    const ps = lines.map(l => { const p = document.createElement('p'); p.textContent = l; if (!l) p.innerHTML = '<br>'; return p; });
    pre.replaceWith(...ps); setCaret(ps[0].firstChild || ps[0], 0); return;
  }
  const text = bl.map(b => b.textContent.replace(ZW, '')).join('\n');
  const pre = document.createElement('pre'), code = document.createElement('code');
  code.textContent = text || '​'; pre.appendChild(code);
  bl[0].before(pre); bl.forEach(b => b.remove());
  if (!pre.nextElementSibling) { const p = document.createElement('p'); p.innerHTML = '<br>'; pre.after(p); }
  setCaret(code.firstChild, code.firstChild.data.length);
}
function clearFormat() {
  document.execCommand('removeFormat');
  const sel = getSelection(); if (!sel.rangeCount) return;
  const r = sel.getRangeAt(0);
  wy.querySelectorAll('mark,code,a,u,s,strike,del,b,strong,i,em').forEach(el => { if (!el.closest('pre') && r.intersectsNode(el)) unwrapEl(el); });
  curBlocks().forEach(b => { if (b.classList) { b.classList.remove('lt-r', 'lt-c'); if (!b.className) b.removeAttribute('class'); } });
}
const TOOLS = {
  bold: () => document.execCommand('bold'), italic: () => document.execCommand('italic'),
  underline: () => document.execCommand('underline'),
  strike: () => document.execCommand('strikeThrough'), mark: () => toggleMark(),
  hlmenu: () => { $('.hlwrap').classList.toggle('open'); },
  tsmenu: () => { tsKeepSel(); const w = $('.tswrap'); w.classList.toggle('open'); if (w.classList.contains('open')) tsSync(); },
  undo: () => histGo(-1), redo: () => histGo(1),
  h1: () => toggleBlock('h1'), h2: () => toggleBlock('h2'), h3: () => toggleBlock('h3'), body: toBody, quote: () => toggleBlock('blockquote'),
  list: () => document.execCommand('insertUnorderedList'), olist: () => document.execCommand('insertOrderedList'),
  code: toggleCode, codeblock: toggleCodeBlock, clear: clearFormat,
  link: () => {
    const sel = getSelection(), a = selAncestor(sel, 'a');
    if (a) { if (confirm('去掉这个链接？')) unwrapEl(a); return; }
    if (!sel.rangeCount || sel.isCollapsed) return toast('先选中要加链接的文字');
    const r = sel.getRangeAt(0).cloneRange();
    const url = prompt('链接地址', 'https://'); if (!url || url === 'https://') return;
    sel.removeAllRanges(); sel.addRange(r);
    document.execCommand('createLink', false, url.trim());
  },
  hr: () => { document.execCommand('insertHorizontalRule'); },
  photo: () => { const sel = getSelection(); phRange = sel.rangeCount && wy.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null; phReplace = false; $('#phFile').click(); },
  center: () => toggleAlign('lt-c'), right: () => toggleAlign('lt-r'),
  date: () => {
    const d = new Date(), en = /^(lora|crimson|typewriter|caveat|garamond|playfair|elite)$/.test(cur.s.font);
    document.execCommand('insertText', false, en ? d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }) : `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`);
  },
};
$('#tools').addEventListener('mousedown', e => { if (!e.target.closest('input,select')) e.preventDefault(); });
function setHL(c) {
  ui.hl = c === 'none' ? (ui.hl || 'yellow') : c; store.set(KEY_UI, ui);
  $('#hlNow').style.background = HL_COLORS[ui.hl] || HL_COLORS.yellow;
}
$('#hlPop').addEventListener('click', e => {
  const b = e.target.closest('button[data-hl]'); if (!b) return;
  e.stopPropagation();
  if (!wy.contains(getSelection().anchorNode)) wy.focus();
  toggleMark(b.dataset.hl); setHL(b.dataset.hl);
  $('.hlwrap').classList.remove('open');
  normalizeEditor(); syncFromEditor();
});
document.addEventListener('mousedown', e => { if (!e.target.closest('.hlwrap')) { const w = $('.hlwrap'); w && w.classList.remove('open'); } if (!e.target.closest('.tswrap')) { const w = $('.tswrap'); w && w.classList.remove('open'); } });
// 文字样式面板
$('#tsPop').innerHTML = `<div class="tsr"><span class="tsl">字号</span><button data-ts-size="1" title="正文大小">正文</button>${TS_SIZES.map(([n, z]) => `<button data-ts-size="${z}" title="${n}（${z} 倍）"><b style="font-size:${Math.min(15, 9 + z * 3)}px">${n}</b></button>`).join('')}</div>`
  + `<div class="tsr"><span class="tsl">颜色</span><button data-ts-color="" class="tsc0" title="跟随墨色">墨</button>${['#c8352f', '#d9702b', '#c99a1e', '#3e7a3a', '#2b4c8c', '#2f8fb0', '#7a3d8c', '#c95a78', '#1d1b18', '#8a8178'].map(c => `<button data-ts-color="${c}" class="tsc" style="background:${c}" title="${c}"></button>`).join('')}<label class="tsc tspick" title="自选颜色"><input type="color" id="tsPick" value="#c8352f"></label></div>`
  + `<div class="tsr tsfonts">${tsFontRow()}</div>`
  + `<div class="tsr tsend"><span class="tsl"></span><button data-ts-clear="1" class="tsclr">清除样式</button><span class="tshint">选中一个词、一句话再点；光标放在已设样式的字里可直接改</span></div>`;
$('#tsPop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.stopPropagation();
  if (b.dataset.tsClear) { tsClear(); return; }
  if ('tsSize' in b.dataset) { const z = b.dataset.tsSize; tsSet('size', z === '1' ? '' : z); return; }
  if ('tsColor' in b.dataset) { if (b.dataset.tsColor) { ui.tsColor = b.dataset.tsColor; store.set(KEY_UI, ui); } tsSet('color', b.dataset.tsColor); return; }
  if ('tsFont' in b.dataset) { tsSet('font', b.dataset.tsFont); }
});
$('#tsPick').addEventListener('input', e => { ui.tsColor = e.target.value; store.set(KEY_UI, ui); tsSet('color', e.target.value); });
document.addEventListener('selectionchange', () => { if ($('.tswrap.open') && wy.contains(document.activeElement === wy ? wy : null)) { tsKeepSel(); tsSync(); } });
$('#tools').addEventListener('click', e => {
  const b = e.target.closest('button[data-t]'); if (!b) return;
  if (!wy.contains(getSelection().anchorNode)) { wy.focus(); }
  if (!/^(undo|redo|hlmenu|tsmenu)$/.test(b.dataset.t)) histBreak();
  TOOLS[b.dataset.t](); normalizeEditor(); syncFromEditor(); typewriter();
});


/* ====================================================================
   照片：插入、选中、拖手柄旋转和缩放、边框面板
   ==================================================================== */
const PH = window.LetterPhotos;
let phSel = null, phRange = null, phReplace = false;
const phOpts = fig => PH.parse(fig.dataset.o);
function phHandles(fig) { const ph = fig.querySelector('.ph'); if (ph && !ph.querySelector('.phh')) ph.insertAdjacentHTML('beforeend', '<b class="phh ro" title="拖动旋转"></b><b class="phh rz" title="拖动改大小"></b>'); }
function phRender(fig, L) {
  PH.fill(fig, L || layout(cur.s)); fig.contentEditable = 'false';
  if (fig === phSel) { fig.classList.add('sel'); phHandles(fig); }
}
function phRefill(L) { wy.querySelectorAll('figure.lt-photo').forEach(f => phRender(f, L)); }
function phSelect(fig) {
  if (phSel && phSel !== fig) { phSel.classList.remove('sel'); phSel.querySelectorAll('.phh').forEach(h => h.remove()); }
  phSel = fig || null;
  if (!phSel) { $('#phPop').classList.remove('show'); return; }
  phSel.classList.add('sel'); phHandles(phSel); phSync();
  $('#phPop').classList.add('show'); phPlace();
}
function phSync() {
  if (!phSel) return;
  const o = phOpts(phSel);
  $$('#ppFrames button').forEach(b => b.classList.toggle('on', b.dataset.f === o.f));
  $('#ppW').value = o.w; $('#ppWv').textContent = Math.round(o.w) + '%';
  $('#ppR').value = o.r; $('#ppRv').textContent = Math.round(o.r) + '°';
  $$('#ppA button').forEach(b => b.classList.toggle('on', b.dataset.a === o.a));
  if (document.activeElement !== $('#ppCap')) $('#ppCap').value = phSel.dataset.cap || '';
}
function phPlace() {
  if (!phSel) return;
  const pop = $('#phPop'), ph = phSel.querySelector('.ph'); if (!ph) return;
  const r = ph.getBoundingClientRect(), pw = 268, phh = pop.offsetHeight || 400;
  let left = r.right + 30;
  if (left + pw > innerWidth - 10) left = r.left - pw - 30;
  if (left < 10) left = innerWidth - pw - 10;
  pop.style.left = Math.round(left) + 'px';
  pop.style.top = Math.round(Math.min(Math.max(66, r.top), innerHeight - phh - 12)) + 'px';
}
function phChange(fn) {
  if (!phSel) return;
  const o = phOpts(phSel); fn(o); phSel.dataset.o = PH.attrs(o);
  phRender(phSel); phSync(); syncFromEditor(); phPlace();
}
const normDeg = a => { a = ((a % 360) + 540) % 360 - 180; return a === -180 ? 180 : a; };
function phDelete() {
  if (!phSel) return;
  const fig = phSel; phSelect(null);
  const nb = fig.nextElementSibling || fig.previousElementSibling;
  fig.remove();
  if (!wy.firstElementChild) wy.innerHTML = '<p><br></p>';
  wy.focus({ preventScroll: true });
  const tgt = nb && nb.tagName !== 'FIGURE' ? nb : wy.firstElementChild;
  if (tgt && tgt.tagName !== 'FIGURE') setCaret(tgt, 0);
  syncFromEditor(true); typewriter();
}
async function phAddFiles(files) {
  files = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|gif|heic|avif|bmp)$/i.test(f.name));
  if (!files.length) return;
  if (mode !== 'write') setMode('write');
  busy(true, files.length > 1 ? `正在放进 ${files.length} 张照片…` : '正在放进照片…');
  const out = [];
  for (const f of files) { try { out.push(await PH.fromFile(f)); } catch { toast('有一张照片读不出来（可能是 HEIC 格式），换成 JPG 再试'); } }
  busy(false);
  if (!out.length) return;
  if (phReplace && phSel) { phReplace = false; phSel.dataset.id = out[0].id; phChange(o => { o.ar = out[0].ar; }); return; }
  phReplace = false;
  // 放在光标所在的那一段后面；光标在空行上就直接换成照片
  let blk = null;
  if (phRange && wy.contains(phRange.startContainer)) {
    const c = phRange.startContainer;
    blk = c === wy ? (wy.childNodes[phRange.startOffset - 1] || null) : topOf(c);
  }
  let last = null;
  for (const p of out) {
    const fig = document.createElement('figure');
    fig.className = 'lt-photo'; fig.dataset.id = p.id; fig.dataset.cap = '';
    fig.dataset.o = PH.attrs(Object.assign({}, PH.DEF, { f: PH.FRAMES[ui.phf] ? ui.phf : PH.DEF.f, ar: p.ar }));
    if (blk && blk.nodeType === 1 && blk.tagName === 'P' && !blk.textContent.replace(ZW, '').trim()) blk.replaceWith(fig);
    else if (blk && blk.parentNode === wy) blk.after(fig);
    else wy.appendChild(fig);
    phRender(fig); blk = last = fig;
  }
  let np = last.nextElementSibling;
  if (!np || np.tagName !== 'P') { np = document.createElement('p'); np.innerHTML = '<br>'; last.after(np); }
  wy.focus({ preventScroll: true }); setCaret(np, 0);
  phRange = null;
  syncFromEditor(true); typewriter();
  phSelect(last);
  last.scrollIntoView({ block: 'center', behavior: 'smooth' });
  setTimeout(phPlace, 420);
}
$('#ppFrames').innerHTML = Object.entries(PH.FRAMES).map(([k, f]) => `<button data-f="${k}">${f.n}</button>`).join('');
$('#ppFrames').addEventListener('click', e => { const b = e.target.closest('button[data-f]'); if (!b) return; ui.phf = b.dataset.f; store.set(KEY_UI, ui); phChange(o => { o.f = b.dataset.f; }); });
$('#ppW').addEventListener('input', e => phChange(o => { o.w = +e.target.value; }));
$('#ppR').addEventListener('input', e => { let v = +e.target.value; if (Math.abs(v) < 3) v = 0; phChange(o => { o.r = v; }); });
$('#ppR').addEventListener('dblclick', () => phChange(o => { o.r = 0; }));
$('#ppA').addEventListener('click', e => { const b = e.target.closest('button[data-a]'); if (b) phChange(o => { o.a = b.dataset.a; }); });
$('#ppCap').addEventListener('input', e => { if (!phSel) return; phSel.dataset.cap = e.target.value.replace(/[\]\n]/g, ' '); phRender(phSel); syncFromEditor(); });
$('#phPop').addEventListener('click', e => {
  const b = e.target.closest('button[data-pa]'); if (!b) return;
  const a = b.dataset.pa;
  if (a === 'close') phSelect(null);
  else if (a === 'del') phDelete();
  else if (a === 'replace') { phReplace = true; $('#phFile').click(); }
  else if (a === 'r0') phChange(o => { o.r = 0; });
  else if (a === 'r90' || a === 'r-90') phChange(o => { o.r = normDeg(Math.round(o.r / 90) * 90 + (a === 'r90' ? 90 : -90)); });
});
$('#phFile').addEventListener('change', e => { const fs = [...e.target.files]; e.target.value = ''; if (fs.length) phAddFiles(fs); else phReplace = false; });

// 点照片选中；拖上方圆点旋转，拖右下角圆点改大小
function phDrag(e, fig, kind) {
  e.preventDefault(); e.stopPropagation();
  const o0 = phOpts(fig), r = fig.querySelector('.ph').getBoundingClientRect();
  const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  const d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1, L = layout(cur.s);
  document.body.style.cursor = kind === 'rz' ? 'nwse-resize' : 'grabbing';
  const move = ev => {
    const o = Object.assign({}, o0);
    if (kind === 'rz') o.w = Math.max(15, Math.min(100, Math.round(o0.w * Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0)));
    else {
      let a = normDeg(Math.round(Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI + 90));
      for (const t of [-180, -90, 0, 90, 180]) if (Math.abs(a - t) < 4) a = t;
      o.r = a;
    }
    fig.dataset.o = PH.attrs(o); phRender(fig, L); phSync();
  };
  const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); document.body.style.cursor = ''; syncFromEditor(); phPlace(); };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
wy.addEventListener('pointerdown', e => {
  const fig = e.target.closest('figure.lt-photo');
  if (!fig) { if (phSel) phSelect(null); return; }
  const h = e.target.closest('.phh');
  if (h) { phSelect(fig); phDrag(e, fig, h.classList.contains('rz') ? 'rz' : 'ro'); return; }
  e.preventDefault(); phSelect(fig);
});
document.addEventListener('pointerdown', e => { if (phSel && !e.target.closest('#phPop') && !e.target.closest('#wy')) phSelect(null); });
document.addEventListener('keydown', e => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (phSel) {
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); e.stopPropagation(); phDelete(); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); phSelect(null); return; }
    if (!e.metaKey && !e.ctrlKey) phSelect(null);
    return;
  }
  // 照片下面那一段的行首按退格：先选中照片，不要一下删掉
  if (e.key === 'Backspace' && mode === 'write' && wy.contains(e.target)) {
    const sel = getSelection(); if (!sel.rangeCount || !sel.isCollapsed) return;
    const top = topOf(sel.anchorNode); if (!top || !top.previousElementSibling || top.previousElementSibling.tagName !== 'FIGURE') return;
    const r = document.createRange(); r.setStart(top, 0); r.setEnd(sel.anchorNode, sel.anchorOffset);
    if (!r.toString().replace(ZW, '')) { e.preventDefault(); e.stopPropagation(); phSelect(top.previousElementSibling); }
  }
}, true);
// 拖进照片
const deskEl = $('#desk');
deskEl.addEventListener('dragover', e => { if (mode !== 'write' || ![...(e.dataTransfer.types || [])].includes('Files')) return; e.preventDefault(); $('#writePaper').classList.add('phdrop'); });
deskEl.addEventListener('dragleave', e => { if (!deskEl.contains(e.relatedTarget)) $('#writePaper').classList.remove('phdrop'); });
deskEl.addEventListener('drop', e => {
  $('#writePaper').classList.remove('phdrop');
  if (mode !== 'write' || !e.dataTransfer.files.length) return;
  e.preventDefault();
  const r = document.caretRangeFromPoint ? document.caretRangeFromPoint(e.clientX, e.clientY) : null;
  phRange = r && wy.contains(r.startContainer) ? r : null;
  phAddFiles(e.dataTransfer.files);
});
deskEl.addEventListener('scroll', () => { if (phSel) phPlace(); }, { passive: true });
addEventListener('resize', () => { if (phSel) phPlace(); });

/* ---------- Markdown 模式 ---------- */
ed.addEventListener('input', () => {
  cur.md = ed.value; touch();
  $('#wc').textContent = countWords(cur.md);
  $('#title').placeholder = plainTitle(cur.md) || '未命名信件';
});
ed.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  const v = ed.value, p = ed.selectionStart; if (p !== ed.selectionEnd) return;
  const ls = v.lastIndexOf('\n', p - 1) + 1, line = v.slice(ls, p);
  const m = line.match(/^(\s*)([-*+]\s|(\d+)\.\s|>\s?)(.*)$/); if (!m) return;
  e.preventDefault();
  const ins = t => { if (!document.execCommand('insertText', false, t)) { ed.setRangeText(t, ed.selectionStart, ed.selectionEnd, 'end'); ed.dispatchEvent(new Event('input')); } };
  if (!m[4].trim()) { ed.setSelectionRange(ls, p); ins('\n'); return; }
  ins('\n' + m[1] + (m[3] ? (parseInt(m[3], 10) + 1) + '. ' : m[2]));
});
$('#btnCopyMd').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(cur.md); toast('已复制全部 Markdown'); }
  catch { ed.focus(); ed.select(); document.execCommand('copy'); toast('已复制全部 Markdown'); }
});
function setMode(m) {
  if (m === mode) return;
  phSelect(null);
  if (mode === 'write') syncFromEditor(true);
  mode = m;
  document.body.classList.toggle('mdmode', m === 'md');
  $$('#modeSeg button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  if (m === 'md') { ed.value = cur.md; $('#desk').scrollTop = 0; fitStage(); updateRail(); ed.focus({ preventScroll: true }); autoGrowMd(); }
  else { renderEditor(); fitStage(); wy.focus({ preventScroll: true }); typewriter(); }
}
function autoGrowMd() { ed.style.height = 'auto'; ed.style.height = Math.max(ed.scrollHeight, 500) + 'px'; }
ed.addEventListener('input', autoGrowMd);

function applySettings(changed) {
  const s = cur.s;
  if (s.photo && window.LetterPaperPhoto) {
    const F = FORMATS[s.format] || FORMATS.a4;
    LetterPaperPhoto.fit(s.photo.id, F.w / F.h).then(ch => { if (ch) applyWritePaper(); });
  }
  if (!changed || changed === 'font') { fontsReady = loadFont(s.font); const tf = fontById(s.font); $('#title').style.fontFamily = tf.stack; $('#title').style.fontSize = Math.round(16 * (tf.scale || 1)) + 'px'; }
  applyWritePaper();
  if (changed === 'para') { renderEditor(); }
  fontsReady.then(() => { applyWritePaper(); });
  syncPanel();
}

/* ---------- 设置面板 ---------- */
function textureSwatch(color, mat, extra = '') {
  const M = LetterTextures.MATERIALS[mat] || LetterTextures.MATERIALS.smooth;
  return `background-color:${color};background-image:url(&quot;${LetterTextures.textureURL(mat)}&quot;);background-size:${Math.round(M.size * .6)}px;${extra}`;
}
function buildPanel() {
  let lastG = '';
  $('#papers').innerHTML = PRESETS.map(p => {
    const head = p.g !== lastG ? `<div class="pg">${(lastG = p.g)}</div>` : '';
    const rl = p.rule === 'none' ? '' : p.rule === 'grid' ? `,linear-gradient(${hexA('#2b4c8c', .12)} 1px,transparent 1px),linear-gradient(90deg,${hexA('#2b4c8c', .12)} 1px,transparent 1px)` : p.rule === 'dots' ? `,radial-gradient(circle at 1px 1px,${hexA('#2b4c8c', .3)} 1px,transparent 1.4px)` : `,linear-gradient(transparent 9px,${p.rule === 'red' ? 'rgba(196,66,44,.45)' : hexA(isDark(p.c) ? '#ffffff' : '#2b4c8c', .2)} 9px,transparent 10px)`;
    const st = `background-color:${p.c};background-image:url(&quot;${LetterTextures.textureURL(p.mat)}&quot;)${rl};background-size:${Math.round((LetterTextures.MATERIALS[p.mat].size) * .6)}px${p.rule !== 'none' ? ',10px 10px' + (p.rule === 'grid' ? ',10px 10px' : '') : ''}`;
    return head + `<button data-v="${p.id}"><div class="sw" style="${st}"></div>${p.n}</button>`;
  }).join('');
  $('#paperColors').innerHTML = PAPER_COLORS.map(c => `<button data-c="${c}" style="background:${c}" title="${c}"></button>`).join('') + `<label class="pick" title="自选颜色"><input type="color" id="paperPick"><span>自选</span></label>`;
  $('#rules').innerHTML = RULES.map(([k, n]) => `<button data-v="${k}">${n}</button>`).join('');
  // 装饰
  $('#decors').innerHTML = Object.entries(LetterDecor.DECORS).map(([k, D]) => {
    const d = LetterDecor.decorFor(k, 420, 560, 44, false, '#f6f0e1');
    const bg = d.layers.map(l => l.img).join(',');
    const sz = d.layers.map(l => `${typeof l.w === 'number' ? (l.w / 420 * 100).toFixed(1) + '%' : l.w} ${typeof l.h === 'number' ? (l.h / 560 * 100).toFixed(1) + '%' : l.h}`).join(',');
    const ps = d.layers.map(l => /px/.test(l.pos) ? l.pos.replace(/([\d.]+)px/g, (_, n) => (n / 420 * 100).toFixed(1) + '%') : l.pos).join(',');
    return `<button data-v="${k}"><div class="sw" style="${bg ? `background-image:${bg};background-size:${sz};background-position:${ps}`.replace(/"/g, '&quot;') : ''}"></div>${D.n}</button>`;
  }).join('');
  // 字头
  // 字头分两列：左边带光，右边不带光；「不显示」放最后
  const hbtn = ([k, H]) => `<button data-v="${k}" title="${H.artist || ''}">${LetterHeads.preview(k)}${H.n}${H.artist ? `<em>${H.artist}</em>` : ''}</button>`;
  const HE = Object.entries(LetterHeads.HEADS);
  $('#heads').innerHTML = `<div class="hcol"><div class="hct">带光</div>${HE.filter(([k, H]) => H.light).map(hbtn).join('')}</div>`
    + `<div class="hcol"><div class="hct">不带光</div>${HE.filter(([k, H]) => H.rail && !H.light).map(hbtn).join('')}</div>`
    + `<div class="hnone">${HE.filter(([k, H]) => !H.rail).map(hbtn).join('')}</div>`;
  $('#heads').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.head = b.dataset.v; setUI(); wy.focus(); updateRail(); });
  $('#segSound').innerHTML = `<button data-v="off">关</button>` + Object.entries(LetterSound.PROFILES).map(([k, P]) => `<button data-v="${k}">${P.n}</button>`).join('');
  $('#segSound').addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; ui.sound = b.dataset.v; setUI(); LetterSound.play('key'); });
  $('#vol').addEventListener('input', e => { ui.vol = +e.target.value; setUI(); });
  $('#vol').addEventListener('change', () => LetterSound.play('key'));
  renderFontGrid();
  let fg = '';
  $('#formats').innerHTML = Object.entries(FORMATS).map(([k, F]) => {
    // 图标按真实大小等比缩：A4 最大，便签、书签看得出小
    const sc = 34 / 1123, w = Math.max(7, Math.round(F.w * sc)), h = Math.max(7, Math.round(F.h * sc));
    const head = F.g !== fg ? `<div class="fg">${fg = F.g}</div>` : '';
    return `${head}<button data-v="${k}" title="${F.n}（${Math.round(F.w / 3.78)}×${Math.round(F.h / 3.78)} mm）"><i style="width:${w}px;height:${h}px"></i>${F.n}</button>`;
  }).join('');
  $('#inks').innerHTML = INKS.map(i => `<button data-c="${i.c}" title="${i.n}" style="background:${i.c}"></button>`).join('') + `<label class="pick" title="自选墨色"><input type="color" id="inkPick"><span>自选</span></label>`;

  const bind = (sel, key) => $(sel).addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    cur.s[key] = b.dataset.v; touch(); applySettings(key);
  });
  bind('#decors', 'decor'); bind('#formats', 'format'); bind('#fonts', 'font');
  $('#fonts').addEventListener('click', e => {
    if (!e.target.closest('.lfadd')) return;
    openLocalFonts();
  });
  $('.lftop').addEventListener('click', () => openLocalFonts());
  function openLocalFonts() {
    LocalFonts.openManager({ onAdd: f => { cur.s.font = 'local-' + f.id; touch(); applySettings('font'); syncPanel(); } });
  }
  document.addEventListener('click', e => { if (e.target.closest('#tsPop .lfadd2')) { e.preventDefault(); $('.tswrap') && $('.tswrap').classList.remove('open'); LocalFonts.openManager(); } });
  LocalFonts.onChange(syncLocalFonts);
  LocalFonts.init();
  bind('#segMargin', 'margin'); bind('#segAlign', 'align'); bind('#segPara', 'para'); bind('#rules', 'rule');
  $('#papers').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    const p = PRESETS.find(x => x.id === b.dataset.v);
    Object.assign(cur.s, { paper: p.id, paperColor: p.c, material: p.mat, rule: p.rule, orn: p.orn || '' }); if (p.ink) cur.s.ink = p.ink;
    delete cur.s.photo;
    if (p.decor) cur.s.decor = p.decor;
    if (p.landscape) { const F = FORMATS[cur.s.format]; if (F && F.h > F.w) cur.s.format = 'a5l'; }
    if (p.rule === 'gaozhi') cur.s.align = 'left';
    fixInk(); touch(); applySettings('paper');
  });
  $('#materials').addEventListener('click', e => {
    const b = e.target.closest('button[data-v]'); if (!b) return;
    cur.s.material = b.dataset.v; cur.s.paper = ''; touch(); applySettings('paper');
  });
  const setPaperColor = c => { cur.s.paperColor = c; cur.s.paper = ''; fixInk(); touch(); applySettings('paper'); };
  $('#paperColors').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) setPaperColor(b.dataset.c); });
  $('#paperPick').addEventListener('input', e => setPaperColor(e.target.value));
  // 照片纸
  const ppAspect = () => { const F = FORMATS[cur.s.format] || FORMATS.a4; return F.w / F.h; };
  $('#ppUpload').addEventListener('click', async () => {
    const id = await LetterPaperPhoto.pick(ppAspect()); if (!id) return;
    cur.s.photo = { id, op: (cur.s.photo && cur.s.photo.op) || .6 }; cur.s.paper = ''; touch(); applySettings('paper');
  });
  $('#ppCrop').addEventListener('click', async () => { if (cur.s.photo && await LetterPaperPhoto.recrop(cur.s.photo.id, ppAspect())) { touch(); applySettings('paper'); } });
  $('#ppRemove').addEventListener('click', () => { delete cur.s.photo; touch(); applySettings('paper'); });
  const setPpOp = v => { if (!cur.s.photo) return; cur.s.photo.op = Math.round(Math.max(.05, Math.min(1, v)) * 100) / 100; touch(); applySettings('paper'); };
  $('#ppOp').addEventListener('input', e => setPpOp(+e.target.value));
  $('#ppMinus').addEventListener('click', () => setPpOp((cur.s.photo ? cur.s.photo.op : .6) - .05));
  $('#ppPlus').addEventListener('click', () => setPpOp((cur.s.photo ? cur.s.photo.op : .6) + .05));
  LetterPaperPhoto.ready.then(() => {
    LetterPaperPhoto.gc(new Set(docs.map(d => d.s && d.s.photo && d.s.photo.id).filter(Boolean)));
    if (cur.s.photo) applySettings('paper');
  });
  const setInk = c => { cur.s.ink = c; touch(); applySettings('ink'); };
  $('#inks').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (b) setInk(b.dataset.c); });
  $('#inkPick').addEventListener('input', e => setInk(e.target.value));
  $('#size').addEventListener('input', e => { cur.s.size = +e.target.value; touch(); applySettings('size'); });
  // 格式栏里的字号：A− / A+，每次 1px，和左栏滑杆同步
  const bumpSize = d => { const v = Math.max(10, Math.min(32, (cur.s.size || 16) + d)); if (v === cur.s.size) return; cur.s.size = v; touch(); applySettings('size'); typewriter(); };
  $('#tbSizeBox').addEventListener('mousedown', e => e.preventDefault());
  $('#tbSizeBox').addEventListener('click', e => { const b = e.target.closest('button[data-sz]'); if (b) bumpSize(+b.dataset.sz); });
  window.__bumpSize = bumpSize;
  $('#lh').addEventListener('input', e => { cur.s.lh = +e.target.value; touch(); applySettings('lh'); });
  // 做旧：三个拉杆分别调浓淡不均、风蚀痕、缺墨
  ['m', 'w', 'd'].forEach(k => $('#aged' + k.toUpperCase()).addEventListener('input', e => {
    const A = LetterAged.norm(cur.s.aged); A[k] = +e.target.value; cur.s.aged = A; touch(); applySettings('aged');
  }));
  // 阳光
  const sunS = () => (cur.s.sun = Object.assign({ on: false, dir: 315, temp: .2, w: 60, k: 1, neon: 0 }, cur.s.sun || {}));
  $('#sunOn').addEventListener('change', e => { sunS().on = e.target.checked; touch(); applySettings('sun'); syncPanel(); });
  [['sunDir', 'dir'], ['sunTemp', 'temp'], ['sunW', 'w'], ['sunK', 'k'], ['sunNeon', 'neon']].forEach(([id, k]) => $('#' + id).addEventListener('input', e => {
    const S = sunS(); S[k] = +e.target.value; S.on = true; $('#sunOn').checked = true; touch(); applySettings('sun'); syncSun();
  }));
  $('#agedOff').addEventListener('click', () => { cur.s.aged = { m: 0, w: 0, d: 0 }; touch(); applySettings('aged'); syncPanel(); });
  $('#pno').addEventListener('change', e => { cur.s.pno = e.target.checked; touch(); applySettings('pno'); });
}
/** 深色纸配浅色墨、浅色纸配深色墨 */
function fixInk() {
  const s = cur.s;
  if (isDark(s.paperColor) && isDark(s.ink)) s.ink = '#f1ece0';
  else if (!isDark(s.paperColor) && lum(s.ink) > .5) s.ink = '#2b4c8c';
  else if (!isDark(s.paperColor) && lum(s.ink) > .6) s.ink = '#2b4c8c';
}
function syncSun() {
  const S = Object.assign({ on: false, dir: 315, temp: .2, w: 60, k: 1, neon: 0 }, cur.s.sun || {});
  $('#sunOn').checked = !!S.on; $('#sunBox').classList.toggle('off', !S.on);
  $('#sunDir').value = S.dir; $('#sunTemp').value = S.temp; $('#sunW').value = S.w;
  const dirName = d => t(['上', '右上', '右', '右下', '下', '左下', '左', '左上'][Math.round(((d % 360) + 360) % 360 / 45) % 8]);
  $('#vSunDir').textContent = Math.round(S.dir) + '° ' + dirName(S.dir);
  $('#vSunTemp').textContent = t(S.temp < .34 ? '暖' : S.temp > .66 ? '冷' : '中性');
  $('#vSunW').textContent = Math.round(S.w) + '°';
  $('#sunK').value = S.k; $('#vSunK').textContent = Math.round(S.k * 100) + '%';
  $('#sunNeon').value = S.neon;
  const NEON = [[15, '红'], [38, '橙'], [60, '黄'], [100, '黄绿'], [145, '绿'], [180, '青'], [205, '天蓝'], [235, '蓝'], [270, '紫'], [300, '品红'], [335, '玫红'], [361, '红']];
  if (S.neon > 0) { const c = hsl2rgb(S.neon, 1, .58); $('#vSunNeon').innerHTML = `<i style="background:rgb(${c});box-shadow:0 0 6px rgb(${c})"></i>${t(NEON.find(n => S.neon < n[0])[1])}`; }
  else $('#vSunNeon').textContent = t('关');
  $('#sunTemp').closest('.agedRow').classList.toggle('dim', S.neon > 0);
  $('#vSun').textContent = S.on ? '' : t('关');
}
function syncPanel() {
  const s = cur.s;
  syncSun();
  requestAnimationFrame(() => typeof paintRanges === 'function' && paintRanges());
  const hasPP = !!(s.photo && LetterPaperPhoto.url(s.photo.id));
  $('#photoPaper').classList.toggle('has', hasPP);
  $('#ppUpload').textContent = hasPP ? '换一张' : '上传照片';
  $('#vPpOp').textContent = hasPP ? Math.round(s.photo.op * 100) + '%' : '';
  if (hasPP) $('#ppOp').value = s.photo.op;
  $('#ppThumb').style.backgroundImage = hasPP ? `url("${LetterPaperPhoto.url(s.photo.id)}")` : '';
  const on = (sel, v) => $$(sel + ' button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === String(v)));
  on('#papers', s.paper); on('#formats', s.format); on('#fonts', s.font); on('#decors', s.decor || 'none'); on('#rules', s.rule);
  on('#segMargin', s.margin); on('#segAlign', s.align); on('#segPara', s.para);
  $$('#paperColors button').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === s.paperColor.toLowerCase()));
  $$('#inks button').forEach(b => b.classList.toggle('on', b.dataset.c.toLowerCase() === s.ink.toLowerCase()));
  { const ik = INKS.find(i => i.c.toLowerCase() === s.ink.toLowerCase()); if ($('#vInk')) $('#vInk').textContent = ik ? ik.n : '自选'; }
  $('#paperPick').value = s.paperColor; $('#inkPick').value = s.ink;
  $('#materials').innerHTML = Object.entries(LetterTextures.MATERIALS).filter(([k, M]) => !M.hidden).map(([k, M]) => `<button data-v="${k}" class="${k === s.material ? 'on' : ''}"><div class="sw" style="${textureSwatch(s.paperColor, k)}"></div>${M.n}</button>`).join('');
  $('#size').value = s.size; $('#vSize').textContent = s.size + ' px';
  if ($('#tbSize')) $('#tbSize').textContent = s.size;
  $('#lh').value = s.lh; $('#vLh').textContent = (+s.lh).toFixed(2);
  { const A = LetterAged.norm(s.aged), pc = v => v > 0 ? Math.round(v * 100) + '%' : '关';
    ['m', 'w', 'd'].forEach(k => { $('#aged' + k.toUpperCase()).value = A[k]; $('#vAged' + k.toUpperCase()).textContent = pc(A[k]); });
    $('#vAged').textContent = LetterAged.on(A) ? '' : '关'; $('#agedOff').hidden = !LetterAged.on(A); }
  $('#pno').checked = !!s.pno;
}

/* ---------- 信件夹 ---------- */
function renderDocs() {
  const list = docs.slice().sort((a, b) => b.updated - a.updated);
  $('#docCount').textContent = list.length + ' 封';
  $('#docs').innerHTML = list.map(d => {
    const snip = d.md.replace(PH_LINE, ' ').replace(/^\s*#.*$/m, '').replace(/[#>*_~=`\\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
    return `<div class="it${d.id === cur.id ? ' on' : ''}" data-id="${d.id}"><b>${esc(docTitle(d))}</b><p>${esc(snip) || t('（空白）')}</p><time>${fmtDate(d.updated)}</time><button class="x" data-del="${d.id}" title="删除">×</button></div>`;
  }).join('');
}
function openDoc(d) {
  if (cur && mode === 'write') syncFromEditor(true);
  cur = d; d.s = normalizeS(d.s); store.set(KEY_CUR, d.id);
  $('#title').value = d.title || '';
  $('#title').placeholder = plainTitle(d.md) || '未命名信件';
  syncTitleBox();
  $('#wc').textContent = countWords(d.md);
  fontsReady = loadFont(d.s.font);
  if (mode === 'md') { ed.value = d.md; autoGrowMd(); } else renderEditor();
  applySettings('open');
  renderDocs();
  if (typeof fsUI === 'function' && $('#fsBox')) fsUI();
}
$('#docs').addEventListener('click', e => {
  const del = e.target.closest('[data-del]');
  if (del) {
    e.stopPropagation();
    const d = docs.find(x => x.id === del.dataset.del); if (!d) return;
    if (!confirm(`删除「${docTitle(d)}」？删除后无法恢复。`)) return;
    docs = docs.filter(x => x !== d);
    if (!docs.length) docs.push(newDoc('', cur.s));
    if (d === cur) { cur = null; openDoc(docs.slice().sort((a, b) => b.updated - a.updated)[0]); }
    saveDocs(); renderDocs(); return;
  }
  const it = e.target.closest('.it'); if (!it) return;
  const d = docs.find(x => x.id === it.dataset.id); if (d && d !== cur) openDoc(d);
});

/* ====================================================================
   保存文件夹：Ctrl/⌘+S 把信存成 .md（照片放在 images/ 里），之后自动同步
   ==================================================================== */
const FS_OK = 'showDirectoryPicker' in window;
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
const MOD = IS_MAC ? '⌘' : 'Ctrl+';
let dirH = null, fsChain = Promise.resolve(), fsT = 0, fsNeedPerm = false;
const fsDB = (() => {
  const open = () => new Promise(res => { try { const r = indexedDB.open('letter-fs', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => res(null); } catch { res(null); } });
  const p = open();
  const run = (mode, fn) => p.then(db => new Promise(res => { if (!db) return res(null); try { const t = db.transaction('kv', mode), q = fn(t.objectStore('kv')); t.oncomplete = () => res(q && q.result); t.onerror = () => res(null); } catch { res(null); } }));
  return { get: k => run('readonly', st => st.get(k)), set: (k, v) => run('readwrite', st => st.put(v, k)), del: k => run('readwrite', st => st.delete(k)) };
})();
function fsUI(state) {
  const box = $('#fsBox'); box.classList.toggle('on', !!dirH);
  $('#fsName').textContent = dirH ? '保存文件夹：' + dirH.name : (FS_OK ? '还没设保存文件夹' : '这个浏览器不能直接存文件夹');
  $('#fsHint').textContent = state || (dirH ? (fsNeedPerm ? `按 ${MOD}S 重新允许写入` : (cur && cur.file ? cur.file : `按 ${MOD}S 存成 .md`)) : (FS_OK ? '设好后，信会存成 .md 文件' : `${MOD}S 会下载 .md 文件`));
  $('#btnFolder').textContent = dirH ? '更改' : '选择';
  $('#btnFolder').style.display = FS_OK ? '' : 'none';
}
async function fsPerm(ask) {
  if (!dirH) return false;
  const o = { mode: 'readwrite' };
  try {
    if (await dirH.queryPermission(o) === 'granted') { fsNeedPerm = false; return true; }
    if (!ask) { fsNeedPerm = true; return false; }
    const ok = await dirH.requestPermission(o) === 'granted'; fsNeedPerm = !ok; return ok;
  } catch { return false; }
}
async function fsPick() {
  try {
    const h = await window.showDirectoryPicker({ id: 'letter', mode: 'readwrite', startIn: 'documents' });
    dirH = h; fsNeedPerm = false; await fsDB.set('dir', h);
    // 换了文件夹：每封信重新起文件名
    docs.forEach(d => { delete d.file; }); saveDocs();
    fsUI(); toast(`保存文件夹设为「${h.name}」`); return true;
  } catch (e) { if (e && e.name !== 'AbortError') toast('没能打开这个文件夹：' + (e.message || e)); return false; }
}
const safeName = t => (t || '').replace(/[\\/:*?"<>|#^\[\]\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50);
async function fsExists(dir, name) { try { await dir.getFileHandle(name); return true; } catch { return false; } }
async function fsFileName(d) {
  const dt = new Date(d.created || Date.now()), p = n => String(n).padStart(2, '0');
  const base = (safeName(docTitle(d)) || t('信')) + ` ${dt.getFullYear()}-${p(dt.getMonth() + 1)}-${p(dt.getDate())}`;
  // V6.3：文件名跟着标题走。自动起的名字，标题改了就换名（写好新文件后删掉旧的）；导入进来的文件名不动
  if (d.file) {
    if (d.fileAuto === false || !('fileAuto' in d) && !d.fileAutoNew) return d.file;
    if (d.file.replace(/( \(\d+\))?\.md$/, '') === base) return d.file;
    d.fileOld = d.file;
  }
  let name = base + '.md', i = 2;
  while (docs.some(x => x !== d && x.file === name) || await fsExists(dirH, name)) name = `${base} (${i++}).md`;
  d.file = name; d.fileAuto = true; saveDocs(); return name;
}
async function fsMd(d) {
  let md = d.md;   // V6.3：顶栏标题只用于文件名，不再塞进信的正文
  const ids = [...new Set((md.match(/\]\(img:([\w-]+)/g) || []).map(x => x.slice(6)))];
  if (ids.length) {
    const imgDir = await dirH.getDirectoryHandle('images', { create: true });
    for (const id of ids) {
      const r = PH.get(id); if (!r) continue;
      const ext = (r.src.match(/^data:image\/(\w+)/) || [, 'jpg'])[1].replace('jpeg', 'jpg');
      const fname = `${id}.${ext}`;
      if (!(await fsExists(imgDir, fname))) { const fh = await imgDir.getFileHandle(fname, { create: true }), w = await fh.createWritable(); await w.write(await (await fetch(r.src)).blob()); await w.close(); }
      md = md.split(`](img:${id}`).join(`](images/${fname}`);
    }
  }
  return md;
}
function fsWrite(d, ask) {
  fsChain = fsChain.then(async () => {
    if (!dirH || !(await fsPerm(ask))) { fsUI(); return false; }
    const name = await fsFileName(d), text = await fsMd(d);
    const fh = await dirH.getFileHandle(name, { create: true }), w = await fh.createWritable();
    await w.write(text); await w.close();
    if (d.fileOld && d.fileOld !== name) { try { await dirH.removeEntry(d.fileOld); } catch {} }
    delete d.fileOld;
    if (d === cur) { $('#saveState').textContent = '已存到文件夹'; fsUI(name); fileDirty = false; }
    return true;
  }).catch(e => { console.error(e); toast('存进文件夹失败：' + (e.message || e)); return false; });
  return fsChain;
}
/** 写字时自动同步到文件夹（已经允许写入时） */
function fsAuto() { if (!dirH || !cur || !cur.md.trim()) return; clearTimeout(fsT); const d = cur; fsT = setTimeout(() => fsWrite(d, false), 1500); }
async function saveNow() {
  if (mode === 'write') syncFromEditor(true);
  saveDocs();
  if (!FS_OK) { window.LetterExport && LetterExport.run('md'); return; }
  if (!dirH && !(await fsPick())) return;
  if (await fsWrite(cur, true)) toast(`已存到「${dirH.name}」/ ${cur.file}`);
  else if (fsNeedPerm) toast('没有得到写入这个文件夹的许可');
}
/** 导入：把 .md 里的 images/xxx 换回照片库里的照片 */
async function fsResolveImages(md) {
  const re = /\]\(images\/([\w-]+)\.(jpg|jpeg|png|webp|gif)/g, list = [...md.matchAll(re)];
  for (const [m, id, ext] of list) {
    if (PH.get(id)) { md = md.split(m).join('](img:' + id); continue; }
    if (!dirH || !(await fsPerm(false))) continue;
    try { const f = await (await (await dirH.getDirectoryHandle('images')).getFileHandle(`${id}.${ext}`)).getFile(); const r = await PH.fromFile(f); md = md.split(m).join('](img:' + r.id); } catch {}
  }
  return md;
}
async function importText(text, name, file) {
  text = text.replace(/\r\n?/g, '\n');
  if (/!\[[^\]\n]*\]\(data:image\//.test(text)) { busy(true, '正在收进照片…'); text = await LetterPhotos.absorb(text); busy(false); }
  text = await fsResolveImages(text);
  // 第一行是 # 标题：拿来当信的标题
  let title = name.replace(/\.(md|markdown|txt)$/i, '').replace(/\s\d{4}-\d\d-\d\d( \(\d+\))?$/, '');
  if (/^\s*#\s+\S/.test(text)) title = '';   // 正文第一行就是大标题：标题跟着它走，正文原样保留
  const old = file && docs.find(x => x.file === file);
  if (old) { old.md = text; old.title = title; old.updated = Date.now(); saveDocs(); openDoc(old); toast(`已从文件夹重新读入「${title}」`); return; }
  const d = newDoc(text, cur.s); d.title = title; if (file) { d.file = file; d.fileAuto = false; }
  docs.push(d); saveDocs(); openDoc(d); toast(`已导入「${d.title}」`);
}
async function importNow() {
  if (FS_OK && window.showOpenFilePicker) {
    try {
      const [fh] = await window.showOpenFilePicker({ id: 'letter-open', startIn: dirH || 'documents', types: [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown', '.txt'] } }] });
      const f = await fh.getFile();
      let inDir = null; try { const path = dirH && await dirH.resolve(fh); if (path && path.length === 1) inDir = path[0]; } catch {}
      return importText(await f.text(), f.name, inDir);
    } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  $('#fileIn').click();
}
function newLetter() {
  const d = newDoc('', cur.s); docs.push(d); saveDocs(); openDoc(d); setMode('write'); wy.focus();
  toast(dirH ? `新的一页。写了字就会自动存进「${dirH.name}」。` : '新的一页。纸张和字体沿用上一封信的设置。');
}
$('#btnFolder').addEventListener('click', async () => { if (await fsPick() && cur.md.trim()) fsWrite(cur, true); });
fsDB.get('dir').then(async h => { if (h && h.kind === 'directory') { dirH = h; await fsPerm(false); } fsUI(); });
$('#btnNew').addEventListener('click', newLetter);
$('#btnImport').addEventListener('click', importNow);
$('#fileIn').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  importText(await f.text(), f.name, null);
});
// 标题（V6.3）：顶栏标题是这封信的名字（文件名、信件夹、导出都用它），纸上的内容归纸上自己；
// 空着时自动取纸上第一行，框里标「自动」。点进去会把自动标题填好并全选，直接打字就是新标题。
let titleAutoFill = '';
function syncTitleBox() {
  const tb = $('.doc .tbox'), auto = !(cur && (cur.title || '').trim());
  tb.classList.toggle('auto', auto);
}
$('#title').addEventListener('focus', e => {
  if (!e.target.value.trim()) { titleAutoFill = plainTitle(cur.md) || ''; if (titleAutoFill) { e.target.value = titleAutoFill; requestAnimationFrame(() => e.target.select()); } }
});
$('#title').addEventListener('input', e => { titleAutoFill = ''; cur.title = e.target.value.trim(); touch(); syncTitleBox(); });
$('#title').addEventListener('change', () => { if (typeof fsAuto === 'function') fsAuto(); });
$('#title').addEventListener('blur', e => {
  if (titleAutoFill && e.target.value === titleAutoFill) e.target.value = '';   // 没改就还是「自动」
  titleAutoFill = ''; syncTitleBox();
});
$('#title').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); wy.focus(); } if (e.key === 'Escape') { e.target.blur(); } });

/* ---------- 打字机：光标行停在屏幕中间，导轨和字头跟着光标 ---------- */
function caretInfo() {
  const L = layout(cur.s);
  const sel = getSelection();
  if (!sel.rangeCount || !wy.contains(sel.anchorNode)) return null;
  const r0 = sel.getRangeAt(0), node = r0.endContainer, off = r0.endOffset;
  const rectOf = (n, a, b) => { const r = document.createRange(); r.setStart(n, a); r.setEnd(n, b); const rs = [...r.getClientRects()].filter(x => x.width || x.height); return rs; };
  let rect = null;
  if (node.nodeType === 3) {
    const t = node.data;
    // 光标在文字节点开头时，前一个字在前一个文字节点里
    let pn = node, po = off;
    if (off === 0 && node.previousSibling && node.previousSibling.nodeType === 3 && node.previousSibling.data.length) { pn = node.previousSibling; po = pn.data.length; }
    const prev = pn.data[po - 1], next = t[off];
    if (prev === '\n' || off === 0) {
      // 光标在一行的开头（刚按过回车）：用下一个字的位置；新的一行还没有字时，就是上一行往下一行
      if (next && next !== '\n') { const rs = rectOf(node, off, off + 1); if (rs[0]) rect = { left: rs[0].left, top: rs[0].top, height: rs[0].height }; }
      else if (prev === '\n') {
        const rs = rectOf(pn, po - 1, po), b = blockOf(node);
        if (rs.length) {
          const last = rs[rs.length - 1], br = b ? b.getBoundingClientRect() : last;
          rect = { left: br.left, top: last.top + L.lh * scale, height: last.height };
        }
      }
    }
  }
  if (!rect) {
    const r = r0.cloneRange(); r.collapse(false);
    const rs = [...r.getClientRects()];
    if (rs.length && (rs[0].width || rs[0].height)) rect = rs[rs.length - 1];
  }
  if (!rect) {
    const b = blockOf(sel.anchorNode) || (sel.anchorNode.nodeType === 1 ? sel.anchorNode : null);
    if (!b || b === wy) return null;
    const br = b.getBoundingClientRect(), cs = getComputedStyle(b);
    rect = { left: br.left + (parseFloat(cs.textIndent) || 0) * scale + (parseFloat(cs.paddingLeft) || 0) * scale, top: br.top, height: L.lh * scale };
  }
  let mid = rect.top + rect.height / 2;
  // 硬规则：字头永远不能跑到光标上面。另外两种算法各算一次，取最靠下的那个
  const lhs = L.lh * scale;
  // ① 浏览器自己的光标位置
  try {
    const rr = r0.cloneRange(); rr.collapse(false);
    const ns = [...rr.getClientRects()].filter(x => x.width || x.height);
    if (ns.length) mid = Math.max(mid, ns[ns.length - 1].top + ns[ns.length - 1].height / 2);
  } catch {}
  // ② 光标在这一段的最后（后面没有字、也没有换行）：一定是这一段的最后一行
  const blk = blockOf(node);
  if (blk && blk !== wy && blk.tagName !== 'FIGURE') {
    try {
      const post = document.createRange(); post.setStart(node, off); post.setEnd(blk, blk.childNodes.length);
      const frag = post.cloneContents(), brs = frag.querySelectorAll('br').length;
      const tailBr = blk.lastChild && blk.lastChild.nodeName === 'BR' ? 1 : 0;
      const txt = post.toString().replace(ZW, '').replace(/\n$/, '');
      if (!txt && brs <= tailBr) {
        const br = blk.getBoundingClientRect(), pb = (parseFloat(getComputedStyle(blk).paddingBottom) || 0) * scale;
        mid = Math.max(mid, br.bottom - pb - lhs / 2);
      }
    } catch {}
  }
  const bottom = mid + lhs / 2;
  // 光标这一行下面还有没有字
  const last = wy.lastElementChild, lb = last ? last.getBoundingClientRect().bottom : 0;
  const below = lb > bottom + L.lh * scale * .5;
  return { x: rect.left, mid, bottom, L, below };
}
let twRaf = 0;
function typewriter() {
  if (mode !== 'write') return;
  cancelAnimationFrame(twRaf);
  twRaf = requestAnimationFrame(() => {
    const c = caretInfo();
    if (c && ui.tw && document.activeElement === wy) {
      const desk = $('#desk'), dr = desk.getBoundingClientRect();
      const delta = (c.mid - dr.top) - desk.clientHeight * .42;
      if (Math.abs(delta) > 2) desk.scrollTop += delta;
    }
    updateRail();
  });
}
let bellLine = -1, soundArmed = false;
/** 格式栏固定停在底部状态栏上方、桌面正中，不再跟着光标跑（V5.9.5）。打字时自动变淡，鼠标移上去或选中文字时清晰 */
function placeToolbar() {
  const tb = $('.toolbar');
  if (mode !== 'write' || document.body.classList.contains('zen')) { tb.classList.remove('float', 'dock'); tb.style.top = tb.style.left = tb.style.maxWidth = ''; return; }
  const d = $('#desk').getBoundingClientRect(), st = $('#status').getBoundingClientRect(), h = tb.offsetHeight || 40;
  const bottomEdge = st.height ? st.top : innerHeight - 14;
  const top = Math.round(bottomEdge - h - 10), left = Math.round(d.left + d.width / 2), mw = Math.round(d.width - 16);
  tb.classList.add('float', 'dock');
  if (tb.style.top !== top + 'px') tb.style.top = top + 'px';
  if (tb.style.left !== left + 'px') tb.style.left = left + 'px';
  if (tb.style.maxWidth !== mw + 'px') tb.style.maxWidth = mw + 'px';
}
function updateRail() {
  if (!window.LetterHeads || !cur) return;
  placeToolbar();
  if (mode !== 'write' || ui.head === 'none') { LetterHeads.place(0, 0, 0, 0, false); return; }
  const c = caretInfo(), d = $('#desk').getBoundingClientRect();
  if (!c) { LetterHeads.place(0, 0, 0, 0, false); return; }
  const vis = c.bottom > d.top + 20 && c.bottom < d.bottom - 60;
  // V6.3.2：左右对称——左边滚轮离桌面左边缘的空隙 = 右边滚轮离翻页齿条（或桌面右边缘）的空隙
  const pOn = document.getElementById('platen').classList.contains('on'), GAPX = pOn ? 16 : 14, RES = pOn ? 40 : 0;
  LetterHeads.place(c.x, c.bottom, d.left + GAPX, d.width - RES - 2 * GAPX, vis);
  const pr = $('#writePaper').getBoundingClientRect();
  placeToolbar();
  const relX = (c.x - pr.left) / scale - c.L.m, line = Math.round((c.mid - pr.top) / scale / c.L.lh);
  if (relX > c.L.cw * .9 && bellLine !== line) { bellLine = line; if (soundArmed) LetterSound.play('bell'); }
}
function keySound(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = e.key; let what = null;
  if (k === 'Enter') what = 'enter';
  else if (k === 'Backspace' || k === 'Delete') what = 'back';
  else if (k === ' ') what = 'space';
  else if (k.length === 1 || k === 'Process' || e.isComposing || e.keyCode === 229) what = 'key';
  if (!what) return;
  soundArmed = true; lastKeySnd = performance.now(); LetterSound.play(what);
  if (what !== 'back' && e.currentTarget === wy) LetterHeads.strike();
  setTimeout(() => { soundArmed = false; }, 300);
}
wy.addEventListener('keydown', keySound); ed.addEventListener('keydown', keySound);
// 备用：有些环境（如 Windows 桌面版的 WebView2 + 中文输入法）打拼音时不发 keydown，
// 就在输入法更新、或文字真的输入进来时补一声；keydown 已经响过就不重复
let lastKeySnd = 0;
function fallbackSound(el) {
  if (performance.now() - lastKeySnd < 80) return;
  lastKeySnd = performance.now(); LetterSound.play('key');
  if (el === wy) LetterHeads.strike();
}
[wy, ed].forEach(el => {
  el.addEventListener('compositionupdate', () => fallbackSound(el));
  el.addEventListener('input', e => { if (/^insert(Text|CompositionText|FromComposition)/.test(e.inputType || '')) fallbackSound(el); });
});
// 声音解锁：点一下页面也算，不只靠按键
document.addEventListener('pointerdown', () => LetterSound.init(), { passive: true });
wy.addEventListener('compositionstart', () => LetterSound.init());
['click', 'keyup', 'focus'].forEach(ev => wy.addEventListener(ev, () => typewriter()));
// 保险：文字一变就重新对位；光标在信里时每 0.2 秒自己核对一次，字头永远跟在光标下面
wy.addEventListener('input', () => typewriter());
let railKey = '';
setInterval(() => {
  if (mode !== 'write' || document.activeElement !== wy || document.hidden) return;
  const sel = getSelection(); if (!sel.rangeCount) return;
  const c = caretInfo(); if (!c) return;
  const k = Math.round(c.x) + ',' + Math.round(c.bottom);
  const rail = document.getElementById('rail');
  const off = rail && rail.classList.contains('show') ? Math.abs(rail.getBoundingClientRect().top - c.bottom) > 2 : false;
  if (k !== railKey || off) { railKey = k; updateRail(); }
}, 200);
wy.addEventListener('blur', () => setTimeout(updateRail, 0));
document.addEventListener('selectionchange', () => { const _s = getSelection(); document.body.classList.toggle('selecting', !_s.isCollapsed && (wy.contains(_s.anchorNode) || document.activeElement === ed && ed.selectionStart !== ed.selectionEnd)); if (mode === 'write' && wy.contains(getSelection().anchorNode)) { cancelAnimationFrame(twRaf); twRaf = requestAnimationFrame(updateRail); } });
$('#desk').addEventListener('scroll', () => { if (mode === 'write') requestAnimationFrame(updateRail); }, { passive: true });

/* ---------- 顶栏与状态栏 ---------- */
$('#modeSeg').addEventListener('click', e => { const b = e.target.closest('button[data-mode]'); if (b) setMode(b.dataset.mode); });
function setUI() {
  document.body.classList.toggle('panel-open', ui.panel);
  document.body.classList.toggle('drawer-open', ui.drawer);
  $('#btnPanel').classList.toggle('on', ui.panel);
  $('#btnDrawer').classList.toggle('on', ui.drawer);
  $('#btnDrawer').title = ui.drawer ? '收起左栏（信件夹 · 字与墨 · 大纲）' : '展开左栏（信件夹 · 字与墨 · 大纲）';
  $('#btnPanel').title = ui.panel ? '收起右栏（纸与笔）' : '展开右栏（纸与笔）';
  if (ui.sound !== 'off') ui.lastSound = ui.sound;
  LetterSound.setKind(ui.sound); LetterSound.setVolume(ui.vol);
  LetterHeads.setStyle(ui.head);
  $$('#heads button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.head));
  $$('#segSound button').forEach(b => b.classList.toggle('on', b.dataset.v === ui.sound));
  $('#vol').value = ui.vol; $('#vVol').textContent = Math.round(ui.vol * 100) + '%';
  $('#btnSound').classList.toggle('on', ui.sound !== 'off');
  $('#btnSound').textContent = ui.sound === 'off' ? '静音' : '声音';
  $('#vHead').textContent = (LetterHeads.HEADS[ui.head] || {}).n || '';
  store.set(KEY_UI, ui);
  updateRail();
  setTimeout(fitStage, 220);
}
$('#btnPanel').addEventListener('click', () => { ui.panel = !ui.panel; if (ui.panel && innerWidth <= 860) ui.drawer = false; setUI(); });
$('#btnDrawer').addEventListener('click', () => { ui.drawer = !ui.drawer; if (ui.drawer && innerWidth <= 860) ui.panel = false; setUI(); });
$('#btnSound').addEventListener('click', () => { ui.sound = ui.sound === 'off' ? (ui.lastSound || 'vintage') : 'off'; setUI(); LetterSound.play('key'); });
$('#btnFocus').addEventListener('click', () => { document.body.classList.toggle('focus'); $('#btnFocus').classList.toggle('on'); if (mode !== 'write') setMode('write'); wy.focus(); });
/* ---------- 禅定模式：全屏暗室，只亮当前这一段，伴一点雨声 ---------- */
let zen = false, zenHudT = 0, zenAmb = ui.zenAmb || (ui.zenRain === false ? 'off' : 'rain');
function zenMark() {
  if (!zen) return;
  const sel = getSelection(); const t = sel.rangeCount && topOf(sel.anchorNode);
  [...wy.children].forEach(el => el.classList.toggle('zen-cur', el === t));
  $('#zenWc').textContent = '字数 ' + countWords(cur.md);
}
function zenHud() { document.body.classList.add('zen-show'); clearTimeout(zenHudT); zenHudT = setTimeout(() => document.body.classList.remove('zen-show'), 2600); }
function setZen(on) {
  if (on === zen) return;
  zen = on;
  if (on) {
    if (mode !== 'write') setMode('write');
    document.body.classList.remove('focus'); $('#btnFocus').classList.remove('on');
    document.body.classList.add('zen');
    ui._twBefore = ui.tw; ui.tw = true;
    try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(() => {}); } catch {}
    LetterSound.ambient(zenAmb === 'off' ? null : zenAmb); LetterSound.scenePause(true);
    zenHud(); wy.focus(); setTimeout(() => { fitStage(); typewriter(); zenMark(); }, 250);
  } else {
    document.body.classList.remove('zen', 'zen-show');
    [...wy.children].forEach(el => el.classList.remove('zen-cur'));
    ui.tw = ui._twBefore !== false; delete ui._twBefore;
    LetterSound.ambient(null); LetterSound.scenePause(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    setTimeout(() => { fitStage(); typewriter(); }, 250);
  }
}
$('#btnZen').addEventListener('click', () => setZen(true));
$('#zenOut').addEventListener('click', () => setZen(false));
const syncAmb = () => $$('#zenAmb button').forEach(b => b.classList.toggle('on', b.dataset.a === zenAmb));
syncAmb();
$('#zenAmb').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  zenAmb = b.dataset.a; ui.zenAmb = zenAmb; store.set(KEY_UI, ui); syncAmb();
  LetterSound.ambient(zenAmb === 'off' ? null : zenAmb); wy.focus();
});
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && zen) setZen(false); });
document.addEventListener('selectionchange', () => { if (zen) zenMark(); });
wy.addEventListener('input', () => { if (zen) zenMark(); });
addEventListener('mousemove', () => { if (zen) zenHud(); }, { passive: true });

const exportMenu = $('#exportMenu');
$('#btnExport').addEventListener('click', e => { e.stopPropagation(); if (mode === 'write') syncFromEditor(true); exportMenu.classList.toggle('open'); });
const copyMenu = $('#copyMenu');
$('#btnCopyImg').addEventListener('click', e => { e.stopPropagation(); if (mode === 'write') syncFromEditor(true); exportMenu.classList.remove('open'); copyMenu.classList.toggle('open'); $$('#copyMenu [data-cp]').forEach(b => b.classList.toggle('cur', b.dataset.cp === (ui.copySize || 'm'))); });
document.addEventListener('click', e => { if (!exportMenu.contains(e.target)) exportMenu.classList.remove('open'); if (!copyMenu.contains(e.target)) copyMenu.classList.remove('open'); });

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
  wy.focus();
});

document.addEventListener('keydown', e => {
  const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (mod && k === '.') { e.preventDefault(); setZen(!zen); return; }
  if (mod && k === 'e') { e.preventDefault(); setMode(mode === 'write' ? 'md' : 'write'); }
  else if (mod && e.shiftKey && (e.code === 'Comma' || e.code === 'Period')) { e.preventDefault(); window.__bumpSize(e.code === 'Period' ? 1 : -1); }
  else if (mod && k === 's') { e.preventDefault(); saveNow(); }
  else if (mod && k === 'd' && !e.shiftKey) { e.preventDefault(); importNow(); }
  else if ((mod && k === 'n') || (e.altKey && e.code === 'KeyN' && !mod)) { e.preventDefault(); newLetter(); }
  else if (mod && k === 'p') { e.preventDefault(); if (mode === 'write') syncFromEditor(true); window.LetterExport && LetterExport.run('print'); }
  else if (e.key === 'Escape') {
    if (zen) { setZen(false); return; }
    if ($('#promptCard').classList.contains('show')) { promptShow(false); return; }
    if ($('#aiPanel').classList.contains('show')) { aiShow(false); return; }
    if (document.body.classList.contains('focus')) { document.body.classList.remove('focus'); $('#btnFocus').classList.remove('on'); }
    exportMenu.classList.remove('open');
  }
});
addEventListener('resize', () => { fitStage(); updateRail(); scheduleMarkers(); placeNav(); });
addEventListener('mousemove', () => document.body.classList.remove('typing'), { passive: true });
addEventListener('resize', () => requestAnimationFrame(placeToolbar));
// 滑杆琥珀色填充：按当前值写 --p（拖动时 + 面板同步后 + 程序改值后）
function paintRange(r) { const mn = +r.min || 0, mx = +r.max || 100, v = +r.value; r.style.setProperty('--p', ((v - mn) / (mx - mn || 1) * 100).toFixed(1) + '%'); }
function paintRanges() { document.querySelectorAll('input[type=range]').forEach(paintRange); }
document.addEventListener('input', e => { if (e.target.matches && e.target.matches('input[type=range]')) paintRange(e.target); }, true);
setInterval(paintRanges, 1500); setTimeout(paintRanges, 300);
new ResizeObserver(() => requestAnimationFrame(placeToolbar)).observe($('#desk'));
addEventListener('beforeunload', e => {
  if (mode === 'write') syncFromEditor(true); clearTimeout(saveT); saveDocs();
  // 有改动还没存进文件（保存文件夹或导出 .md）：浏览器会弹出「确定离开吗」
  if (fileDirty && cur && cur.md.trim()) { e.preventDefault(); e.returnValue = ''; return ''; }
});


/* ---------- 白天 / 夜晚 ---------- */
function applyNight() {
  document.body.classList.toggle('night', !!ui.night);
  $$('#dayNight button').forEach(b => b.classList.toggle('on', (b.dataset.dn === 'night') === !!ui.night));
}
$('#dayNight').addEventListener('click', e => {
  const b = e.target.closest('button[data-dn]'); if (!b) return;
  ui.night = b.dataset.dn === 'night'; applyNight();
  // 夜晚自动换成配对的深色风景，回到白天再换回来
  if (ui.sceneAuto !== false && window.LetterScenes) {
    const S = LetterScenes.SCENES;
    if (ui.night && S[ui.scene] && S[ui.scene].night) { ui.dayScene = ui.scene; ui.scene = S[ui.scene].night; sceneChanged(); }
    else if (!ui.night && ui.dayScene && S[ui.dayScene] && ui.scene === S[ui.dayScene].night) { ui.scene = ui.dayScene; ui.dayScene = null; sceneChanged(); }
  }
  store.set(KEY_UI, ui);
});

/* ---------- 桌面背景（纸张后面的风景） ---------- */
const SC = window.LetterScenes;
const SCENE_GROUPS = [['', ['none']], ['深色', ['starry', 'river', 'aurora', 'marble', 'moonsea', 'fireflies']], ['浅色', ['pines', 'hills', 'dunes', 'clouds', 'sakura', 'lake']]];
if (ui.scene === 'lilies') ui.scene = 'river';   // V4.3：暗夜花影换成暮色山河
if (!ui.scene || !SC.SCENES[ui.scene]) ui.scene = 'none';
if (ui.grain === undefined) ui.grain = true;
let sceneKey = '';
function drawScene(force) {
  const id = ui.scene, has = id !== 'none';
  document.body.classList.toggle('has-scene', has);
  document.body.classList.toggle('grain', has && !!ui.grain);
  document.body.classList.toggle('scene-light', has && !SC.SCENES[id].dark);
  $('#vScene').textContent = SC.SCENES[id].n;
  if (!has) { sceneKey = ''; return; }
  const m = $('.main'), k = Math.min(devicePixelRatio || 1, 1.5);
  // 按 200 像素一档取整，窗口小幅变化时不必重画
  const W = Math.min(2600, Math.ceil(m.clientWidth * k / 200) * 200), H = Math.min(1800, Math.ceil(m.clientHeight * k / 200) * 200);
  const key = id + W + 'x' + H; if (key === sceneKey && !force) return; sceneKey = key;
  const src = SC.render(id, W, H), cv = $('#sceneBg');
  cv.width = W; cv.height = H; cv.getContext('2d').drawImage(src, 0, 0);
}
function buildScenes() {
  $('#scenes').innerHTML = SCENE_GROUPS.map(([g, ids]) => (g ? `<div class="sg">${g}</div>` : '') + ids.map(id => {
    const S = SC.SCENES[id];
    return `<button data-v="${id}" class="${id === ui.scene ? 'on' : ''}" title="${S.n}"><span class="sw" data-th="${id}">${id === 'none' ? '—' : ''}</span>${S.n}</button>`;
  }).join('')).join('');
  // 缩略图在空闲时慢慢画，不挡打开页面
  const todo = SCENE_GROUPS.flatMap(g => g[1]).filter(id => id !== 'none');
  const step = () => { const id = todo.shift(); if (!id) return; const c = SC.render(id, 240, 150); const el = $(`#scenes [data-th="${id}"]`); if (el) el.style.backgroundImage = `url(${c.toDataURL('image/jpeg', .85)})`; (window.requestIdleCallback || setTimeout)(step); };
  (window.requestIdleCallback || setTimeout)(step);
  $('#sceneGrainChk').checked = !!ui.grain;
}
$('#scenes').addEventListener('click', e => {
  const b = e.target.closest('button[data-v]'); if (!b) return;
  ui.scene = b.dataset.v; ui.dayScene = null; store.set(KEY_UI, ui);
  sceneChanged();
});
function sceneChanged() {
  $$('#scenes button').forEach(x => x.classList.toggle('on', x.dataset.v === ui.scene));
  drawScene(true); updateMix();
}

/* ---------- 风景环境声 ---------- */
if (ui.ambOn === undefined || !ui.ambV54) { ui.ambOn = false; ui.ambV54 = 1; store.set(KEY_UI, ui); }
if (ui.ambVol === undefined) ui.ambVol = .5;
if (!Array.isArray(ui.ambAdd)) ui.ambAdd = [];
let audioReady = false;
function updateMix() {
  const S = SC.SCENES[ui.scene] || {}, own = ui.ambOn && S.snd ? S.snd : [];
  $('#vAmb').textContent = [ui.ambOn && S.sn, ...ui.ambAdd.map(k => ({ rain: '雨声', fire: '篝火', brown: '褐噪音', waves: '海浪' })[k])].filter(Boolean).join(' · ') || '关';
  $$('#ambAdd button').forEach(x => x.classList.toggle('on', ui.ambAdd.includes(x.dataset.a)));
  if (!audioReady) return;   // 浏览器要求先有一次点击或按键才能出声
  LetterSound.sceneVolume(ui.ambVol);
  LetterSound.sceneMix([...own, ...ui.ambAdd.filter(k => !own.some(o => o[0] === k)).map(k => [k, 1])]);
}
const unlockAudio = () => { if (audioReady) return; audioReady = true; removeEventListener('pointerdown', unlockAudio, true); removeEventListener('keydown', unlockAudio, true); updateMix(); };
addEventListener('pointerdown', unlockAudio, true); addEventListener('keydown', unlockAudio, true);
$('#ambOn').checked = !!ui.ambOn; $('#ambVol').value = ui.ambVol;
$('#ambOn').addEventListener('change', e => { ui.ambOn = e.target.checked; store.set(KEY_UI, ui); updateMix(); });
$('#ambVol').addEventListener('input', e => { ui.ambVol = +e.target.value; store.set(KEY_UI, ui); LetterSound.sceneVolume(ui.ambVol); });
$('#ambAdd').addEventListener('click', e => {
  const b = e.target.closest('button[data-a]'); if (!b) return;
  const k = b.dataset.a; ui.ambAdd = ui.ambAdd.includes(k) ? ui.ambAdd.filter(x => x !== k) : [...ui.ambAdd, k];
  store.set(KEY_UI, ui); updateMix();
});
$('#sceneAuto').checked = ui.sceneAuto !== false;
$('#sceneAuto').addEventListener('change', e => { ui.sceneAuto = e.target.checked; store.set(KEY_UI, ui); });
$('#sceneGrainChk').addEventListener('change', e => { ui.grain = e.target.checked; store.set(KEY_UI, ui); drawScene(); });
$('#sceneGrain').style.backgroundImage = `url(${SC.grain()})`;
let sceneRT = 0;
addEventListener('resize', () => { clearTimeout(sceneRT); sceneRT = setTimeout(() => drawScene(), 250); });

/* ---------- 灵感题目 ---------- */
const P_ZH = (window.LETTER_PROMPTS || []).flatMap(([c, list]) => list.map(t => ({ c, t })));
const P_EN = (window.LETTER_PROMPTS_EN || []).flatMap(([c, list]) => list.map(t => ({ c, t, en: true })));
let PROMPTS = [], promptBag = [], promptNow = null;
function setPromptLang(l) {
  ui.promptLang = l; store.set(KEY_UI, ui);
  PROMPTS = l === 'en' ? P_EN : l === 'mix' ? P_ZH.concat(P_EN) : P_ZH; promptBag = [];
  $$('#pcLang button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
}
setPromptLang(ui.promptLang || (LetterI18n.lang === 'en' ? 'en' : 'zh'));
$('#pcLang').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b) return; setPromptLang(b.dataset.l); nextPrompt(); });
function nextPrompt() {
  if (!promptBag.length) {  // 洗一副牌，全部出完前不会重复
    promptBag = PROMPTS.map((_, i) => i);
    for (let i = promptBag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [promptBag[i], promptBag[j]] = [promptBag[j], promptBag[i]]; }
  }
  promptNow = PROMPTS[promptBag.pop()];
  const tx = $('#pcText'); tx.style.opacity = 0;
  setTimeout(() => { $('#pcCat').textContent = (promptNow.en ? 'Prompt · ' : '灵感 · ') + promptNow.c; tx.textContent = promptNow.t; tx.classList.toggle('en', !!promptNow.en); tx.style.opacity = 1; }, 120);
}
function promptShow(on) {
  $('#promptCard').classList.toggle('show', on); $('#btnPrompt').classList.toggle('on', on);
  if (on && $('#aiPanel').classList.contains('show')) aiShow(false);
  if (on) nextPrompt();
}
$('#btnPrompt').addEventListener('click', () => promptShow(!$('#promptCard').classList.contains('show')));
$('#pcClose').addEventListener('click', () => promptShow(false));
$('#pcNext').addEventListener('click', nextPrompt);
$('#pcUse').addEventListener('mousedown', e => e.preventDefault());   // 不抢走信里的光标
$('#pcUse').addEventListener('click', () => {
  if (!promptNow) return;
  const p = promptNow.t;
  if (mode === 'md') {
    const s = ed.selectionStart ?? ed.value.length;
    ed.value = ed.value.trim() ? ed.value.slice(0, s) + p + ed.value.slice(s) : `# ${p}\n\n`;
    ed.dispatchEvent(new Event('input', { bubbles: true })); ed.focus();
  } else {
    syncFromEditor(true);
    if (!cur.md.replace(PH_LINE, '').trim()) {
      cur.md = `# ${p}\n\n`; renderEditor(); touch();
      const last = wy.lastElementChild; wy.focus({ preventScroll: true }); if (last) setCaret(last, last.childNodes.length && last.lastChild.nodeName === 'BR' ? 0 : last.childNodes.length);
      typewriter();
    } else {
      if (!wy.contains(getSelection().anchorNode)) { const last = wy.lastElementChild; wy.focus({ preventScroll: true }); setCaret(last, last.childNodes.length); }
      document.execCommand('insertText', false, p);
    }
  }
  promptShow(false); toast(promptNow && promptNow.en ? 'Added to your letter' : '已放进信里');
});

/* ---------- 请 AI 帮看：把信和提示词交给 Claude / ChatGPT ---------- */
const AI_MODES = [
  { id: 'polish', ic: '✎', n: '润色', d: '保留我的语气，让文字更顺、更好读',
    zh: '请帮我润色这封信。要求：保留我的意思、语气和个人风格，不要写成公文腔或 AI 腔；让句子更通顺、用词更准确、节奏更舒服；不要随意增加我没说过的内容。\n请先给出润色后的完整版本，再用简短的列表说明改了哪几处、为什么这样改。',
    en: 'Please polish this letter. Keep my meaning, tone and personal voice — it should still sound like me, not formal or AI-written. Make the sentences flow better, the word choice more precise and the rhythm more pleasant. Do not add ideas I did not write.\nFirst give me the full polished version, then a short list of what you changed and why.' },
  { id: 'proof', ic: '✓', n: '纠错', d: '找出错别字、语法和标点问题',
    zh: '请帮我检查这封信里的错别字、语法、标点和用词错误。只改真正有问题的地方，不要改写我的风格。\n请按「原文 → 修改 → 原因」逐条列出；最后给出改好的完整版本。如果没有发现错误，直接告诉我即可。',
    en: 'Please proofread this letter for spelling, grammar, punctuation and word-usage mistakes. Only fix real errors — do not rewrite my style.\nList each fix as "original → corrected → reason", then give me the full corrected version. If there are no mistakes, just say so.' },
  { id: 'english', ic: 'Aa', n: '英文写作教练', d: '改语法、讲原因，帮我练英文',
    zh: '我在用英文写信来练习英文写作。请做我的英文写作老师：\n1. 如果信是中文写的，先把它翻成自然、地道的英文书信；如果是英文写的，先给出修改后的版本。\n2. 逐条列出语法、用词和不自然的表达：原句 → 更好的说法 → 用中文简单解释原因。\n3. 总结 2～3 个我最需要注意的问题，并给出几个可以直接拿来用的地道表达。\n请鼓励为主，但不要放过错误。',
    en: 'I am writing letters in English to practise my writing. Please act as my English writing coach:\n1. If the letter is in Chinese, first translate it into natural, idiomatic English letter style; if it is in English, give me a corrected version.\n2. List each grammar, word-choice or unnatural-phrasing issue as: original → better version → a short explanation.\n3. Sum up the 2–3 patterns I should work on most, and give me a few natural expressions I can reuse.\nBe encouraging, but do not let mistakes slide.' },
  { id: 'reflect', ic: '◎', n: '陪我反思', d: '告诉我你注意到了什么，是我没看见的',
    zh: '请像一位认真读信的老朋友那样读这封信。告诉我你注意到了什么：我可能没意识到的情绪、反复出现的主题、字里行间没说出口的东西。\n不要评判，也不要急着给建议。最后问我一两个值得继续想下去的问题。',
    en: 'Please read this letter the way a thoughtful old friend would. Tell me what you notice — feelings I may not have realised, themes that keep coming back, things left unsaid between the lines.\nDo not judge, and do not rush to give advice. End with one or two questions worth thinking about further.' },
  { id: 'challenge', ic: '⇄', n: '挑战一个想法', d: '检验我的一个假设或判断',
    zh: '请找出这封信里我做出的一个最关键的假设或判断，温和但认真地反驳它：给出另一种看法，或者我可能忽略的事实和角度。\n最后告诉我，可以怎样去验证哪一种看法更接近真实。',
    en: 'Please find the most important assumption or judgement I make in this letter and challenge it — gently, but seriously. Offer another way of seeing it, or facts and angles I may have overlooked.\nFinish by suggesting how I could test which view is closer to the truth.' },
  { id: 'reader', ic: '✉', n: '收信人会怎么读', d: '站在对方角度，看哪里会打动或误会',
    zh: '假设你就是这封信的收信人。读完之后你会有什么感受？哪里最打动你，哪里可能让你误会、有压力或不舒服？\n请给我 3 条具体的修改建议，让对方更好地读懂我的心意（不要改变我想表达的意思）。',
    en: 'Imagine you are the person receiving this letter. How would you feel after reading it? What moves you most, and what might cause a misunderstanding, pressure or discomfort?\nGive me 3 specific suggestions so the reader understands what I truly mean — without changing my message.' },
  { id: 'next', ic: '→', n: '下一步做什么', d: '建议一个今天就能做的小行动',
    zh: '读完这封信，请建议我一个今天就能做的、具体的小行动（15 分钟以内），并说明为什么是它。如果这封信是写给某人的，也可以建议我怎样把信送出去，或者怎样开口。',
    en: 'After reading this letter, suggest one small, concrete action I can take today (15 minutes or less), and explain why this one. If the letter is written to someone, you may also suggest how to send it or how to start the conversation.' },
];
if (!AI_MODES.some(m => m.id === ui.aiMode)) ui.aiMode = 'polish';
if (!['auto', 'zh', 'en'].includes(ui.aiLang)) ui.aiLang = 'auto';
let aiEdited = false;
function letterForAI() {
  if (mode === 'write') syncFromEditor(true);
  const body = cur.md.replace(PH_LINE, '[照片]').replace(/\n{3,}/g, '\n\n').trim();
  const title = (cur.title || '').trim();
  return (title && !body.startsWith('# ') ? `# ${title}\n\n` : '') + body;
}
function aiLangOf(text) {
  if (ui.aiLang !== 'auto') return ui.aiLang;
  const cjk = (text.match(/[一-鿿]/g) || []).length, lat = (text.match(/[A-Za-z]+/g) || []).length;
  return cjk >= lat ? 'zh' : 'en';
}
function buildAIText() {
  const letter = letterForAI(), m = AI_MODES.find(x => x.id === ui.aiMode), L = aiLangOf(letter);
  const head = L === 'zh' ? '下面是我在写的一封信（Markdown 格式）。' : 'Below is a letter I am writing (in Markdown).';
  const tail = L === 'zh' ? '请用中文回复。' : 'Please reply in English.';
  return `${head}\n\n${m[L]}\n${tail}\n\n------ 信 / LETTER ------\n${letter || '（还没有写内容）'}\n------ END ------`;
}
function renderAI() {
  $('#aiOpts').innerHTML = AI_MODES.map(m => `<button data-m="${m.id}" class="${m.id === ui.aiMode ? 'on' : ''}"><span class="ic">${m.ic}</span><span><b>${m.n}</b><small>${m.d}</small></span><span class="rd"></span></button>`).join('');
  $$('#aiLang button').forEach(b => b.classList.toggle('on', b.dataset.l === ui.aiLang));
  aiEdited = false; $('#aiText').value = buildAIText();
}
function aiShow(on) {
  $('#aiPanel').classList.toggle('show', on); $('#btnAI').classList.toggle('on', on);
  if (on) { promptShow(false); renderAI(); }
}
$('#btnAI').addEventListener('click', () => aiShow(!$('#aiPanel').classList.contains('show')));
$('#aiClose').addEventListener('click', () => aiShow(false));
$('#aiOpts').addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (!b) return; ui.aiMode = b.dataset.m; store.set(KEY_UI, ui); renderAI(); });
$('#aiLang').addEventListener('click', e => { const b = e.target.closest('button[data-l]'); if (!b) return; ui.aiLang = b.dataset.l; store.set(KEY_UI, ui); renderAI(); });
$('#aiText').addEventListener('input', () => { aiEdited = true; });
async function aiCopyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch { const ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch {} ta.remove(); return ok; }
}
// 链接里能带的字数有限：短的直接填进对话框，长的就只复制，打开后粘贴
const AI_SITES = {
  claude: { url: q => 'https://claude.ai/new' + (q ? '?q=' + encodeURIComponent(q) : ''), max: 9000, n: 'Claude' },
  gpt: { url: q => 'https://chatgpt.com/' + (q ? '?q=' + encodeURIComponent(q) : ''), max: 4000, n: 'ChatGPT' },
  gemini: { url: () => 'https://gemini.google.com/app', max: 0, n: 'Gemini' },   // Gemini 没有可靠的链接预填，只能复制后粘贴
};
async function aiOpen(site) {
  const text = aiEdited ? $('#aiText').value : buildAIText(), S = AI_SITES[site];
  const copied = await aiCopyText(text), fits = text.length <= S.max;
  const link = document.createElement('a'); link.href = S.url(fits ? text : ''); link.target = '_blank'; link.rel = 'noopener'; document.body.appendChild(link); link.click(); link.remove();
  toast(fits ? t(copied ? '已打开 {}，信和提示词已经填好（也复制了一份）' : '已打开 {}，信和提示词已经填好', S.n) : t(S.max ? '信比较长，已复制到剪贴板。在 {} 的对话框里按 Ctrl+V（Mac 是 ⌘V）粘贴' : '已复制到剪贴板。在 {} 的对话框里按 Ctrl+V（Mac 是 ⌘V）粘贴', S.n), 4200);
}
$('#aiClaude').addEventListener('click', () => aiOpen('claude'));
$('#aiGPT').addEventListener('click', () => aiOpen('gpt'));
$('#aiGemini').addEventListener('click', () => aiOpen('gemini'));
$('#aiCopy').addEventListener('click', async () => { const ok = await aiCopyText(aiEdited ? $('#aiText').value : buildAIText()); toast(ok ? '已复制，可以粘贴到任何 AI 对话里' : '复制失败，请在预览框里手动全选复制'); });


/* ---------- 打字机滚筒式滚动条：齿轮跟着转，滚动时有棘轮声 ---------- */
(function platen() {
  // 齿轮齿条（V5.9.2）：左边是固定的齿条，齿轮贴着它上下滚。
  // 齿轮节圆半径 R、12 个齿，周节 PITCH = 2πR/12；齿条齿距相同，所以滚过的距离 = R × 转角，齿永远对得上。
  const P = $('#platen'), desk = $('.desk'), main = $('.main'), rod = P.querySelector('.rod'), gear = P.querySelector('.gear'), rot = P.querySelector('#gearRot');
  const TOP = 30, BOT = 30, R = 12, PITCH = 2 * Math.PI * R / 12, ROD_TOP = 16;
  let lastTooth = 0, lastTick = 0;
  // 齿条的第 k 个齿中心在 TOP + k·PITCH：齿轮在最上面时，左侧正好是一个齿槽咬住它
  rod.style.setProperty('--rk', (((TOP - ROD_TOP - PITCH / 2) % PITCH) + PITCH) % PITCH + 'px');
  // 杆身跟着打字机字头换款式（V5.9.2）：没有导轨的字头用默认金属杆
  let rodKey = '';
  function paintRod() {
    const len = rod.clientHeight; if (!len) return;
    const key = LetterHeads.current + '|' + len; if (key === rodKey) return; rodKey = key;
    const svg = LetterHeads.rodSVG(len);
    let el = rod.querySelector('.rodbody');
    if (!el) { el = document.createElement('div'); el.className = 'rodbody'; rod.prepend(el); }
    el.innerHTML = svg; rod.classList.toggle('themed', !!svg);
  }
  addEventListener('letter-head', () => { rodKey = ''; requestAnimationFrame(paintRod); });
  function layout() {
    const max = desk.scrollHeight - desk.clientHeight;
    P.classList.toggle('on', max > 4 && !document.body.classList.contains('zen'));
    requestAnimationFrame(paintRod);
    const r = desk.getBoundingClientRect(), m = main.getBoundingClientRect();
    P.style.left = (r.right - m.left - 40) + 'px'; P.style.top = (r.top - m.top) + 'px'; P.style.height = r.height + 'px';
    place();
  }
  function travel() {
    const max = Math.max(1, desk.scrollHeight - desk.clientHeight), h = Math.max(0, P.clientHeight - TOP - BOT);
    return h * Math.min(1, desk.scrollTop / max);
  }
  function place() {
    const t = travel();
    gear.style.top = (TOP + t) + 'px';
    // 贴着左边的齿条往下滚 = 顺时针；转角 = 走过的距离 / 半径
    rot.style.transform = `rotate(${(t / R * 180 / Math.PI).toFixed(2)}deg)`;
    return t;
  }
  // 滚动速度（像素/秒，平滑过）：快速一甩就切到公路车花鼓的滑行棘轮声
  // 用最近 120ms 内滚过的总距离算速度：浏览器平滑滚动会把一格拆成很多小步，单步算会误判
  let lastY = desk.scrollTop; const hist = [];
  desk.addEventListener('scroll', () => {
    const t = place(), tooth = Math.round(t / PITCH), now = performance.now();
    const y = desk.scrollTop, dy = y - lastY; lastY = y;
    hist.push([now, Math.abs(dy)]); while (hist.length && now - hist[0][0] > 120) hist.shift();
    const vel = hist.reduce((n, h) => n + h[1], 0) / .12;
    if (vel > 2600) { LetterSound.freewheel(vel, Math.sign(dy)); lastTooth = tooth; return; }
    // 正常速度：每走过一个齿「咔」一声；滑行声还没停时不叠加
    if (tooth !== lastTooth) {
      if (now - lastTick > 28 && !LetterSound.coasting) { LetterSound.ratchet(Math.sign(tooth - lastTooth)); lastTick = now; }
      lastTooth = tooth;
    }
  }, { passive: true });
  const toY = clientY => {
    const g = P.getBoundingClientRect(), h = P.clientHeight - TOP - BOT;
    return Math.max(0, Math.min(1, (clientY - g.top - TOP) / h)) * (desk.scrollHeight - desk.clientHeight);
  };
  rod.addEventListener('pointerdown', e => { if (e.target !== rod) return; desk.scrollTo({ top: toY(e.clientY), behavior: 'smooth' }); });
  gear.addEventListener('pointerdown', e => {
    e.preventDefault(); P.classList.add('drag'); gear.setPointerCapture(e.pointerId);
    const off = e.clientY - gear.getBoundingClientRect().top - 17;
    const mv = ev => { desk.scrollTop = toY(ev.clientY - off); };
    const up = () => { P.classList.remove('drag'); gear.removeEventListener('pointermove', mv); gear.removeEventListener('pointerup', up); gear.removeEventListener('pointercancel', up); };
    gear.addEventListener('pointermove', mv); gear.addEventListener('pointerup', up); gear.addEventListener('pointercancel', up);
  });
  new ResizeObserver(layout).observe(desk);
  new ResizeObserver(layout).observe($('#sheetBox'));
  new MutationObserver(layout).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', layout); setTimeout(layout, 300); layout();
  lastTooth = Math.round(travel() / PITCH);
})();

applyNight(); buildScenes(); drawScene(); updateMix();

/* ---------- 启动 ---------- */
(function init() {
  if (!mdLib) console.warn('marked 没有载入，Markdown 将按纯文本显示');
  // 升级：没改过的示例信换成新示例和新默认设置；声音默认换成老式打字机
  docs.forEach(d => {
    if (!d.s || !d.s.v) { if (d.md === OLD_SAMPLE || !d.md.trim()) { d.md = ''; d.s = Object.assign({}, DEFAULTS); } }
    if (d.md === SAMPLE) d.md = '';   // 没动过的示例信也换成白纸
    if (!d.md.trim() && d.s && d.s.font === 'kuaile' && !ui.v3) d.s.font = 'xiaolai';
    d.s = normalizeS(d.s);
  });
  if (!ui.v2) { ui.sound = 'vintage'; ui.vol = .7; ui.v2 = true; }
  ui.v3 = true;
  if (!ui.v4) { ui.drawer = innerWidth > 1100; ui.v4 = true; }
  // V2.0：默认不再缩进，已有信件也换成「空行分段」（之后仍可在左栏改回缩进）
  // V2.1：新默认（素白、山脉、16px、亮一点的海军蓝）；空白信直接换成新默认，旧的藏青墨换成新海军蓝
  if (!ui.v6) {
    docs.forEach(d => { if (!d.md.trim()) d.s = Object.assign({}, DEFAULTS); else if (d.s && d.s.ink === '#1f2d50') d.s.ink = '#2b4c8c'; });
    if (ui.sound === 'pen') ui.sound = 'vintage';
    ui.v6 = true;
  }
  if (ui.head === 'classic') ui.head = 'stone';
  ui.tw = true; // V2.7：打字机滚动常开，不再有开关
  if (!ui.v5) { docs.forEach(d => { if (d.s && d.s.para === 'indent') d.s.para = 'gap'; }); ui.v5 = true; }
  buildPanel();
  setHL(ui.hl || 'yellow');
  if (!docs.length) { const d = newDoc(''); docs.push(d); }
  saveDocs();
  const id = store.get(KEY_CUR, null);
  const d = docs.find(x => x.id === id) || docs.slice().sort((a, b) => b.updated - a.updated)[0];
  setUI();
  openDoc(d);
  PH.ready.then(() => { PH.gc(docs.map(x => x.md).join('\n')); if (mode === 'write') { phRefill(); scheduleMarkers(); } });
  requestAnimationFrame(() => { fitStage(); if (innerWidth > 860) { wy.focus({ preventScroll: true }); typewriter(); } });
})();

/* 界面语言：右上角 EN / 中 切换（切换前先把信存好） */
$('#btnLang').textContent = LetterI18n.lang === 'zh' ? 'EN' : '中';
if (LetterI18n.lang === 'en') $('#btnGuide').href = 'guide.en.html';   // 英文界面打开英文版使用说明
$('#btnLang').addEventListener('click', () => { if (mode === 'write') syncFromEditor(true); saveDocs(); LetterI18n.setLang(LetterI18n.lang === 'zh' ? 'en' : 'zh'); });
LetterI18n.start();

/* 给 export.js 用 */
window.Letter = { setCopySize: v => { ui.copySize = v; store.set(KEY_UI, ui); }, markFileSaved: () => { fileDirty = false; }, getDir: () => dirH, get cur() { if (mode === 'write') syncFromEditor(true); return cur; }, paginate, layout, fontById, FORMATS, docTitle, toast, busy, VERSION, get mode() { return mode; } };
