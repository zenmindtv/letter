/* 写信 · Letter — 桌面版新安装包提示（V5.6）
 * 桌面版是 Pake 打包的：页面内容永远是线上最新的，只有应用外壳（图标、窗口）要重装才会换。
 * 打包时 workflow 会注入 window.LETTER_DESKTOP_BUILD = <GitHub Actions run number>，
 * 和 GitHub Releases 上最新的 desktop-<N> 比较；旧了就在左下角弹一张小卡片。
 * 普通浏览器里什么都不做。 */
(function () {
  const isDesktop = () => !!(window.LETTER_DESKTOP_BUILD || window.pakeConfig || window.pakeToast || window.pakeFind || window.__PAKE_INJECT_STYLE__);
  const KEY = 'letter-desktop-update', API = 'https://api.github.com/repos/zenmindtv/letter/releases/latest';
  const RELEASES = 'https://github.com/zenmindtv/letter/releases';   // 下载页：网页版提示和桌面版「说明」都指向这里
  const T = (s, ...a) => (window.t ? window.t(s, ...a) : s.replace(/\{\}/g, () => a.shift()));
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const write = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch {} };

  async function latest() {
    const st = read();
    if (st.at && Date.now() - st.at < 12 * 3600e3 && st.n) return st;   // 半天只查一次 GitHub
    const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error(r.status);
    const j = await r.json(), m = /^desktop-(\d+)$/.exec(j.tag_name || '');
    if (!m) throw new Error('tag');
    const a = {}; (j.assets || []).forEach(x => { a[x.name] = x.browser_download_url; });
    const o = Object.assign(st, { at: Date.now(), n: +m[1], page: RELEASES, win: a['Letter-Setup.msi'], mac: a['Letter-Mac.dmg'] });
    write(o); return o;
  }

  function style() {
    if (document.getElementById('updCss')) return;
    const css = document.createElement('style'); css.id = 'updCss';
    css.textContent = `#updCard{position:fixed;left:18px;bottom:18px;z-index:60;width:300px;padding:14px 16px 12px;border-radius:14px;background:var(--glass2,#fff);border:1px solid var(--line,#e7e3dc);box-shadow:0 10px 30px rgba(20,30,60,.18);font:13px/1.55 -apple-system,"PingFang SC","Microsoft YaHei",sans-serif;color:var(--ink,#1d1c1a);animation:updIn .35s ease-out}
@keyframes updIn{from{opacity:0;transform:translateY(10px)}}
#updCard b{display:flex;align-items:center;gap:8px;font-size:14px}#updCard b i{width:8px;height:8px;border-radius:50%;background:#d9472b;flex:none}
#updCard p{margin:5px 0 10px;color:var(--muted,#77726a)}
#updCard .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#updCard a{font-weight:600;text-decoration:none;color:inherit}
#updCard a.go{background:#233a66;color:#fff;padding:6px 12px;border-radius:8px}
#updCard a.alt{font-weight:500;color:var(--muted,#77726a);font-size:12px}
#updCard button{margin-left:auto;border:0;background:none;color:var(--faint,#a7a196);cursor:pointer;font:inherit;font-size:12px}`;
    document.head.appendChild(css);
  }
  function card(o, build) {
    if (document.getElementById('updCard')) return;
    style();
    const mac = /Mac/.test(navigator.platform || navigator.userAgent);
    const main = mac ? o.mac : o.win, other = mac ? o.win : o.mac;
    const d = document.createElement('div'); d.id = 'updCard'; d.setAttribute('data-noi18n', '');
    d.innerHTML = `<b><i></i>${T('有新版安装包')}</b>`
      + `<p>${build ? T('桌面版 #{} 已发布（你现在是 #{}）。写信的功能会自动更新，新安装包换的是图标和窗口外壳。', o.n, build) : T('桌面版 #{} 已发布，你装的是早期版本。写信的功能会自动更新，新安装包换的是图标和窗口外壳。', o.n)}</p>`
      + `<div class="row"><a class="go" href="${main || o.page}" target="_blank" rel="noopener">${T(mac ? '下载 Mac 版' : '下载 Windows 版')}</a>`
      + `<a class="alt" href="${other || o.page}" target="_blank" rel="noopener">${T(mac ? 'Windows 版' : 'Mac 版')}</a>`
      + `<a class="alt" href="${o.page}" target="_blank" rel="noopener">${T('说明')}</a>`
      + `<button type="button">${T('以后再说')}</button></div>`;
    d.querySelector('button').onclick = () => { write(Object.assign(read(), { skip: o.n })); d.remove(); };
    document.body.appendChild(d);
  }

  async function check(force) {
    if (!isDesktop() && !force) return;
    const build = +window.LETTER_DESKTOP_BUILD || 0;
    try {
      const o = await latest();
      if (o.n > build && (force || o.skip !== o.n)) card(o, build);
    } catch (e) { /* 离线或 GitHub 限流：安静跳过 */ }
  }
  // 网页版：电脑浏览器里提示一次「有桌面版」，链接到 Releases 下载页；点过「去下载」或「不用了」就不再出现
  function promo(force) {
    if (isDesktop() || document.getElementById('updCard')) return;
    const st = read();
    if (!force) {
      if (st.promo || matchMedia('(pointer:coarse)').matches || innerWidth < 900) return;
      st.visits = (st.visits || 0) + 1; write(st);
      if (st.visits < 2) return;                                         // 第二次打开才提示，不打扰第一次试用
    }
    style();
    const d = document.createElement('div'); d.id = 'updCard'; d.setAttribute('data-noi18n', '');
    d.innerHTML = `<b><i></i>${T('写信有桌面版')}</b>`
      + `<p>${T('Windows 和 Mac 都能装，像普通软件一样从程序坞或开始菜单打开，不用再找浏览器标签。内容和网页版同步更新。')}</p>`
      + `<div class="row"><a class="go" href="${RELEASES}" target="_blank" rel="noopener">${T('去下载')}</a><button type="button">${T('不用了')}</button></div>`;
    const done = () => { write(Object.assign(read(), { promo: 1 })); d.remove(); };
    d.querySelector('a').addEventListener('click', () => setTimeout(done, 300));
    d.querySelector('button').onclick = done;
    document.body.appendChild(d);
  }
  window.LetterUpdate = { check, promo, isDesktop, RELEASES };
  // Pake 的注入脚本在页面开始时就跑了，这里等页面稳定后再查，不抢首屏
  // V5.9.6：网页版不再弹「写信有桌面版」，改成顶栏「使用说明」右边的 GitHub 下载按钮；桌面版的新安装包提示保留
  addEventListener('load', () => { if (isDesktop()) setTimeout(check, 2500); });
})();
