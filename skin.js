/* 写信 · Letter — 界面色系（V6.4）
 * 点左上角「写信」前面的小图标，在三套界面色系之间轮换：
 *   黄昏紫金（默认，原来的配色，白天 / 夜晚照旧）→ 森林夜色（参考宫崎骏《龙猫》）→ 情书雪白（参考岩井俊二《情书》）
 * 只换界面（顶栏、侧栏、按钮、桌面底色），不动纸面、墨色和场景。
 * 选择记在 localStorage「letter-skin」；index.html 头部有一行小脚本在页面画出来之前就套上，避免闪一下旧颜色。
 * 颜色本身写在 index.html 最后一段 CSS：html[data-skin=forest] / html[data-skin=snow]。 */
(function () {
  const KEY = 'letter-skin';
  const SKINS = [
    { id: 'dusk', name: '黄昏紫金', dots: ['#2E264D', '#A86A8C', '#F2A96B', '#FFF4D6'] },
    { id: 'forest', name: '森林夜色', dots: ['#1E4234', '#86C46D', '#D9628A', '#E6DEC8'] },
    { id: 'snow', name: '情书雪白', dots: ['#EBF4F8', '#B6D3DF', '#5B7482', '#182026'] },
  ];
  const T = s => (window.t ? window.t(s) : s);
  const root = document.documentElement;
  let cur = Math.max(0, SKINS.findIndex(k => k.id === (root.dataset.skin || 'dusk')));

  const brand = document.querySelector('.brand');
  const icon = brand && brand.querySelector('i');
  if (!icon) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'skinBtn';
  btn.title = T('点图标换界面色系');
  btn.setAttribute('aria-label', T('点图标换界面色系'));
  icon.replaceWith(btn);
  btn.append(icon);

  const toast = document.createElement('div');
  toast.className = 'skinToast';
  toast.setAttribute('aria-live', 'polite');
  brand.append(toast);
  let timer;

  btn.addEventListener('click', () => {
    cur = (cur + 1) % SKINS.length;
    const k = SKINS[cur];
    if (k.id === 'dusk') delete root.dataset.skin;
    else root.dataset.skin = k.id;
    try { localStorage.setItem(KEY, k.id); } catch (e) { }

    btn.classList.remove('spin'); void btn.offsetWidth; btn.classList.add('spin');
    toast.textContent = '';
    k.dots.forEach(c => { const d = document.createElement('b'); d.style.background = c; toast.append(d); });
    toast.append(T(k.name));
    toast.classList.add('show');
    clearTimeout(timer);
    timer = setTimeout(() => toast.classList.remove('show'), 1800);
  });
})();
