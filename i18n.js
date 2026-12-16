/* 写信 Letter · 中英文界面
   - 文案放在 lang/zh.json、lang/en.json：键就是中文原文，值是这种语言的写法。zh.json 是全部文案的清单（键和值一样）。
   - 第一次打开按浏览器语言自动选，右上角的「EN / 中」可以手动切换（记在 localStorage，切换时刷新页面）。
   - 页面上的静态文字、按钮提示、动态生成的面板和提示条，都由下面的 MutationObserver 自动换成当前语言，
     所以 HTML 和大部分代码里照常写中文；只有几处拼接出来的提示用 t('模板 {}', 值) 来写。
   - 信的正文、标题、信件夹里的信名、大纲里的段落都是用户自己写的，不翻译。 */
(function () {
  const KEY = 'letter-lang', VER = (document.currentScript && new URL(document.currentScript.src, location.href).searchParams.get('v')) || '1';
  let lang = 'zh';
  try { lang = localStorage.getItem(KEY) || ((navigator.language || '').toLowerCase().startsWith('zh') ? 'zh' : 'en'); } catch {}
  if (!['zh', 'en'].includes(lang)) lang = 'en';
  let dict = {};
  if (lang !== 'zh') {
    try { const x = new XMLHttpRequest(); x.open('GET', `lang/${lang}.json?v=${VER}`, false); x.send(); if (x.status === 200 || (x.status === 0 && x.responseText)) dict = JSON.parse(x.responseText); } catch (e) { console.warn('语言文件读不到', e); }
  }
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : lang;
  const esc = s => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  const pats = Object.keys(dict).filter(k => k.includes('{}')).sort((a, b) => b.length - a.length)
    .map(k => [new RegExp('^' + k.split('{}').map(esc).join('([\\s\\S]*?)') + '$'), dict[k]]);
  const CJK = /[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef]/;
  function core(c, depth) {
    if (Object.prototype.hasOwnProperty.call(dict, c)) return dict[c];
    if (depth > 2) return null;
    for (const [re, to] of pats) {
      const m = c.match(re); if (!m) continue;
      let i = 1; return to.replace(/\{\}/g, () => { const v = m[i++] || ''; const r = v && CJK.test(v) ? core(v, depth + 1) : null; return r == null ? v : r; });
    }
    if (c.includes(' · ')) {
      const parts = c.split(' · '), tr = parts.map(p => core(p.trim(), depth + 1));
      if (tr.some(x => x != null)) return parts.map((p, i) => tr[i] == null ? p : tr[i]).join(' · ');
    }
    return null;
  }
  function tr(s) {
    if (lang === 'zh' || !s || !CJK.test(s)) return s;
    const c = s.trim(), r = core(c, 0);
    return r == null ? s : s.slice(0, s.indexOf(c)) + r + s.slice(s.indexOf(c) + c.length);
  }
  // 代码里拼接的提示：t('已导出 {} 页', n)
  function t(key, ...args) { let i = 0; const f = lang === 'zh' ? key : (Object.prototype.hasOwnProperty.call(dict, key) ? dict[key] : key); return f.replace(/\{\}/g, () => { const a = args[i++]; return a == null ? '' : a; }); }

  const SKIP = '#sheetBox,#ed,#pcText,#aiText,#docs .it>b,#docs .it>p,#outline button[data-i] span,script,style,textarea,[data-noi18n]';
  const ATTRS = ['title', 'placeholder', 'aria-label', 'alt'];
  const skip = el => !el || (el.closest && el.closest(SKIP));
  function textNode(n) { if (skip(n.parentElement)) return; const v = tr(n.data); if (v !== n.data) n.data = v; }
  function attrs(el) { if (skip(el)) return; for (const a of ATTRS) { const v = el.getAttribute(a); if (v && CJK.test(v)) { const r = tr(v); if (r !== v) el.setAttribute(a, r); } } }
  function apply(root) {
    if (lang === 'zh' || !root) return;
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1 || skip(root)) return;
    attrs(root); root.querySelectorAll('[title],[placeholder],[aria-label],[alt]').forEach(attrs);
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) if (CJK.test(n.data)) textNode(n);
  }
  function start() {
    if (lang === 'zh') return;
    apply(document.body); document.title = tr(document.title).replace('写信 · Letter', 'Letter');
    new MutationObserver(ms => {
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(apply);
        else if (m.type === 'characterData') { if (CJK.test(m.target.data)) textNode(m.target); }
        else if (m.type === 'attributes') { const v = m.target.getAttribute(m.attributeName); if (v && CJK.test(v)) attrs(m.target); }
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  const origConfirm = window.confirm.bind(window), origAlert = window.alert.bind(window);
  window.confirm = m => origConfirm(tr(String(m))); window.alert = m => origAlert(tr(String(m)));
  function setLang(l) { try { localStorage.setItem(KEY, l); } catch {} location.reload(); }
  window.LetterI18n = { lang, t, tr, apply, setLang, start };
  window.t = t;
})();
