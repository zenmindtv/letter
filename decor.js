/* 写信 · Letter —— 纸面装饰（程序画的线描 SVG，导出时随纸一起带走） */
'use strict';
(function () {
  const r1 = n => Math.round(n * 10) / 10;
  function rng(seed) { let s = (seed * 9973 + 12345) % 2147483647; if (s <= 0) s += 2147483646; const f = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) f(); return f; }
  function mix(a, b, t) {
    const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const svgURL = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${r1(w)}' height='${r1(h)}' viewBox='0 0 ${r1(w)} ${r1(h)}'><g opacity='.72'>${body}</g></svg>`)}")`;

  /* ---------- 小零件 ---------- */
  function leaf(x, y, ang, len, wid) {
    const c = Math.cos(ang), s = Math.sin(ang), tx = x + c * len, ty = y + s * len;
    const nx = -s * wid, ny = c * wid, mx = x + c * len * .5, my = y + s * len * .5;
    return `M${r1(x)} ${r1(y)}Q${r1(mx + nx)} ${r1(my + ny)} ${r1(tx)} ${r1(ty)}Q${r1(mx - nx)} ${r1(my - ny)} ${r1(x)} ${r1(y)}Z`;
  }
  function growBranch(x, y, ang, len, depth, R, out, o) {
    const bend = (R() - .5) * .5;
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    const cx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * len * bend * .4, cy = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * len * bend * .4;
    out.stems.push(`<path d='M${r1(x)} ${r1(y)}Q${r1(cx)} ${r1(cy)} ${r1(x2)} ${r1(y2)}' stroke-width='${r1(.6 + depth * .45)}'/>`);
    const n = Math.max(2, Math.round(len / o.leafStep));
    for (let i = 1; i <= n; i++) {
      const t = i / (n + .4), px = (1 - t) * (1 - t) * x + 2 * (1 - t) * t * cx + t * t * x2, py = (1 - t) * (1 - t) * y + 2 * (1 - t) * t * cy + t * t * y2;
      const side = i % 2 ? 1 : -1;
      out.leaves.push(leaf(px, py, ang + side * (.7 + R() * .35), o.leafLen * (.7 + R() * .5), o.leafLen * .26));
    }
    out.leaves.push(leaf(x2, y2, ang + (R() - .5) * .3, o.leafLen * 1.05, o.leafLen * .28));
    if (depth > 0) {
      growBranch(x + (x2 - x) * .45, y + (y2 - y) * .45, ang - .55 - R() * .3, len * .62, depth - 1, R, out, o);
      if (R() > .3) growBranch(x + (x2 - x) * .7, y + (y2 - y) * .7, ang + .5 + R() * .3, len * .5, depth - 1, R, out, o);
    }
  }
  function flower5(cx, cy, r, ang = 0) {
    let d = '';
    for (let i = 0; i < 5; i++) { const a = ang + i * Math.PI * 2 / 5; d += `<circle cx='${r1(cx + Math.cos(a) * r * .62)}' cy='${r1(cy + Math.sin(a) * r * .62)}' r='${r1(r * .5)}'/>`; }
    return d;
  }

  // 地标：页底一条线描（地面、水面）+ 右上角太阳飞鸟
  function landmark(W, H, m, dark, lw, art, acc) {
    const c = dark ? '#b4bfcb' : '#4b5866', o = dark ? '#f0a77a' : '#d0613a';
    const h = Math.round(H * .15), w = W, k = (h * .9) / 100, x0 = w * .62 - lw * k / 2;
    const ground = `<path d='M0 ${r1(h - 6)}H${w}' stroke='${c}' stroke-width='.9' opacity='.5'/>` + [.08, .2, .32, .82, .92].map((fx, i) => `<path d='M${r1(w * fx)} ${r1(h - 2.5)}q6 -3 12 0t12 0' stroke='${c}' stroke-width='.7' fill='none' opacity='.4'/>`).join('');
    const body = `${ground}<g transform='translate(${r1(x0)} ${r1(h - 6 - 96 * k)}) scale(${r1(k * 1000) / 1000})' fill='none' stroke='${c}' stroke-width='${r1(1.1 / k * .9)}' stroke-linecap='round' stroke-linejoin='round'>${art.replace(/fill='C'/g, `fill='${c}'`).replace(/fill='O'/g, `fill='${o}'`)}</g>`;
    const tw = 90, th = 56, pk = dark ? '#f39ac8' : '#d0457f', cy = dark ? '#7fe0f0' : '#2aa0b8';
    const gull = (x, y, k) => `<path d='M${x - 7 * k} ${y}Q${x - 3.5 * k} ${y - 5 * k} ${x} ${y}Q${x + 3.5 * k} ${y - 5 * k} ${x + 7 * k} ${y}' stroke-width='${(.9 + k * .2).toFixed(2)}'/>`;
    const ACC = {
      // 海鸥：几只大小不一、高低错开
      gulls: `<g fill='none' stroke='${c}' stroke-linecap='round'>${gull(62, 18, 1.5)}${gull(40, 30, 1.1)}${gull(76, 36, .8)}${gull(22, 16, .7)}</g>`,
      // 日出：地平线上半个太阳和光芒
      sunrise: `<g fill='none' stroke='${o}' stroke-linecap='round' stroke-opacity='.65'><path d='M36 40a18 18 0 0 1 36 0' fill='${o}' fill-opacity='.13' stroke-width='.9'/>${[-70, -45, -20, 0, 20, 45, 70].map(a => { const r = a * Math.PI / 180, x = 54 + Math.sin(r) * 23, y = 40 - Math.cos(r) * 23, x2 = 54 + Math.sin(r) * 29, y2 = 40 - Math.cos(r) * 29; return `<path d='M${r1(x)} ${r1(y)}L${r1(x2)} ${r1(y2)}' stroke-width='.9'/>`; }).join('')}<path d='M24 40H86M32 45H78' stroke='${c}' stroke-opacity='.5' stroke-width='.8'/></g>`,
      // 飞机：一架小飞机拖着虚线
      plane: `<g fill='none' stroke='${c}' stroke-linecap='round' stroke-linejoin='round'><path d='M4 46C22 44 36 36 52 24' stroke-dasharray='2 3' stroke-width='.8' opacity='.6'/><g transform='translate(64 18) rotate(-35)'><path d='M-12 0H12Q15 0 15 1.4Q15 2.8 12 2.8H-12Z' fill='${c}' fill-opacity='.12' stroke-width='.9'/><path d='M-1 1.4L-7 -8H-3.5L5 1.4M-1 1.4L-7 10.8H-3.5L5 1.4M-11 1.4L-14 -4H-11.5L-8 1.4' fill='${c}' fill-opacity='.12' stroke-width='.8'/></g></g>`,
      // 霓虹灯：一块会发光的小招牌
      neon: `<g fill='none' stroke-linecap='round' stroke-linejoin='round'><rect x='26' y='8' width='54' height='32' rx='7' stroke='${pk}' stroke-width='3.2' stroke-opacity='.18'/><rect x='26' y='8' width='54' height='32' rx='7' stroke='${pk}' stroke-width='1.1' stroke-opacity='.8'/><path d='M44 32C32 25 33 16 39 16C42 16 44 19 44 20C44 19 46 16 49 16C55 16 56 25 44 32ZM66 15L68 20.5L73.5 20.5L69 24L70.7 29.5L66 26.2L61.3 29.5L63 24L58.5 20.5L64 20.5Z' stroke='${cy}' stroke-width='2.8' stroke-opacity='.18'/><path d='M44 32C32 25 33 16 39 16C42 16 44 19 44 20C44 19 46 16 49 16C55 16 56 25 44 32ZM66 15L68 20.5L73.5 20.5L69 24L70.7 29.5L66 26.2L61.3 29.5L63 24L58.5 20.5L64 20.5Z' stroke='${cy}' stroke-width='1' stroke-opacity='.85'/><path d='M53 40v8M48 48h10' stroke='${c}' stroke-width='.8' stroke-opacity='.5'/></g>`,
      // 富士山：雪顶和一轮红日
      fuji: `<g fill='none' stroke='${c}' stroke-linecap='round' stroke-linejoin='round'><circle cx='70' cy='14' r='7' fill='${o}' fill-opacity='.35' stroke='none'/><path d='M8 48L32 22Q36 18 40 18H48Q52 18 56 22L84 48' fill='${c}' fill-opacity='.06' stroke-width='.9'/><path d='M34 24L38 29L42 25L46 30L50 25L54 25' stroke-width='.8'/><path d='M14 52H80' stroke-width='.7' opacity='.5'/></g>`,
    };
    const tr = ACC[acc] || ACC.sunrise;
    return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .5) };
  }


  // 球类：页底一条场地线 + 器材（篮架、球门、球网、球台），右上角一个飞起来的球
  function sport(W, H, m, dark, lw, art, acc, accent) {
    const c = dark ? '#c3cad3' : '#46525f', o = dark ? accent[1] : accent[0], g = dark ? '#9fc28e' : '#5d8a4a';
    const h = Math.round(H * .16), w = W, k = (h * .92) / 100, x0 = w * .6 - lw * k / 2;
    const paint = s => s.replace(/fill='C'/g, `fill='${c}'`).replace(/fill='O'/g, `fill='${o}'`).replace(/stroke='O'/g, `stroke='${o}'`).replace(/fill='G'/g, `fill='${g}'`).replace(/stroke='G'/g, `stroke='${g}'`);
    const ground = `<path d='M0 ${r1(h - 4)}H${w}' stroke='${c}' stroke-width='.9' opacity='.45'/>`;
    const body = `${ground}<g transform='translate(${r1(x0)} ${r1(h - 4 - 96 * k)}) scale(${r1(k * 1000) / 1000})' fill='none' stroke='${c}' stroke-width='${r1(1.1 / k * .9)}' stroke-linecap='round' stroke-linejoin='round'>${paint(art)}</g>`;
    const ak = Math.min(1.15, Math.max(1, W / 640)), tw = 96 * ak, th = 64 * ak;
    const top = `<g transform='scale(${r1(ak * 100) / 100})' fill='none' stroke='${c}' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'>${paint(acc)}</g>`;
    return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, top), w: tw, h: th, pos: `right ${Math.round(m * .4)}px top ${Math.round(m * .35)}px` }], reserveBottom: Math.max(0, h - m * .5) };
  }

  /* ---------- 各款装饰 ---------- */
  // 每款返回 { layers:[{img,w,h,pos}], reserveBottom }
  const DECORS = {
    none: { n: '无', draw: () => ({ layers: [] }) },

    branch: {
      n: '草木', draw(W, H, m, dark) {
        const col = dark ? '#b9c7a5' : '#5c6b45';
        const w = Math.min(W * .3, 200), h = Math.min(W * .27, 175);
        const R = rng(11), out = { stems: [], leaves: [] };
        growBranch(w + 6, -6, Math.PI * .78, h * .78, 3, R, out, { leafStep: 15, leafLen: 15 });
        const top = `<g fill='none' stroke='${col}' stroke-linecap='round' opacity='.55'>${out.stems.join('')}</g><path d='${out.leaves.join('')}' fill='${col}' fill-opacity='.16' stroke='${col}' stroke-opacity='.5' stroke-width='.7'/>`;
        const R2 = rng(5), out2 = { stems: [], leaves: [] };
        const w2 = w * .6, h2 = h * .55;
        growBranch(-6, h2 + 6, -Math.PI * .28, h2 * .8, 2, R2, out2, { leafStep: 13, leafLen: 12 });
        const bot = `<g fill='none' stroke='${col}' stroke-linecap='round' opacity='.5'>${out2.stems.join('')}</g><path d='${out2.leaves.join('')}' fill='${col}' fill-opacity='.14' stroke='${col}' stroke-opacity='.45' stroke-width='.7'/>`;
        return { layers: [{ img: svgURL(w, h, top), w, h, pos: 'right top' }, { img: svgURL(w2, h2, bot), w: w2, h: h2, pos: 'left bottom' }] };
      },
    },

    lily: {
      n: '百合', draw(W, H, m, dark) {
        const col = dark ? '#d8cfbd' : '#5a5348';
        const s = Math.min(W * .16, 110), w = s, h = s * 1.25;
        const cx = w * .52, cy = h * .34;
        let d = '';
        const petals = [[-2.2, 1], [-1.45, 1.08], [-.7, 1], [-2.75, .8], [-.15, .82], [1.9, .62]];
        for (const [a, k] of petals) {
          const L = s * .4 * k, c = Math.cos(a), sn = Math.sin(a), tx = cx + c * L, ty = cy + sn * L;
          const nx = -sn * L * .28, ny = c * L * .28;
          const curl = a < -1.4 ? 1 : -1;
          d += `<path d='M${r1(cx)} ${r1(cy)}C${r1(cx + c * L * .35 + nx)} ${r1(cy + sn * L * .35 + ny)} ${r1(tx + nx * .6)} ${r1(ty + ny * .6)} ${r1(tx + curl * nx * .3 + c * 6)} ${r1(ty + curl * ny * .3 + sn * 6)}C${r1(tx - nx * .4)} ${r1(ty - ny * .4)} ${r1(cx + c * L * .4 - nx)} ${r1(cy + sn * L * .4 - ny)} ${r1(cx)} ${r1(cy)}Z'/>`;
          d += `<path d='M${r1(cx)} ${r1(cy)}Q${r1(cx + c * L * .5 + nx * .2)} ${r1(cy + sn * L * .5 + ny * .2)} ${r1(tx)} ${r1(ty)}' stroke-width='.5' opacity='.6'/>`;
        }
        for (let i = 0; i < 5; i++) {
          const a = -1.9 + i * .28, L = s * .3;
          const tx = cx + Math.cos(a) * L, ty = cy + Math.sin(a) * L;
          d += `<path d='M${r1(cx)} ${r1(cy)}Q${r1(cx + Math.cos(a) * L * .6)} ${r1(cy + Math.sin(a) * L * .4)} ${r1(tx)} ${r1(ty)}' stroke-width='.5'/><ellipse cx='${r1(tx)}' cy='${r1(ty)}' rx='2.4' ry='1.1' transform='rotate(${r1(a * 57.3)} ${r1(tx)} ${r1(ty)})' fill='${col}' fill-opacity='.5'/>`;
        }
        d += `<path d='M${r1(cx)} ${r1(cy + 4)}C${r1(cx + 4)} ${r1(h * .6)} ${r1(cx - 10)} ${r1(h * .82)} ${r1(cx - 16)} ${r1(h - 2)}'/>`;
        d += `<path d='${leaf(cx - 2, h * .68, Math.PI * .85, s * .28, s * .05)}${leaf(cx - 6, h * .8, -.4, s * .3, s * .05)}' fill='${col}' fill-opacity='.08'/>`;
        const body = `<g transform='rotate(-14 ${r1(cx)} ${r1(cy)})' fill='none' stroke='${col}' stroke-width='.85' stroke-linecap='round' stroke-linejoin='round' opacity='.55'>${d}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: `right ${Math.round(m * .55)}px top ${Math.round(m * .45)}px` }] };
      },
    },

    plum: {
      n: '梅花', draw(W, H, m, dark) {
        const ink = dark ? '#cfc4b2' : '#3c302a', pet = dark ? '#e7a3ad' : '#c4495d';
        const k = Math.min(W * .3, 200) / 200, w = 200 * k, h = 230 * k;
        const P = (x, y) => `${r1(x * k)} ${r1(y * k)}`;
        const br = (pts, w0, w1) => pts.slice(1).map((p, i) => { const q = pts[i], sw = w0 + (w1 - w0) * i / Math.max(1, pts.length - 2); return `<path d='M${P(q[0], q[1])}L${P(p[0], p[1])}' stroke-width='${r1(sw * k)}'/>`; }).join('');
        const stems = br([[202, 230], [170, 196], [176, 160], [140, 128], [148, 92], [112, 60], [92, 30]], 6, 2)
          + br([[176, 160], [120, 170], [88, 160], [60, 172]], 3, 1.2) + br([[140, 128], [104, 118], [80, 96]], 2.6, 1.1)
          + br([[148, 92], [182, 70], [196, 44]], 2.4, 1.1) + br([[112, 60], [84, 64]], 1.8, 1);
        const blos = [[92, 30, 9], [84, 64, 8], [104, 118, 9], [80, 96, 7], [60, 172, 9], [120, 170, 8], [182, 70, 8], [196, 44, 7], [166, 192, 7], [140, 128, 7]];
        const fl = blos.map(([x, y, r], i) => `<g>${flower5(x * k, y * k, r * k, i * .7)}</g><circle cx='${r1(x * k)}' cy='${r1(y * k)}' r='${r1(1.6 * k)}' fill='${ink}' fill-opacity='.6' stroke='none'/>`).join('');
        const buds = [[100, 22], [70, 88], [50, 166], [190, 36], [90, 152], [128, 52]].map(([x, y]) => `<circle cx='${r1(x * k)}' cy='${r1(y * k)}' r='${r1(3.2 * k)}' fill='${pet}' fill-opacity='.55' stroke='none'/>`).join('');
        const body = `<g fill='none' stroke='${ink}' stroke-linecap='round' opacity='.5'>${stems}</g><g fill='${pet}' fill-opacity='.22' stroke='${pet}' stroke-opacity='.55' stroke-width='.6'>${fl}${buds}</g>`;
        // 右上角一小枝
        const tw = 90, th = 64;
        const acc = `<g fill='none' stroke='${ink}' stroke-linecap='round' opacity='.5'><path d='M92 6L62 20' stroke-width='2.2'/><path d='M62 20L40 16' stroke-width='1.5'/><path d='M62 20L20 32' stroke-width='1.3'/></g><g fill='${pet}' fill-opacity='.22' stroke='${pet}' stroke-opacity='.55' stroke-width='.6'>${flower5(62, 22, 7, .4)}${flower5(22, 33, 6, 1.1)}<circle cx='40' cy='14' r='2.6' fill-opacity='.55' stroke='none'/><circle cx='78' cy='10' r='2.2' fill-opacity='.55' stroke='none'/></g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'right bottom' }, { img: svgURL(tw, th, acc), w: tw, h: th, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
      },
    },

    bamboo: {
      n: '竹影', draw(W, H, m, dark) {
        const ink = dark ? '#c9d2bf' : '#34402e';
        const w = Math.min(W * .26, 170), h = Math.min(W * .4, 260);
        const R = rng(41);
        let d = '';
        const stalk = (x0, lean, wid, segs) => {
          let y = h + 4, x = x0;
          for (let i = 0; i < segs; i++) {
            const sl = h / segs * (.85 + R() * .3), x2 = x + lean * sl, y2 = y - sl;
            d += `<path d='M${r1(x)} ${r1(y - 2)}L${r1(x2)} ${r1(y2 + 2)}' stroke='${ink}' stroke-width='${wid}' stroke-opacity='.42' stroke-linecap='butt'/>`;
            d += `<path d='M${r1(x2 - wid * .7)} ${r1(y2 + 1)}q${r1(wid * .7)} -2 ${r1(wid * 1.4)} 0' stroke='${ink}' stroke-width='1.3' fill='none' stroke-opacity='.7'/>`;
            if (R() > .45 && i > 0) { // 一簇竹叶
              const side = R() > .5 ? 1 : -1;
              for (let k = 0; k < 3 + Math.floor(R() * 2); k++) {
                const a = (side > 0 ? -.35 : Math.PI + .35) + (R() - .5) * .9 + (k - 1) * .28 * side;
                d += `<path d='${leaf(x2, y2, a, 24 + R() * 14, 4.6)}' fill='${ink}' fill-opacity='.55' stroke='none'/>`;
              }
            }
            x = x2; y = y2;
          }
        };
        stalk(w * .35, .06, 5, 5); stalk(w * .6, -.04, 3.6, 4);
        const aw = 96, ah = 80;
        let acc = `<path d='M98 8Q70 12 46 22' stroke='${ink}' stroke-width='1.6' stroke-opacity='.5' fill='none'/>`;
        [[46, 22, 2.2], [46, 22, 2.6], [60, 17, 2.05], [60, 17, 2.45], [74, 13, 2.3], [46, 22, 1.85]].forEach(([x, y, a], i) => { acc += `<path d='${leaf(x, y, a, 26 + (i % 3) * 6, 4.4)}' fill='${ink}' fill-opacity='.5'/>`; });
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: 'left bottom' }, { img: svgURL(aw, ah, acc), w: aw, h: ah, pos: `right ${Math.round(m * .3)}px top ${Math.round(m * .25)}px` }] };
      },
    },

    ginkgo: {
      n: '银杏', draw(W, H, m, dark) {
        const col = dark ? '#e6c46a' : '#c9962e', st = dark ? '#d9c08a' : '#8a6a2a';
        const w = Math.min(W * .3, 200), h = Math.min(W * .3, 200);
        const R = rng(57);
        const fan = (x, y, sz, ang) => {
          const a = ang, c = Math.cos(a), sn = Math.sin(a);
          const P = (u, v) => `${r1(x + (u * c - v * sn) * sz)} ${r1(y + (u * sn + v * c) * sz)}`;
          let p = `<path d='M${P(0, 0)}L${P(0, -.55)}' stroke='${st}' stroke-width='.8' fill='none'/>`;
          p += `<path d='M${P(0, 0)}C${P(-.25, .2)} ${P(-.7, .45)} ${P(-.62, .95)}Q${P(-.3, 1.1)} ${P(-.04, .95)}L${P(0, .78)}L${P(.04, .95)}Q${P(.3, 1.1)} ${P(.62, .95)}C${P(.7, .45)} ${P(.25, .2)} ${P(0, 0)}Z' fill='${col}' fill-opacity='.38' stroke='${st}' stroke-width='.6'/>`;
          for (let k = -3; k <= 3; k++) p += `<path d='M${P(0, .05)}L${P(k * .15, .95)}' stroke='${st}' stroke-width='.3' opacity='.5'/>`;
          return p;
        };
        let d = '';
        const spots = [[.72, .2, 34, .5], [.45, .32, 26, -.4], [.84, .55, 24, 1.1], [.58, .72, 18, 2.4], [.28, .12, 20, .9], [.9, .86, 15, -.8]];
        for (const [fx, fy, sz, a] of spots) d += fan(w * fx, h * fy, sz * (.85 + R() * .3), a + (R() - .5) * .3);
        let bt = ''; [[22, 34, 22, 2.6], [52, 40, 18, .4], [80, 30, 15, -1.2]].forEach(([x, y, sz, a]) => { bt += fan(x, y, sz, a); });
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: `right ${Math.round(m * .3)}px top ${Math.round(m * .3)}px` }, { img: svgURL(110, 62, bt), w: 110, h: 62, pos: `left ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }] };
      },
    },

    dog: { n: '小狗', draw(W, H, m, dark) {
      const c = dark ? '#d8cdb8' : '#6a5440', red = dark ? '#e39a8a' : '#c0503c';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M40 104C28 104 26 74 38 62C48 52 72 52 82 62C94 74 92 104 80 104Z' fill='${c}' fill-opacity='.07'/>
        <circle cx='60' cy='42' r='19' fill='${c}' fill-opacity='.07'/>
        <path d='M44 30C34 30 30 46 34 58C38 60 42 56 43 50'/><path d='M76 30C86 30 90 46 86 58C82 60 78 56 77 50'/>
        <circle cx='53' cy='40' r='1.8' fill='${c}' stroke='none'/><circle cx='67' cy='40' r='1.8' fill='${c}' stroke='none'/>
        <ellipse cx='60' cy='47.5' rx='3.6' ry='2.6' fill='${c}' stroke='none'/><path d='M60 50.5V54M55 55q5 4 10 0'/>
        <path d='M52 80V102M68 80V102M47 103q5-3 10 0M63 103q5-3 10 0'/><path d='M82 94C100 92 104 78 98 70'/>
        <path d='M45 60q15 9 30 0' stroke='${red}' stroke-width='2'/><circle cx='60' cy='66' r='2.6' fill='${red}' fill-opacity='.6' stroke='none'/></g>`;
      const paw = (x, y, a) => `<g transform='translate(${x} ${y}) rotate(${a})' fill='${c}' fill-opacity='.3'><ellipse cx='0' cy='4' rx='5' ry='4'/><circle cx='-5.5' cy='-3' r='2'/><circle cx='-2' cy='-6' r='2'/><circle cx='2' cy='-6' r='2'/><circle cx='5.5' cy='-3' r='2'/></g>`;
      const acc = paw(16, 52, -30) + paw(38, 36, -20) + paw(58, 44, -30) + paw(80, 26, -20);
      const k = Math.min(W * .2, 140) / 120;
      return { layers: [{ img: svgURL(120 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 120 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(96, 62, acc), w: 96, h: 62, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
    } },
    cat: { n: '小猫', draw(W, H, m, dark) {
      const c = dark ? '#d8cdb8' : '#5e5048', y = dark ? '#e6b07a' : '#c98a4a';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M38 104C30 96 32 70 44 62C52 56 68 56 76 62C88 70 90 96 82 104Z' fill='${c}' fill-opacity='.07'/>
        <path d='M42 46C42 30 50 24 60 24C70 24 78 30 78 46C78 56 70 62 60 62C50 62 42 56 42 46Z' fill='${c}' fill-opacity='.07'/>
        <path d='M44 34L44 15L56 25M76 34L76 15L64 25'/><path d='M51 42q3-3 6 0M63 42q3-3 6 0'/>
        <path d='M58.5 47.5h3l-1.5 2z' fill='${c}'/><path d='M60 49.5q-2 3-5 2M60 49.5q2 3 5 2'/>
        <path d='M48 49l-12-2M48 52l-12 2M72 49l12-2M72 52l12 2' stroke-width='.8'/>
        <path d='M56 28l1 5M60 27v6M64 28l-1 5' stroke-width='.9'/><path d='M48 104q4-4 8 0M64 104q4-4 8 0'/>
        <path d='M82 100C102 104 110 86 98 77C94 74 89 78 93 82'/></g>`;
      const acc = `<g fill='none' stroke='${y}' stroke-width='1.1' stroke-linecap='round'><circle cx='62' cy='26' r='16' fill='${y}' fill-opacity='.12'/><path d='M48 20q14 8 28-2M47 30q15 8 30-4M54 12q8 14 4 30M66 11q-6 15 2 31'/><path d='M46 34C30 44 34 56 16 54C8 53 6 58 2 56'/></g>`;
      const k = Math.min(W * .2, 140) / 120;
      return { layers: [{ img: svgURL(120 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 120 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(84, 60, acc), w: 84, h: 60, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .3)}px` }] };
    } },
    elephant: { n: '大象', draw(W, H, m, dark) {
      const c = dark ? '#c9cfd6' : '#56606b', b = dark ? '#a9c8e0' : '#5a8cb8';
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M54 40C70 30 106 30 118 46C126 58 124 78 116 84V102H104V88H76V102H64V84C56 80 52 70 52 60' fill='${c}' fill-opacity='.07'/>
        <path d='M54 40C44 30 28 32 24 44C20 56 24 66 30 72C32 80 30 90 22 96C18 99 20 104 26 102C38 96 42 84 40 74C46 70 52 66 52 60' fill='${c}' fill-opacity='.07'/>
        <path d='M56 42C68 40 76 52 72 64C70 72 60 74 54 68' fill='${c}' fill-opacity='.06'/>
        <circle cx='37' cy='48' r='1.8' fill='${c}' stroke='none'/><path d='M36 66q6 4 12 1' stroke-width='1.6'/>
        <path d='M120 56q9 8 4 18M65 102h-3M105 102h-3'/></g>`;
      const acc = `<g fill='${b}' fill-opacity='.35' stroke='none'><path d='M30 40q-6 8 0 12q6-4 0-12z'/><path d='M46 26q-6 8 0 12q6-4 0-12z'/><path d='M62 34q-6 8 0 12q6-4 0-12z'/><path d='M50 4q-5 7 0 10q5-3 0-10z'/></g>`;
      const k = Math.min(W * .22, 160) / 140;
      return { layers: [{ img: svgURL(140 * k, 110 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 140 * k, h: 110 * k, pos: `right ${Math.round(m * .4)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(80, 56, acc), w: 80, h: 56, pos: `right ${Math.round(m * .4)}px top ${Math.round(m * .3)}px` }] };
    } },
    dragonfly: { n: '蜻蜓', draw(W, H, m, dark) {
      const c = dark ? '#b7d3cf' : '#3f6c69', g = dark ? '#c9d6a6' : '#5f7a3a';
      // 身体沿横轴（头在左、尾巴在右），四片翅膀都从胸口（tx,ty）长出来，画布四周留足空间不会被切掉
      const tx = 40, ty = 60;
      const wing = (dx, dy, len, wd) => {
        const a = Math.atan2(dy, dx) * 180 / Math.PI, cx = tx + Math.cos(a * Math.PI / 180) * len / 2, cy = ty + Math.sin(a * Math.PI / 180) * len / 2;
        return `<g transform='rotate(${r1(a)} ${r1(cx)} ${r1(cy)})'><ellipse cx='${r1(cx)}' cy='${r1(cy)}' rx='${r1(len / 2)}' ry='${wd}' fill='${c}' fill-opacity='.1'/><path d='M${r1(cx - len / 2 + 2)} ${r1(cy)}H${r1(cx + len / 2 - 3)}M${r1(cx - len * .1)} ${r1(cy - wd * .55)}L${r1(cx + len * .3)} ${r1(cy - wd * .2)}' stroke-width='.5'/></g>`;
      };
      const body = `<g transform='rotate(-20 70 60)' fill='none' stroke='${c}' stroke-width='1.1' stroke-linecap='round' stroke-linejoin='round'>
        ${wing(-.28, -1, 40, 7)}${wing(.22, -1, 37, 7.5)}${wing(-.28, 1, 40, 7)}${wing(.22, 1, 37, 7.5)}
        <circle cx='26' cy='60' r='5.2' fill='${c}' fill-opacity='.25'/><circle cx='24' cy='57.5' r='1.4' fill='${c}' stroke='none'/><circle cx='24' cy='62.5' r='1.4' fill='${c}' stroke='none'/>
        <ellipse cx='39' cy='60' rx='8' ry='4.6' fill='${c}' fill-opacity='.2'/>
        <path d='M47 60H122' stroke-width='2.3'/><path d='M57 57.6v4.8M67 57.6v4.8M77 57.6v4.8M87 57.6v4.8M97 57.6v4.8M107 57.6v4.8' stroke-width='.6'/><path d='M122 60l4 -2.2M122 60l4 2.2' stroke-width='.9'/></g>`;
      const reed = `<g fill='none' stroke='${g}' stroke-width='1.2' stroke-linecap='round'><path d='M20 110C22 80 18 50 26 20'/><path d='M40 110C40 84 44 60 40 36'/><path d='M58 110C56 90 62 74 70 58'/><path d='M8 110C14 96 6 86 0 80'/></g><g fill='${g}' fill-opacity='.35'><ellipse cx='26' cy='24' rx='3' ry='9'/><ellipse cx='40' cy='40' rx='3' ry='8'/></g>`;
      const k = Math.min(W * .22, 150) / 140;
      return { layers: [{ img: svgURL(140 * k, 120 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 140 * k, h: 120 * k, pos: `right ${Math.round(m * .25)}px top ${Math.round(m * .1)}px` }, { img: svgURL(76, 110, reed), w: 76, h: 110, pos: `left ${Math.round(m * .3)}px bottom 0` }] };
    } },
    butterfly: { n: '蝴蝶', draw(W, H, m, dark) {
      const c = dark ? '#e0cfa8' : '#6b5232', o = dark ? '#f0b36a' : '#d98c3f', pk = dark ? '#eaa3b4' : '#c95a78';
      const fly = (col) => `<g fill='none' stroke='${c}' stroke-width='1.1' stroke-linejoin='round' stroke-linecap='round'>
        <path d='M53 40C30 10 8 22 14 40C18 52 40 50 53 46Z' fill='${col}' fill-opacity='.2'/><path d='M57 40C80 10 102 22 96 40C92 52 70 50 57 46Z' fill='${col}' fill-opacity='.2'/>
        <path d='M53 48C36 52 24 70 34 78C44 84 52 66 54 52Z' fill='${col}' fill-opacity='.14'/><path d='M57 48C74 52 86 70 76 78C66 84 58 66 56 52Z' fill='${col}' fill-opacity='.14'/>
        <ellipse cx='55' cy='46' rx='2.6' ry='15' fill='${c}' fill-opacity='.35'/><path d='M54 32C50 20 44 16 40 14M56 32C60 20 66 16 70 14'/>
        <circle cx='40' cy='14' r='1.4' fill='${c}'/><circle cx='70' cy='14' r='1.4' fill='${c}'/>
        <circle cx='28' cy='30' r='3' fill='${c}' fill-opacity='.35'/><circle cx='82' cy='30' r='3' fill='${c}' fill-opacity='.35'/><circle cx='38' cy='68' r='2' fill='${c}' fill-opacity='.35'/><circle cx='72' cy='68' r='2' fill='${c}' fill-opacity='.35'/></g>`;
      const k = Math.min(W * .17, 120) / 110;
      const sm = `<g transform='translate(66 0) scale(.5) rotate(18 55 45)'>${fly(pk)}</g><g fill='${pk}' fill-opacity='.22' stroke='${pk}' stroke-opacity='.5' stroke-width='.6'>${flower5(20, 70, 7, .3)}${flower5(44, 82, 5.5, 1)}</g><path d='M20 76V100M44 86V100' stroke='${c}' stroke-opacity='.4' fill='none'/>`;
      return { layers: [{ img: svgURL(110 * k, 90 * k, `<g transform='scale(${r1(k * 100) / 100}) rotate(-12 55 45)'>${fly(o)}</g>`), w: 110 * k, h: 90 * k, pos: `right ${Math.round(m * .35)}px top ${Math.round(m * .25)}px` }, { img: svgURL(124, 100, sm), w: 124, h: 100, pos: `left ${Math.round(m * .3)}px bottom ${Math.round(m * .1)}px` }] };
    } },

    /* ---------- 名车：侧面线描，停在右下角 ---------- */
    ae86: { n: 'AE86', draw(W, H, m, dark) {
      const c = dark ? '#d6d9de' : '#3e434a', y = dark ? '#f0c95a' : '#d9a520';
      // 掀背小车，上白下黑的熊猫配色，前面一只跳灯
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M8 52L10 40Q11 36 16 35L46 33L60 20Q62 18 66 18H100Q104 18 110 22.5L138 35Q143 37 144 41L144 52Z' fill='${c}' fill-opacity='.06'/>
        <path d='M9 45H144V52H9Z' fill='${c}' fill-opacity='.32' stroke='none'/>
        <path d='M63 33L72 22H91V33ZM95 22H101Q105 22 109 25.5L125 33H95Z' fill='${c}' fill-opacity='.14'/>
        <path d='M93 22V45M62 33H128'/><path d='M136 34.5L142 37' stroke-width='.8'/><path d='M14 36h10l-1 3h-9z' fill='${y}' fill-opacity='.55'/><path d='M133 38h7v3h-8z' stroke-width='.9'/>
        <circle cx='36' cy='52' r='9.5' fill='${dark ? '#2a2c30' : '#fbfaf6'}'/><circle cx='36' cy='52' r='4'/><circle cx='118' cy='52' r='9.5' fill='${dark ? '#2a2c30' : '#fbfaf6'}'/><circle cx='118' cy='52' r='4'/>
        <path d='M2 62.5H150' stroke-width='.9' opacity='.6'/><path d='M150 30h10M152 38h12M150 46h8' stroke-width='.8' opacity='.5'/></g>`;
      // 右上角：一块「前方弯道」的路牌
      const acc = `<g fill='none' stroke='${c}' stroke-width='1.1' stroke-linejoin='round'><path d='M30 6L52 28L30 50L8 28Z' fill='${y}' fill-opacity='.22'/><path d='M24 40C24 30 36 32 36 22C36 18 34 16 33 15' stroke-width='1.6' stroke-linecap='round'/><path d='M29 15L33 13L35 17' stroke-width='1.3'/><path d='M30 50V60' /></g>`;
      const k = Math.min(W * .3, 180) / 165;
      return { layers: [{ img: svgURL(165 * k, 68 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 165 * k, h: 68 * k, pos: `right ${Math.round(m * .35)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(60, 62, acc), w: 60, h: 62, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .3)}px` }] };
    } },
    s2000: { n: 'S2000', draw(W, H, m, dark) {
      const c = dark ? '#e6c8c4' : '#5a3434', r = dark ? '#f07a72' : '#c8352f';
      // 低趴的敞篷跑车：长车头、短车尾，座椅后面两个防滚架
      const body = `<g fill='none' stroke='${c}' stroke-width='1.3' stroke-linecap='round' stroke-linejoin='round'>
        <path d='M6 50L8 42Q9 38 16 37L52 33L70 28Q74 27 78 28L96 31H128Q140 32 146 38L148 50Z' fill='${r}' fill-opacity='.12'/>
        <path d='M68 31L77 23.4H80' stroke-width='1.5'/><path d='M84 30Q90 24 96 30M98 31Q103 25 108 31' stroke-width='1.6'/><path d='M80 30V36' stroke-width='.9'/>
        <path d='M16 41L40 39' stroke-width='.9'/><path d='M12 39h9l-1 2.4h-8.5z' fill='${r}' fill-opacity='.45'/><path d='M138 40h7v2.4h-7z' fill='${r}' fill-opacity='.55'/>
        <path d='M54 36H136' stroke-width='.8' opacity='.7'/>
        <circle cx='34' cy='50' r='9.5' fill='${dark ? '#2a2c30' : '#fbfaf6'}'/><circle cx='34' cy='50' r='4.2'/><path d='M34 41.5V58.5M25.5 50H42.5' stroke-width='.6'/>
        <circle cx='122' cy='50' r='9.5' fill='${dark ? '#2a2c30' : '#fbfaf6'}'/><circle cx='122' cy='50' r='4.2'/><path d='M122 41.5V58.5M113.5 50H130.5' stroke-width='.6'/>
        <path d='M2 60.5H152' stroke-width='.9' opacity='.6'/><path d='M154 34h10M156 42h12M154 50h8' stroke-width='.8' opacity='.5'/></g>`;
      // 右上角：一面方格旗
      let flag = '';
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) flag += `<rect x='${14 + i * 8}' y='${8 + j * 7 + i * 1.2}' width='8' height='7' fill='${c}' fill-opacity='.45'/>`;
      const acc = `<g fill='none' stroke='${c}' stroke-width='1.1' stroke-linejoin='round'><path d='M14 8Q30 4 46 13V34Q30 26 14 30Z' fill='${c}' fill-opacity='.05'/>${flag}<path d='M14 4V58' stroke-width='1.5' stroke-linecap='round'/></g>`;
      const k = Math.min(W * .3, 180) / 168;
      return { layers: [{ img: svgURL(168 * k, 66 * k, `<g transform='scale(${r1(k * 100) / 100})'>${body}</g>`), w: 168 * k, h: 66 * k, pos: `right ${Math.round(m * .35)}px bottom ${Math.round(m * .3)}px` }, { img: svgURL(54, 60, acc), w: 54, h: 60, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .3)}px` }] };
    } },


    /* ---------- 球类（页底器材 + 右上角飞起来的球） ---------- */
    basketball: { n: '篮球', draw: (W, H, m, dark) => sport(W, H, m, dark, 120, `
        <path d='M60 52V96' stroke-width='3' opacity='.55'/><path d='M48 96H72'/><path d='M56 96L60 84L64 96' stroke-width='.8'/>
        <path d='M22 6H98V52H22Z' fill='#ffffff' fill-opacity='.35'/><path d='M48 30H72V46H48Z' stroke-width='.8'/>
        <ellipse cx='60' cy='55' rx='15' ry='3.2' stroke='O' stroke-width='1.6'/>
        <path d='M45.5 56L49 74M51 57.6L52.6 75M56 58.2L57 75.6M64 58.2L63 75.6M69 57.6L67.4 75M74.5 56L71 74' stroke-width='.6'/>
        <path d='M47 62Q60 66 73 62M48 68Q60 71.5 72 68M49 74Q60 77 71 74' stroke-width='.55'/>
        <path d='M0 96H22M98 96H120' stroke-width='.6' opacity='.5'/>`,
      // 投篮：一道虚线抛物线，篮球带着旋转飞向篮筐
      `<path d='M6 60C14 30 34 14 56 16' stroke-dasharray='2 3.2' stroke-width='.9' opacity='.55'/>
        <circle cx='70' cy='22' r='13' fill='O' fill-opacity='.32' stroke='O'/>
        <path d='M57 22H83M70 9V35' stroke='O' stroke-width='.9'/><path d='M60.6 12.8Q66 22 60.6 31.2M79.4 12.8Q74 22 79.4 31.2' stroke='O' stroke-width='.9'/>
        <path d='M48 30q-4 2-7 1M50 36q-4 2-8 2' stroke-width='.8' opacity='.5'/><path d='M86 8q3 2 3 6M89 4q4 3 4 9' stroke-width='.7' opacity='.45'/>`,
      ['#d9702b', '#f0a060']) },
    football: { n: '足球', draw: (W, H, m, dark) => sport(W, H, m, dark, 180, `
        <path d='M30 96V30H150V96' stroke-width='2.4'/><path d='M30 30L42 40V90M150 30L138 40V90M42 40H138M42 90H138M30 96L42 90M150 96L138 90' stroke-width='.8'/>
        <g stroke-width='.45' opacity='.7'><path d='M50 40V90M60 40V90M70 40V90M80 40V90M90 40V90M100 40V90M110 40V90M120 40V90M130 40V90'/><path d='M42 48H138M42 56H138M42 64H138M42 72H138M42 80H138'/>
        <path d='M30 40L42 44M30 52L42 54M30 64L42 66M30 76L42 78M150 40L138 44M150 52L138 54M150 64L138 66M150 76L138 78'/></g>
        <path d='M2 96q2-5 4 0q2-6 4 0M14 96q2-4 4 0M160 96q2-5 4 0q2-6 4 0M174 96q2-4 4 0' stroke='G' stroke-width='.8'/>`,
      // 一脚远射：足球旋转着飞过来，后面拖着弧线
      `<path d='M4 58C20 50 36 36 52 28' stroke-width='.9' stroke-dasharray='2 3.2' opacity='.55'/><path d='M8 46C22 40 34 30 46 22' stroke-width='.7' opacity='.35'/>
        <circle cx='68' cy='22' r='14' fill='#ffffff' fill-opacity='.5'/>
        <path d='M68 15.5L74.2 20L71.8 27.3H64.2L61.8 20Z' fill='C' fill-opacity='.75' stroke-width='.8'/>
        <path d='M68 15.5V8.3M74.2 20L81.2 17.8M71.8 27.3L76 33.4M64.2 27.3L60 33.4M61.8 20L54.8 17.8' stroke-width='.8'/>
        <path d='M63 9.3L68 8.3L73 9.3M80 13L81.6 17.8L81.4 23M78 31.8L76 33.4L71 35.6M65 35.6L60 33.4L58 31.8M54.6 23L54.4 17.8L56 13' fill='C' fill-opacity='.35' stroke-width='.7'/>
        <path d='M84 30q4 2 6 6M86 24q5 1 8 4' stroke-width='.7' opacity='.45'/>`,
      ['#3e7a3a', '#9fd08a']) },
    volleyball: { n: '排球', draw: (W, H, m, dark) => sport(W, H, m, dark, 190, `
        <path d='M12 14V96M178 14V96' stroke-width='2.4'/><path d='M6 96H18M172 96H184'/>
        <path d='M12 18H178' stroke-width='2.8'/><path d='M12 18H178' stroke='#ffffff' stroke-width='1.2' opacity='.6'/>
        <path d='M12 48H178' stroke-width='1.2'/>
        <g stroke-width='.45' opacity='.7'><path d='M12 25H178M12 31H178M12 37H178M12 43H178'/>${Array.from({ length: 27 }, (_, i) => `<path d='M${r1(18 + i * 6)} 20V48'/>`).join('')}</g>
        <path d='M38 15V51M152 15V51' stroke='O' stroke-width='1.6'/><path d='M38 9V15M152 9V15' stroke='O' stroke-width='1.2'/>
        <path d='M12 18L-4 96M178 18L194 96' stroke-width='.5' opacity='.5'/>`,
      // 扣球：排球高高飞起，三片弧形拼块
      `<path d='M8 56C16 40 26 30 40 24' stroke-width='.9' stroke-dasharray='2 3.2' opacity='.55'/>
        <circle cx='62' cy='26' r='15' fill='O' fill-opacity='.2' stroke='O'/>
        <path d='M62 11C56 18 55 28 62 26C70 24 72 32 75.6 35.6M47.2 24C53 22 60 22 62 26C64 30 59 37 52 37.6M62 26C67 20 75 18 77 23' stroke='O' stroke-width='.95'/>
        <path d='M49.2 17.4Q56 15 62 11M75.4 33Q77 28 77 23' stroke='O' stroke-width='.7' opacity='.7'/>
        <path d='M84 12l4-3M86 20l5-1M84 30l4 2' stroke-width='.8' opacity='.5'/>`,
      ['#2f6fb0', '#8cc0f0']) },
    tennis: { n: '网球', draw: (W, H, m, dark) => sport(W, H, m, dark, 200, `
        <path d='M10 56V96M190 56V96' stroke-width='2.4'/>
        <path d='M10 58Q100 64 190 58' stroke-width='2.6'/><path d='M10 58Q100 64 190 58' stroke='#ffffff' stroke-width='1.1' opacity='.65'/>
        <g stroke-width='.4' opacity='.65'>${Array.from({ length: 30 }, (_, i) => `<path d='M${r1(16 + i * 6)} ${r1(59.4 + 12 * ((16 + i * 6 - 10) / 180) * (1 - (16 + i * 6 - 10) / 180))}V94'/>`).join('')}<path d='M10 66Q100 71 190 66M10 74Q100 78 190 74M10 82Q100 85 190 82M10 90Q100 92 190 90'/></g>
        <path d='M100 61.6V94' stroke-width='1.6'/><path d='M10 94H190' stroke-width='1'/>
        <path d='M0 96H200' stroke='G' stroke-width='.9' opacity='.6'/>`,
      // 网球拍 + 一颗刚被击出的网球
      `<g transform='rotate(-38 34 30)'><ellipse cx='34' cy='22' rx='13' ry='17' fill='C' fill-opacity='.05' stroke-width='1.6'/>
        <path d='M27 7V37M31 5.4V38.8M35 5V39M39 5.6V38.6M23 10V34M45 10V34' stroke-width='.4'/><path d='M21.5 14H46.5M21 19H47M21 24H47M21.6 29H46.4M23 34H45' stroke-width='.4'/>
        <path d='M30 38.4L32 46H36L38 38.4' stroke-width='1.1'/><path d='M32 46V62H36V46Z' fill='C' fill-opacity='.45' stroke-width='1'/></g>
        <circle cx='74' cy='18' r='8.5' fill='O' fill-opacity='.55' stroke='O'/><path d='M66.4 14.6Q74 18 70 25.6M81.6 21.4Q74 18 78 10.4' stroke='#ffffff' stroke-width='1.1' opacity='.85'/>
        <path d='M56 26q4-1 7-4M58 32q5-1 9-5' stroke-width='.8' opacity='.5'/>`,
      ['#a8b82a', '#dceb6a']) },
    pingpong: { n: '乒乓球', draw: (W, H, m, dark) => sport(W, H, m, dark, 180, `
        <path d='M10 52H170V58H10Z' fill='C' fill-opacity='.22' stroke-width='1.1'/><path d='M10 52H170' stroke='#ffffff' stroke-width='.8' opacity='.7'/>
        <path d='M90 52V58' stroke='#ffffff' stroke-width='.7' opacity='.7'/>
        <path d='M90 40V52' stroke-width='1.3'/><path d='M84 40H96V52H84Z' fill='C' fill-opacity='.08' stroke-width='.6'/><path d='M84 44H96M84 48H96M87 40V52M90 40V52M93 40V52' stroke-width='.35'/>
        <path d='M22 58L18 96M158 58L162 96M30 58L36 96M150 58L144 96' stroke-width='1.6'/><path d='M18 96h-4M162 96h4M36 96h3M144 96h-3' stroke-width='1.4'/>
        <path d='M24 76H34M146 76H156' stroke-width='.8'/>`,
      // 球拍 + 一颗弹起来的乒乓球（虚线画出弹跳）
      `<g transform='rotate(28 30 30)'><circle cx='30' cy='22' r='15' fill='O' fill-opacity='.45' stroke='O' stroke-width='1.3'/>
        <path d='M26 36.4Q30 39 34 36.4L33.4 58Q30 60 26.6 58Z' fill='#b08452' fill-opacity='.65' stroke-width='1'/><path d='M28 44H32M28 50H32' stroke-width='.5'/></g>
        <path d='M50 56Q56 30 66 44Q72 20 80 26' stroke-dasharray='2 3' stroke-width='.85' opacity='.55'/>
        <circle cx='82' cy='22' r='4.6' fill='#ffb24a' fill-opacity='.85' stroke='#c87a1e' stroke-width='.8'/>
        <path d='M88 14l3-3M90 20l4-1' stroke-width='.7' opacity='.5'/>`,
      ['#c8352f', '#f07a72']) },

    /* ---------- 城市地标（页底一条线描 + 右上角太阳飞鸟） ---------- */
    london: { n: '伦敦塔桥', draw: (W, H, m, dark) => landmark(W, H, m, dark, 176, `
        <path d='M36 88V34H54V88M122 88V34H140V88' fill='C' fill-opacity='.08'/><path d='M34 34L45 14L56 34M120 34L131 14L142 34'/><path d='M45 14V8M131 14V8'/>
        <path d='M36 34h-3v-6M54 34h3v-6M122 34h-3v-6M140 34h3v-6'/><path d='M42 50h6v10h-6zM128 50h6v10h-6z' stroke-width='.6'/>
        <path d='M54 38H122M54 44H122' stroke-width='1.2'/><path d='M54 70H122M2 70H36M140 70H174'/>
        <path d='M2 54C16 56 28 62 36 70M174 54C160 56 148 62 140 70M54 38C40 50 22 58 2 60M122 38C136 50 154 58 174 60' stroke-width='.8'/>
        <path d='M54 88Q88 76 122 88'/>`, 'sunrise') },
    liberty: { n: '自由女神', draw: (W, H, m, dark) => landmark(W, H, m, dark, 84, `
        <path d='M22 96H62M26 96V72H58V96M30 72V64H54V72' fill='C' fill-opacity='.06'/>
        <path d='M33 64C32 54 30 44 32 36H50C52 44 52 54 51 64Z' fill='C' fill-opacity='.1'/><circle cx='41' cy='29' r='5'/>
        <path d='M41 23V17M36 24L32 19M46 24L50 19M33 27L28 25M49 27L54 25'/>
        <path d='M48 36L55 12' stroke-width='2'/><path d='M55 12C51 8 54 4 56 1C58 5 59 8 55 12Z' fill='C' fill-opacity='.35'/>
        <path d='M33 40L27 48L31 54' /><path d='M25 46h8v10h-8z' stroke-width='.8'/>`, 'plane') },
    pearl: { n: '东方明珠', draw: (W, H, m, dark) => landmark(W, H, m, dark, 70, `
        <path d='M35 70L18 96M35 70L52 96M35 74V96M24 86L46 86' />
        <circle cx='35' cy='62' r='11' fill='C' fill-opacity='.12'/><path d='M33 51V37M37 51V37'/>
        <circle cx='35' cy='30' r='8' fill='C' fill-opacity='.12'/><path d='M34 22V15M36 22V15'/><circle cx='35' cy='12' r='3.5' fill='C' fill-opacity='.2'/><path d='M35 8V-2'/>
        <path d='M10 96H60'/>`, 'neon') },
    tokyo: { n: '东京塔', draw: (W, H, m, dark) => landmark(W, H, m, dark, 76, `
        <path d='M6 96C20 70 30 40 35 12M70 96C56 70 46 40 41 12' fill='none'/><path d='M38 12V0'/>
        <path d='M20 66H56V58H20Z' fill='O' fill-opacity='.25'/><path d='M30 32H46V27H30Z' fill='O' fill-opacity='.25'/>
        <path d='M12 84L56 66M64 84L20 66M22 58L44 34M54 58L32 34M14 84H62' stroke-width='.6'/>
        <path d='M2 96H74'/>`, 'fuji') },

    sea: {
      n: '大海', draw(W, H, m, dark) {
        const col = dark ? '#9fbdd1' : '#2f6185';
        const h = Math.round(H * .11), w = W;
        const R = rng(3);
        let d = '';
        for (let k = 0; k < 6; k++) {
          const base = h * (.32 + k * .13), A = 4 + k * 1.6, f = (2 * Math.PI) / (60 + k * 22), ph = R() * 6;
          let p = `M0 ${r1(base)}`;
          for (let x = 0; x <= w + 8; x += 8) p += `L${x} ${r1(base + Math.sin(x * f + ph) * A + Math.sin(x * f * 2.3 + ph) * A * .25)}`;
          d += `<path d='${p}' stroke-width='${r1(.7 + k * .12)}' opacity='${r1(.45 + k * .08)}'/>`;
          if (k < 3) {
            p += `L${w} ${h}L0 ${h}Z`;
            d += `<path d='${p}' fill='${col}' fill-opacity='${.035 + k * .015}' stroke='none'/>`;
          }
        }
        // 北斋式浪花卷
        for (let i = 0; i < 5; i++) {
          const x = w * (.1 + i * .2 + (R() - .5) * .06), y = h * (.36 + R() * .12), r = 6 + R() * 5;
          d += `<path d='M${r1(x - r * 2)} ${r1(y + r * 1.3)}Q${r1(x - r)} ${r1(y - r * 1.2)} ${r1(x + r * .6)} ${r1(y - r * .4)}A${r1(r * .55)} ${r1(r * .55)} 0 1 1 ${r1(x + r * .2)} ${r1(y + r * .5)}'/>`;
          for (let j = 0; j < 3; j++) d += `<circle cx='${r1(x + r * (.9 + j * .35))}' cy='${r1(y - r * (.9 - j * .2))}' r='.9' fill='${col}'/>`;
        }
        // 海鸥
        const gulls = `<g opacity='.5'>${[[.72, .1], [.79, .04], [.86, .13]].map(([gx, gy]) => { const x = w * gx, y = h * gy; return `<path d='M${r1(x - 6)} ${r1(y)}Q${r1(x - 3)} ${r1(y - 4)} ${r1(x)} ${r1(y)}Q${r1(x + 3)} ${r1(y - 4)} ${r1(x + 6)} ${r1(y)}'/>`; }).join('')}</g>`;
        const body = `<g fill='none' stroke='${col}' stroke-linecap='round' stroke-linejoin='round'>${d}${gulls}</g>`;
        const tw = 96, th = 56;
        const tr = `<g fill='none' stroke='${col}' stroke-linecap='round'><circle cx='70' cy='22' r='11' fill='${col}' fill-opacity='.08' stroke-width='.8'/><path d='M52 22h-6M94 22h-6M70 4v-3M70 43v3M58 10l-3-3M82 34l3 3M82 10l3-3M58 34l-3 3' stroke-width='.7' opacity='.6'/>${[[20, 30], [33, 22], [12, 42]].map(([x, y]) => `<path d='M${x - 6} ${y}Q${x - 3} ${y - 4} ${x} ${y}Q${x + 3} ${y - 4} ${x + 6} ${y}' stroke-width='.9'/>`).join('')}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .55) };
      },
    },

    mountain: {
      n: '山脉', draw(W, H, m, dark) {
        const col = dark ? '#b4bfcb' : '#45525f';
        const h = Math.round(H * .12), w = W;
        const R = rng(17);
        const ridge = (base, amp, rough) => {
          let pts = [[0, base], [w, base]];
          for (let it = 0; it < 7; it++) {
            const np = [];
            for (let i = 0; i < pts.length - 1; i++) {
              const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
              np.push(pts[i], [(x1 + x2) / 2, (y1 + y2) / 2 + (R() - .5) * amp * Math.pow(rough, it)]);
            }
            np.push(pts[pts.length - 1]); pts = np;
          }
          return pts;
        };
        let d = '';
        const layers = [[h * .42, h * .9, .58, .35, .05], [h * .6, h * .6, .55, .5, .07], [h * .8, h * .35, .5, .7, .1]];
        // 太阳
        d += `<circle cx='${r1(w * .74)}' cy='${r1(h * .22)}' r='${r1(h * .1)}' fill='${col}' fill-opacity='.06' stroke-width='.8' opacity='.5'/>`;
        for (const [base, amp, rough, op, fo] of layers) {
          const pts = ridge(base, amp, rough).map(([x, y]) => [x, Math.max(h * .12, Math.min(h * .98, y))]);
          const line = 'M' + pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L');
          d += `<path d='${line}L${w} ${h}L0 ${h}Z' fill='${col}' fill-opacity='${fo}' stroke='none'/>`;
          d += `<path d='${line}' stroke-width='.9' opacity='${op}'/>`;
          // 山体排线
          for (let i = 2; i < pts.length - 2; i += 3) {
            const [x, y] = pts[i]; if (pts[i - 2][1] < y) continue;
            d += `<path d='M${r1(x)} ${r1(y + 3)}l${r1(-4 - R() * 6)} ${r1(8 + R() * 10)}' stroke-width='.5' opacity='${op * .6}'/>`;
          }
        }
        d += `<g opacity='.45'>${[[.22, .2], [.27, .14], [.3, .23]].map(([gx, gy]) => { const x = w * gx, y = h * gy; return `<path d='M${r1(x - 4)} ${r1(y)}Q${r1(x - 2)} ${r1(y - 3)} ${r1(x)} ${r1(y)}Q${r1(x + 2)} ${r1(y - 3)} ${r1(x + 4)} ${r1(y)}'/>`; }).join('')}</g>`;
        const body = `<g fill='none' stroke='${col}' stroke-linecap='round' stroke-linejoin='round'>${d}</g>`;
        const tw = 90, th = 56;
        const tr = `<g fill='none' stroke='${col}' stroke-linecap='round'><path d='M74 8a14 14 0 1 0 8 24a11 11 0 1 1 -8 -24z' fill='${col}' fill-opacity='.1' stroke-width='.9'/><circle cx='40' cy='12' r='.9' fill='${col}'/><circle cx='52' cy='40' r='.7' fill='${col}'/><circle cx='30' cy='30' r='.6' fill='${col}'/>${[[14, 40], [24, 33]].map(([x, y]) => `<path d='M${x - 5} ${y}Q${x - 2.5} ${y - 3} ${x} ${y}Q${x + 2.5} ${y - 3} ${x + 5} ${y}' stroke-width='.8'/>`).join('')}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'left bottom' }, { img: svgURL(tw, th, tr), w: tw, h: th, pos: `right ${Math.round(m * .45)}px top ${Math.round(m * .4)}px` }], reserveBottom: Math.max(0, h - m * .5) };
      },
    },

    mucha: {
      n: '穆夏', draw(W, H, m, dark, bg) {
        const gold = dark ? '#d9b97c' : '#a07a3c', rose = dark ? '#e3b0a6' : '#bf7f72', sage = dark ? '#b7c4a4' : '#7d8f66';
        const i = Math.max(10, Math.round(m * .36)), th = Math.round(m * 1.15), w = W;
        const R = rng(9);
        // 顶部：框线 + 拱 + 光环 + 角上的鞭形曲线
        let t = '';
        const hx = w / 2, hr = Math.min(m * .62, 48), hy = i + 2;
        t += `<path d='M${i} ${th}V${i + 14}Q${i} ${i} ${i + 14} ${i}H${r1(hx - hr * 1.5)}Q${r1(hx - hr * 1.1)} ${i} ${r1(hx - hr)} ${r1(hy)}M${r1(hx + hr)} ${r1(hy)}Q${r1(hx + hr * 1.1)} ${i} ${r1(hx + hr * 1.5)} ${i}H${w - i - 14}Q${w - i} ${i} ${w - i} ${i + 14}V${th}' stroke='${gold}' stroke-width='1.3'/>`;
        t += `<path d='M${i + 5} ${th}V${i + 18}Q${i + 5} ${i + 5} ${i + 18} ${i + 5}H${r1(hx - hr * 1.45)}M${r1(hx + hr * 1.45)} ${i + 5}H${w - i - 18}Q${w - i - 5} ${i + 5} ${w - i - 5} ${i + 18}V${th}' stroke='${gold}' stroke-width='.6'/>`;
        // 光环
        t += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr)}' fill='${bg}' stroke='${gold}' stroke-width='1.2'/>`;
        t += `<circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr * .8)}' stroke='${gold}' stroke-width='.6'/>`;
        for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2; t += `<circle cx='${r1(hx + Math.cos(a) * hr * .9)}' cy='${r1(hy + Math.sin(a) * hr * .9)}' r='1' fill='${gold}' stroke='none'/>`; }
        for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; t += `<path d='M${r1(hx + Math.cos(a) * hr * .3)} ${r1(hy + Math.sin(a) * hr * .3)}L${r1(hx + Math.cos(a) * hr * .72)} ${r1(hy + Math.sin(a) * hr * .72)}' stroke='${gold}' stroke-width='.5'/>`; }
        t += `<g fill='${rose}' fill-opacity='.35' stroke='${rose}' stroke-width='.7'>${flower5(hx, hy, hr * .28, -Math.PI / 2)}</g><circle cx='${r1(hx)}' cy='${r1(hy)}' r='${r1(hr * .09)}' fill='${gold}' stroke='none'/>`;
        // 角：鞭形曲线 + 叶 + 小花
        const corner = (sx) => {
          const x0 = sx > 0 ? i : w - i, y0 = i, s = sx;
          let c = `<path d='M${x0} ${y0 + 30}C${x0 + s * 6} ${y0 + 8} ${x0 + s * 30} ${y0 + 4} ${x0 + s * 44} ${y0 + 18}C${x0 + s * 54} ${y0 + 28} ${x0 + s * 44} ${y0 + 42} ${x0 + s * 34} ${y0 + 36}C${x0 + s * 26} ${y0 + 31} ${x0 + s * 32} ${y0 + 22} ${x0 + s * 38} ${y0 + 26}' stroke='${gold}' stroke-width='.9'/>`;
          c += `<path d='${leaf(x0 + s * 8, y0 + 40, s > 0 ? .9 : Math.PI - .9, 22, 5)}${leaf(x0 + s * 52, y0 + 10, s > 0 ? .2 : Math.PI - .2, 20, 5)}' fill='${sage}' fill-opacity='.25' stroke='${sage}' stroke-width='.6'/>`;
          c += `<g fill='${rose}' fill-opacity='.35' stroke='${rose}' stroke-width='.6'>${flower5(x0 + s * 20, y0 + 20, 7, R())}</g><circle cx='${x0 + s * 20}' cy='${y0 + 20}' r='1.6' fill='${gold}' stroke='none'/>`;
          return c;
        };
        t += corner(1) + corner(-1);
        // 底部：框线 + 一排花叶
        const bh = th;
        let b = `<path d='M${i} 0V${bh - i - 14}Q${i} ${bh - i} ${i + 14} ${bh - i}H${w - i - 14}Q${w - i} ${bh - i} ${w - i} ${bh - i - 14}V0' stroke='${gold}' stroke-width='1.3'/>`;
        b += `<path d='M${i + 5} 0V${bh - i - 18}Q${i + 5} ${bh - i - 5} ${i + 18} ${bh - i - 5}H${w - i - 18}Q${w - i - 5} ${bh - i - 5} ${w - i - 5} ${bh - i - 18}V0' stroke='${gold}' stroke-width='.6'/>`;
        const n = Math.max(5, Math.round((w - 2 * i) / 70)), y = bh - i - 18;
        for (let k = 0; k < n; k++) {
          const x = i + 30 + (w - 2 * i - 60) * k / (n - 1);
          b += `<path d='${leaf(x, y, -Math.PI / 2 - .55, 16, 4)}${leaf(x, y, -Math.PI / 2 + .55, 16, 4)}' fill='${sage}' fill-opacity='.22' stroke='${sage}' stroke-width='.55'/>`;
          b += k % 2 ? `<g fill='${rose}' fill-opacity='.3' stroke='${rose}' stroke-width='.55'>${flower5(x, y - 14, 5.5, R())}</g><circle cx='${r1(x)}' cy='${r1(y - 14)}' r='1.3' fill='${gold}' stroke='none'/>` : `<path d='M${r1(x)} ${r1(y)}V${r1(y - 20)}' stroke='${gold}' stroke-width='.6'/><circle cx='${r1(x)}' cy='${r1(y - 22)}' r='2.2' stroke='${gold}' stroke-width='.6'/>`;
        }
        const g = (body) => `<g fill='none' stroke-linecap='round' stroke-linejoin='round' opacity='.8'>${body}</g>`;
        return {
          layers: [
            { img: svgURL(w, th, g(t)), w, h: th, pos: 'left top' },
            { img: svgURL(w, bh, g(b)), w, h: bh, pos: 'left bottom' },
            ...[[i - .65, 1.3], [w - i - .65, 1.3], [i + 4.7, .6], [w - i - 5.3, .6]].map(([x, lw]) => ({ img: '', color: gold, w: lw, h: `calc(100% - ${2 * th}px)`, pos: `${r1(x)}px ${th}px` })),
          ],
          sideMid: true, reserveTop: 0, reserveBottom: 0,
        };
      },
    },
  };
  // 穆夏边线需要淡一点：用带透明度的颜色代替
  const fade = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };

  const cache = {};
  function decorFor(id, W, H, m, dark, bg) {
    const D = DECORS[id] || DECORS.none;
    const key = [id, W, H, m, dark, bg].join('|');
    if (!cache[key]) {
      const r = D.draw(W, H, m, dark, bg);
      r.layers.forEach(l => { if (l.color) l.img = `linear-gradient(${fade(l.color, .42)},${fade(l.color, .42)})`; });
      // 边线要避开顶部和底部已经画好的部分
      cache[key] = r;
    }
    return cache[key];
  }
  /* ---------- 纸张自带的版式（航空信纸、明信片、笔记本） ---------- */
  const rawSVG = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${r1(w)}' height='${r1(h)}' viewBox='0 0 ${r1(w)} ${r1(h)}'>${body}</svg>`)}")`;
  function ornament(kind, W, H, m, dark) {
    if (kind === 'airmail') {
      const b = Math.max(8, Math.round(m * .2)), t = b * 3.2, red = '#c8353a', blue = '#23498f';
      const hz = `<rect width='${r1(t * 2)}' height='${b}' fill='#fbf8f1'/><path d='M0 ${b}L${r1(t * .35)} 0H${r1(t * .85)}L${r1(t * .5)} ${b}Z' fill='${red}'/><path d='M${r1(t)} ${b}L${r1(t * 1.35)} 0H${r1(t * 1.85)}L${r1(t * 1.5)} ${b}Z' fill='${blue}'/>`;
      const vt = `<rect width='${b}' height='${r1(t * 2)}' fill='#fbf8f1'/><path d='M0 0L${b} ${r1(t * .35)}V${r1(t * .85)}L0 ${r1(t * .5)}Z' fill='${red}'/><path d='M0 ${r1(t)}L${b} ${r1(t * 1.35)}V${r1(t * 1.85)}L0 ${r1(t * 1.5)}Z' fill='${blue}'/>`;
      const H1 = rawSVG(t * 2, b, hz), V1 = rawSVG(b, t * 2, vt);
      // 左上角：一架小飞机和一条虚线航迹（代替 PAR AVION 字样）
      const bw = 104, bh = 40;
      const badge = rawSVG(bw, bh, `<path d='M4 32C22 34 40 30 56 20' fill='none' stroke='${red}' stroke-width='1.3' stroke-dasharray='3 3.5' stroke-linecap='round' opacity='.85'/><g transform='translate(76 15) rotate(-24)' fill='${blue}'><path d='M-17 0Q-17 -2.6 -13 -2.6H13Q19 -2.6 21 0Q19 2.6 13 2.6H-13Q-17 2.6 -17 0Z'/><path d='M-1 -2L-9 -14H-4.5L7 -2ZM-1 2L-9 14H-4.5L7 2Z'/><path d='M-13 -2L-17 -8H-14L-9 -2ZM-13 2L-17 8H-14L-9 2Z'/><circle cx='15' cy='-0.6' r='1.1' fill='#fbf8f1'/><circle cx='10.5' cy='-0.6' r='1.1' fill='#fbf8f1'/><circle cx='6' cy='-0.6' r='1.1' fill='#fbf8f1'/></g>`);
      return { layers: [
        { img: badge, w: bw, h: bh, pos: `left ${Math.round(b + m * .45)}px top ${Math.round(b + m * .22)}px` },
        { img: H1, w: t * 2, h: b, pos: 'left top', rep: 'repeat-x' },
        { img: H1, w: t * 2, h: b, pos: 'left bottom', rep: 'repeat-x' },
        { img: V1, w: b, h: t * 2, pos: 'left top', rep: 'repeat-y' },
        { img: V1, w: b, h: t * 2, pos: 'right top', rep: 'repeat-y' },
      ], padT: Math.round(b * .6) };
    }
    if (kind === 'stele') {
      // 石碑：四周凿出的双线边框，上下各一排刻出来的象形符号；刻痕 = 下方暗线 + 右下亮线，看起来是凹进去的
      const ix = Math.max(10, m * .32), bh = Math.max(26, Math.min(46, m * .75)), c1 = 'rgba(70,44,20,.55)', c2 = 'rgba(255,246,226,.7)';
      const cut = (d, w = 1.6) => `<path d='${d}' fill='none' stroke='${c2}' stroke-width='${w}' transform='translate(.9 .9)' stroke-linecap='round' stroke-linejoin='round'/><path d='${d}' fill='none' stroke='${c1}' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round'/>`;
      const box = (o) => `M${r1(o)} ${r1(o)}H${r1(W - o)}V${r1(H - o)}H${r1(o)}Z`;
      // 几种简化的象形：安卡、荷鲁斯之眼、太阳圆盘、水纹、芦苇、鸟、圣甲虫、柱子
      const G = [
        s => `M${s * .5} ${s * .38}m-${s * .16} 0a${s * .16} ${s * .2} 0 1 0 ${s * .32} 0a${s * .16} ${s * .2} 0 1 0 -${s * .32} 0M${s * .5} ${s * .58}V${s * .95}M${s * .28} ${s * .68}H${s * .72}`,
        s => `M${s * .12} ${s * .5}Q${s * .5} ${s * .2} ${s * .88} ${s * .5}Q${s * .5} ${s * .72} ${s * .12} ${s * .5}M${s * .5} ${s * .5}m-${s * .07} 0a${s * .07} ${s * .07} 0 1 0 ${s * .14} 0a${s * .07} ${s * .07} 0 1 0 -${s * .14} 0M${s * .45} ${s * .64}L${s * .38} ${s * .92}M${s * .58} ${s * .62}Q${s * .74} ${s * .9} ${s * .86} ${s * .78}`,
        s => `M${s * .5} ${s * .5}m-${s * .24} 0a${s * .24} ${s * .24} 0 1 0 ${s * .48} 0a${s * .24} ${s * .24} 0 1 0 -${s * .48} 0M${s * .5} ${s * .5}m-${s * .07} 0a${s * .07} ${s * .07} 0 1 0 ${s * .14} 0a${s * .07} ${s * .07} 0 1 0 -${s * .14} 0`,
        s => `M${s * .1} ${s * .4}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}M${s * .1} ${s * .65}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}l${s * .1} ${s * .1}l${s * .1} -${s * .1}`,
        s => `M${s * .5} ${s * .95}V${s * .25}M${s * .5} ${s * .25}Q${s * .74} ${s * .2} ${s * .7} ${s * .05}Q${s * .5} ${s * .12} ${s * .5} ${s * .25}M${s * .5} ${s * .55}L${s * .34} ${s * .45}`,
        s => `M${s * .2} ${s * .9}L${s * .3} ${s * .55}Q${s * .32} ${s * .3} ${s * .55} ${s * .3}Q${s * .62} ${s * .18} ${s * .72} ${s * .22}L${s * .84} ${s * .28}L${s * .7} ${s * .32}Q${s * .74} ${s * .55} ${s * .55} ${s * .62}L${s * .4} ${s * .62}M${s * .45} ${s * .62}V${s * .9}M${s * .56} ${s * .62}V${s * .9}`,
        s => `M${s * .5} ${s * .55}m-${s * .2} 0a${s * .2} ${s * .26} 0 1 0 ${s * .4} 0a${s * .2} ${s * .26} 0 1 0 -${s * .4} 0M${s * .5} ${s * .29}V${s * .81}M${s * .3} ${s * .45}L${s * .12} ${s * .35}M${s * .7} ${s * .45}L${s * .88} ${s * .35}M${s * .32} ${s * .7}L${s * .14} ${s * .82}M${s * .68} ${s * .7}L${s * .86} ${s * .82}M${s * .4} ${s * .24}Q${s * .5} ${s * .14} ${s * .6} ${s * .24}`,
        s => `M${s * .38} ${s * .95}V${s * .22}M${s * .62} ${s * .95}V${s * .22}M${s * .28} ${s * .22}H${s * .72}M${s * .3} ${s * .12}Q${s * .5} ${s * .02} ${s * .7} ${s * .12}M${s * .3} ${s * .95}H${s * .7}`,
      ];
      const band = (y0) => {
        const s = bh * .72, gap = s * .42, inner = W - ix * 2 - 16, n = Math.max(3, Math.floor((inner + gap) / (s + gap))), x0 = (W - (n * s + (n - 1) * gap)) / 2;
        let out = ''; for (let i = 0; i < n; i++) out += `<g transform='translate(${r1(x0 + i * (s + gap))} ${r1(y0 + (bh - s) / 2)})'>${cut(G[(i * 5 + 3) % G.length](s), Math.max(1.3, s / 22))}</g>`;
        return out;
      };
      const body = cut(box(ix), 2) + cut(box(ix + 5), 1.1)
        + cut(`M${r1(ix + 5)} ${r1(ix + 5 + bh)}H${r1(W - ix - 5)}`, 1.1) + cut(`M${r1(ix + 5)} ${r1(H - ix - 5 - bh)}H${r1(W - ix - 5)}`, 1.1)
        + band(ix + 5) + band(H - ix - 5 - bh);
      return { layers: [{ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' }], padT: Math.round(ix + bh * .55), padB: Math.round(ix + bh * .55), padL: Math.round(ix * .3), padR: Math.round(ix * .3) };
    }
    if (kind === 'sticky') {
      // 便利贴：顶上一条半透明胶带，右下角微微翘起
      const tw = Math.min(W * .34, 150), th = Math.max(22, Math.min(34, H * .05));
      const tape = rawSVG(tw, th + 6, `<g transform='rotate(-2 ${r1(tw / 2)} ${r1(th / 2 + 3)})'><path d='M3 3L${r1(tw - 3)} 4L${r1(tw - 6)} ${r1(th / 2)}L${r1(tw - 2)} ${r1(th)}L4 ${r1(th + 2)}L7 ${r1(th / 2)}Z' fill='rgba(252,250,244,.72)' stroke='rgba(190,180,150,.35)' stroke-width='.6'/><path d='M8 7H${r1(tw - 10)}' stroke='rgba(255,255,255,.55)' stroke-width='1.2'/></g>`);
      const curl = rawSVG(W, H, `<defs><linearGradient id='stc' x1='1' y1='1' x2='.55' y2='.55'><stop offset='0' stop-color='#8a6d10' stop-opacity='.28'/><stop offset='.35' stop-color='#8a6d10' stop-opacity='.07'/><stop offset='1' stop-color='#8a6d10' stop-opacity='0'/></linearGradient><linearGradient id='stt' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.35'/><stop offset='.25' stop-color='#fff' stop-opacity='0'/></linearGradient></defs><rect width='${W}' height='${H}' fill='url(#stt)'/><rect width='${W}' height='${H}' fill='url(#stc)'/>`);
      return { layers: [{ img: tape, w: tw, h: th + 6, pos: `center top ${Math.round(Math.max(4, m * .12))}px` }, { img: curl, w: W, h: H, pos: 'left top' }], padT: Math.round(th * .6) };
    }
    if (kind === 'pocket') {
      // 口袋本：左边书脊的阴影，右边书口一点点发暗，像摊开的一页小书
      const g = Math.max(18, W * .07);
      const body = `<defs><linearGradient id='pks' x1='0' x2='1'><stop offset='0' stop-color='#3a2a14' stop-opacity='.32'/><stop offset='.35' stop-color='#3a2a14' stop-opacity='.1'/><stop offset='1' stop-color='#3a2a14' stop-opacity='0'/></linearGradient><linearGradient id='pke' x1='1' x2='0'><stop offset='0' stop-color='#6a5230' stop-opacity='.16'/><stop offset='1' stop-color='#6a5230' stop-opacity='0'/></linearGradient><radialGradient id='pkv' cx='.55' cy='.5' r='.75'><stop offset='.6' stop-color='#7a5c30' stop-opacity='0'/><stop offset='1' stop-color='#7a5c30' stop-opacity='.16'/></radialGradient></defs>`
        + `<rect width='${W}' height='${H}' fill='url(#pkv)'/><rect width='${r1(g)}' height='${H}' fill='url(#pks)'/><rect x='${r1(W - g * .5)}' width='${r1(g * .5)}' height='${H}' fill='url(#pke)'/>`
        + `<path d='M${r1(g * .12)} 0V${H}' stroke='#3a2a14' stroke-opacity='.18' stroke-width='1'/>`;
      return { layers: [{ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' }], padL: Math.round(g * .35) };
    }
    if (kind === 'postcard') {
      const ink = dark ? '#d9d2c2' : '#6b5e4a', half = W / 2;
      const sw = Math.round(Math.min(W * .13, 110)), sh = Math.round(sw * 1.2);
      const body = `<path d='M${r1(half)} ${r1(m * .9)}V${r1(H - m * .9)}' stroke='${ink}' stroke-width='1' opacity='.55'/>`
        + `<rect x='${r1(W - m * .8 - sw)}' y='${r1(m * .8)}' width='${sw}' height='${sh}' fill='none' stroke='${ink}' stroke-width='1' stroke-dasharray='3 3' opacity='.6'/>`
        + `<text x='${r1(W - m * .8 - sw / 2)}' y='${r1(m * .8 + sh / 2 + 4)}' text-anchor='middle' font-family='sans-serif' font-size='11' letter-spacing='2' fill='${ink}' opacity='.55'>贴邮票处</text>`
        + `<text x='${r1(half + m * .5)}' y='${r1(m * .8 + 14)}' font-family='Georgia,serif' font-size='16' letter-spacing='4' fill='${ink}' opacity='.65'>POST CARD</text>`
        + `<text x='${r1(half + m * .5)}' y='${r1(m * .8 + 34)}' font-family='sans-serif' font-size='11' letter-spacing='6' fill='${ink}' opacity='.5'>明 信 片</text>`
        + Array.from({ length: 4 }, (_, i) => { const y = H * .5 + i * Math.max(30, H * .085); return `<path d='M${r1(half + m * .5)} ${r1(y)}H${r1(W - m * .8)}' stroke='${ink}' stroke-width='1' opacity='.45'/>`; }).join('')
        + `<g transform='translate(${r1(W - m * .8 - sw - 70)} ${r1(m * .8 + 8)})' fill='none' stroke='${ink}' opacity='.35'><circle cx='30' cy='30' r='26' stroke-width='1.2'/><circle cx='30' cy='30' r='20' stroke-width='.8'/><path d='M60 20q12-6 24 0t24 0M60 30q12-6 24 0t24 0M60 40q12-6 24 0t24 0' stroke-width='1'/></g>`;
      return { layers: [{ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' }], padR: Math.round(half - m + m * .45) };
    }
    if (kind === 'notebook') {
      const step = 26, hw = Math.round(m * .75), cx = Math.round(m * .38);
      const hole = rawSVG(hw, step, `<circle cx='${cx}' cy='${step / 2}' r='5.2' fill='${dark ? '#0c0c0e' : '#5f5a52'}' fill-opacity='.75'/><circle cx='${cx}' cy='${step / 2 + .8}' r='4.4' fill='${dark ? '#000' : '#3d3933'}' fill-opacity='.55'/><path d='M${cx - 4} ${step / 2 - 2.5}a5 5 0 0 1 8 0' stroke='#fff' stroke-opacity='.35' fill='none'/>`);
      const ml = Math.round(m * 1.25);
      const margin = `linear-gradient(to right,transparent ${ml - 10}px,rgba(205,70,70,.55) ${ml - 10}px,rgba(205,70,70,.55) ${ml - 9}px,transparent ${ml - 9}px)`;
      return { layers: [{ img: hole, w: hw, h: step, pos: '0 6px', rep: 'repeat-y' }, { img: margin, w: '100%', h: '100%', pos: '0 0', rep: 'no-repeat' }], padL: Math.round(ml + 2 - m) };
    }
    /* ---------- 节日与派对纸：图案只在页边和四角 ---------- */
    const full = body => ({ img: rawSVG(W, H, body), w: W, h: H, pos: 'left top' });
    const heart = (x, y, k, fill, stroke, sw = 1) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100})' d='M0 .32C-.12 .22 -.55 -.04 -.55 -.34C-.55 -.6 -.24 -.72 0 -.45C.24 -.72 .55 -.6 .55 -.34C.55 -.04 .12 .22 0 .32Z' fill='${fill}' stroke='${stroke}' stroke-width='${r1(sw / k * 100) / 100}'/>`;
    const burst = (x, y, r, c, n = 18) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2, c1 = Math.cos(a), s1 = Math.sin(a); o += `<path d='M${r1(x + c1 * r * .22)} ${r1(y + s1 * r * .22)}L${r1(x + c1 * r * .86)} ${r1(y + s1 * r * .86)}' stroke='${c}' stroke-width='1.1' stroke-linecap='round' opacity='.7'/><circle cx='${r1(x + c1 * r)}' cy='${r1(y + s1 * r)}' r='${r1(Math.max(1.2, r * .035))}' fill='${c}'/>`; if (i % 2) o += `<circle cx='${r1(x + c1 * r * .6)}' cy='${r1(y + s1 * r * .6)}' r='1.1' fill='${c}' opacity='.8'/>`; } return o + `<circle cx='${r1(x)}' cy='${r1(y)}' r='${r1(r * .06)}' fill='${c}' opacity='.9'/>`; };
    const holly = (x, y, k, rot) => {
      const leaf = a => { const L = 46, w = 13, pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([t * L, -w * Math.sin(Math.PI * t) * (i % 2 ? .72 : 1)]); } for (let i = 8; i >= 0; i--) { const t = i / 8; pts.push([t * L, w * Math.sin(Math.PI * t) * (i % 2 ? .72 : 1)]); } return `<g transform='rotate(${a})'><path d='M${pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}Z' fill='#3f7a4a' stroke='#c9e0b8' stroke-opacity='.35' stroke-width='.8'/><path d='M2 0H44' stroke='#cfe6c0' stroke-opacity='.45' stroke-width='.8'/></g>`; };
      return `<g transform='translate(${r1(x)} ${r1(y)}) scale(${r1(k * 100) / 100}) rotate(${rot})'>${leaf(-18)}${leaf(52)}${leaf(118)}<circle cx='-2' cy='-4' r='6' fill='#d8342f'/><circle cx='7' cy='3' r='6' fill='#c62a27'/><circle cx='-5' cy='7' r='5.4' fill='#e0433c'/><circle cx='-4' cy='-6' r='1.6' fill='#fff' opacity='.7'/><circle cx='5' cy='1' r='1.5' fill='#fff' opacity='.6'/></g>`;
    };
    if (kind === 'cny') {
      const g = '#e2bd66', b = r1(m * .3), lr = m * .25;
      const lantern = x => { const y0 = b + m * .25, cy = y0 + m * .38; return `<path d='M${r1(x)} 0V${r1(y0)}' stroke='${g}' stroke-width='1.2'/><rect x='${r1(x - lr * .55)}' y='${r1(y0)}' width='${r1(lr * 1.1)}' height='${r1(lr * .25)}' rx='2' fill='${g}'/><ellipse cx='${r1(x)}' cy='${r1(cy)}' rx='${r1(lr)}' ry='${r1(lr * 1.1)}' fill='#e04a2e' stroke='${g}' stroke-width='1.3'/><ellipse cx='${r1(x)}' cy='${r1(cy)}' rx='${r1(lr * .55)}' ry='${r1(lr * 1.1)}' fill='none' stroke='${g}' stroke-width='.8' opacity='.7'/><path d='M${r1(x)} ${r1(cy - lr * 1.1)}V${r1(cy + lr * 1.1)}' stroke='${g}' stroke-width='.8' opacity='.7'/><ellipse cx='${r1(x - lr * .3)}' cy='${r1(cy - lr * .35)}' rx='${r1(lr * .22)}' ry='${r1(lr * .4)}' fill='#fff' opacity='.12'/><rect x='${r1(x - lr * .45)}' y='${r1(cy + lr * 1.05)}' width='${r1(lr * .9)}' height='${r1(lr * .22)}' rx='2' fill='${g}'/><path d='M${r1(x)} ${r1(cy + lr * 1.27)}v${r1(lr * .35)}M${r1(x - lr * .22)} ${r1(cy + lr * 1.45)}l${r1(-lr * .05)} ${r1(lr * .6)}M${r1(x)} ${r1(cy + lr * 1.6)}v${r1(lr * .55)}M${r1(x + lr * .22)} ${r1(cy + lr * 1.45)}l${r1(lr * .05)} ${r1(lr * .6)}' stroke='${g}' stroke-width='1.1' stroke-linecap='round'/>`; };
      const fret = (x, y, sx, sy) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${sx} ${sy})' d='M0 22V0H22M5 22V5H17V12H10' fill='none' stroke='${g}' stroke-width='1.3' stroke-linecap='square'/>`;
      const cloud = (x, y, k) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${k})' d='M0 10c0-6 8-8 11-3c2-6 12-6 13 1c5-2 9 3 6 7H2c-2 0-2-3-2-5zM8 10c2-2 5-2 6 0M19 8c2-2 5-1 5 1' fill='none' stroke='${g}' stroke-width='1.1' opacity='.85'/>`;
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' fill='none' stroke='${g}' stroke-width='1.4' opacity='.85'/><rect x='${r1(b + 5)}' y='${r1(b + 5)}' width='${r1(W - b * 2 - 10)}' height='${r1(H - b * 2 - 10)}' fill='none' stroke='${g}' stroke-width='.6' opacity='.6'/>`
        + fret(b + 10, b + 10, 1, 1) + fret(W - b - 10, b + 10, -1, 1) + fret(b + 10, H - b - 10, 1, -1) + fret(W - b - 10, H - b - 10, -1, -1)
        + lantern(m * 1.15) + lantern(W - m * 1.15)
        + cloud(m * .9, H - b - 26, 1.2) + cloud(W - m * .9 - 38, H - b - 26, 1.2);
      return { layers: [full(body)], padT: Math.round(m * .65) };
    }
    if (kind === 'goldframe') {
      // 洒金信笺：细金双框，四角回纹，上下居中各一朵小祥云
      const g = '#c9a24e', b = r1(m * .32);
      const fret = (x, y, sx, sy) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${sx} ${sy})' d='M0 20V0H20M5 20V5H15V11H9' fill='none' stroke='${g}' stroke-width='1.2' stroke-linecap='square'/>`;
      const cloud = (x, y) => `<path transform='translate(${r1(x - 18)} ${r1(y - 6)})' d='M0 10c0-6 8-8 11-3c2-6 12-6 13 1c5-2 9 3 6 7H2c-2 0-2-3-2-5zM8 10c2-2 5-2 6 0M19 8c2-2 5-1 5 1' fill='none' stroke='${g}' stroke-width='1.1'/>`;
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' fill='none' stroke='${g}' stroke-width='1.3' opacity='.8'/><rect x='${r1(b + 5)}' y='${r1(b + 5)}' width='${r1(W - b * 2 - 10)}' height='${r1(H - b * 2 - 10)}' fill='none' stroke='${g}' stroke-width='.6' opacity='.55'/>`
        + fret(b + 10, b + 10, 1, 1) + fret(W - b - 10, b + 10, -1, 1) + fret(b + 10, H - b - 10, 1, -1) + fret(W - b - 10, H - b - 10, -1, -1)
        + `<rect x='${r1(W / 2 - 26)}' y='${r1(b - 8)}' width='52' height='16' fill='#f5ead3'/>` + cloud(W / 2, b) + `<rect x='${r1(W / 2 - 26)}' y='${r1(H - b - 8)}' width='52' height='16' fill='#f5ead3'/>` + cloud(W / 2, H - b);
      return { layers: [full(body)] };
    }
    if (kind === 'starry') {
      // 蓝色星空：一道淡淡的银河、右上一组星座、一颗流星、左上一弯新月
      const w = '#f4f1e6', gd = '#f2d98a';
      let body = `<defs><linearGradient id='mw' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#9fb6ff' stop-opacity='0'/><stop offset='.5' stop-color='#c9d6ff' stop-opacity='.13'/><stop offset='1' stop-color='#9fb6ff' stop-opacity='0'/></linearGradient><filter id='bl'><feGaussianBlur stdDeviation='${r1(m * .25)}'/></filter></defs>`;
      body += `<path d='M${r1(-m)} ${r1(H * .62)}C${r1(W * .3)} ${r1(H * .48)} ${r1(W * .55)} ${r1(H * .3)} ${r1(W + m)} ${r1(H * .06)}' stroke='url(#mw)' stroke-width='${r1(m * 1.6)}' fill='none' filter='url(#bl)'/>`;
      const stars = [[.66, .22], [.74, .14], [.83, .2], [.9, .1], [.79, .32], [.92, .28]];
      const P = stars.map(([fx, fy]) => [W - m * 2.6 + fx * m * 2.3, fy * m * 4.2 + m * .2]);
      body += `<path d='M${P.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}' stroke='${w}' stroke-width='.7' fill='none' opacity='.45'/>`;
      P.forEach(([x, y], i) => { body += `<circle cx='${r1(x)}' cy='${r1(y)}' r='${i % 2 ? 1.8 : 2.4}' fill='${w}'/><circle cx='${r1(x)}' cy='${r1(y)}' r='5' fill='${w}' opacity='.12'/>`; });
      const mx = m * .85, my = m * .8, mr = m * .32;
      body += `<path d='M${r1(mx)} ${r1(my - mr)}A${r1(mr)} ${r1(mr)} 0 1 0 ${r1(mx)} ${r1(my + mr)}A${r1(mr * .78)} ${r1(mr * .9)} 0 1 1 ${r1(mx)} ${r1(my - mr)}Z' fill='${gd}' opacity='.9'/>`;
      const sx = W * .42, sy = m * .55;
      body += `<path d='M${r1(sx)} ${r1(sy)}L${r1(sx - m * 1.2)} ${r1(sy + m * .45)}' stroke='${w}' stroke-width='1.2' stroke-linecap='round' opacity='.55'/><circle cx='${r1(sx)}' cy='${r1(sy)}' r='2' fill='${w}'/>`;
      [[.35, 1.25], [1.8, .35], [W / m - .6, 1.6], [.5, H / m - .7], [W / m - .8, H / m - 1.1]].forEach(([fx, fy]) => { const x = m * fx, y = m * fy; body += `<path d='M${r1(x)} ${r1(y - 5)}Q${r1(x)} ${r1(y)} ${r1(x + 5)} ${r1(y)}Q${r1(x)} ${r1(y)} ${r1(x)} ${r1(y + 5)}Q${r1(x)} ${r1(y)} ${r1(x - 5)} ${r1(y)}Q${r1(x)} ${r1(y)} ${r1(x)} ${r1(y - 5)}Z' fill='${gd}' opacity='.75'/>`; });
      return { layers: [full(body)], padT: Math.round(m * .35) };
    }
    if (kind === 'xmas') {
      const g = '#e3c56f', b = r1(m * .3);
      const bauble = (x, len, r, c) => `<path d='M${r1(x)} 0V${r1(len)}' stroke='${g}' stroke-width='.8' opacity='.8'/><rect x='${r1(x - r * .3)}' y='${r1(len - 2)}' width='${r1(r * .6)}' height='${r1(r * .35)}' rx='1' fill='${g}'/><circle cx='${r1(x)}' cy='${r1(len + r)}' r='${r1(r)}' fill='${c}'/><path d='M${r1(x - r * .85)} ${r1(len + r * .9)}q${r1(r * .85)} ${r1(r * .4)} ${r1(r * 1.7)} 0' stroke='${g}' stroke-width='.9' fill='none' opacity='.8'/><circle cx='${r1(x - r * .35)}' cy='${r1(len + r * .6)}' r='${r1(r * .22)}' fill='#fff' opacity='.55'/>`;
      const star = (x, y, r) => `<path transform='translate(${r1(x)} ${r1(y)})' d='M0 ${-r}L${r1(r * .26)} ${r1(-r * .3)}L${r1(r * .95)} ${r1(-r * .3)}L${r1(r * .4)} ${r1(r * .12)}L${r1(r * .6)} ${r1(r * .82)}L0 ${r1(r * .4)}L${r1(-r * .6)} ${r1(r * .82)}L${r1(-r * .4)} ${r1(r * .12)}L${r1(-r * .95)} ${r1(-r * .3)}L${r1(-r * .26)} ${r1(-r * .3)}Z' fill='${g}'/>`;
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' rx='10' fill='none' stroke='${g}' stroke-width='1.2' opacity='.75'/>`
        + holly(b + m * .35, b + m * .35, m / 90, 0) + holly(W - b - m * .35, H - b - m * .35, m / 90, 180)
        + bauble(W - m * 1.3, m * .34, m * .12, '#c8342f') + bauble(W - m * .92, m * .5, m * .14, g) + bauble(W - m * .55, m * .26, m * .11, '#f4efe2')
        + star(W / 2, b, m * .14) + star(m * .9, H - b - m * .2, m * .07) + star(W - m * 2.4, m * .38, m * .06);
      return { layers: [full(body)] };
    }
    if (kind === 'moonfest') {
      const r = m * .58, cx = W - m * 1.05, cy = m * .95;
      const flower = (x, y, k) => `<g transform='translate(${r1(x)} ${r1(y)}) scale(${k})' fill='#f2c14e'><circle cx='0' cy='-2.2' r='2'/><circle cx='2.2' cy='0' r='2'/><circle cx='0' cy='2.2' r='2'/><circle cx='-2.2' cy='0' r='2'/><circle r='1.2' fill='#e09a2a'/></g>`;
      let osm = `<path d='M${r1(m * .15)} ${r1(H - m * .2)}C${r1(m * .6)} ${r1(H - m * .5)} ${r1(m * 1)} ${r1(H - m * .55)} ${r1(m * 1.7)} ${r1(H - m * .45)}M${r1(m * .8)} ${r1(H - m * .5)}C${r1(m * .95)} ${r1(H - m * .8)} ${r1(m * 1.2)} ${r1(H - m * .9)} ${r1(m * 1.45)} ${r1(H - m * .95)}' stroke='#b08a4a' stroke-width='1.6' fill='none' stroke-linecap='round'/>`;
      [[.5, .48, 1], [.62, .4, .8], [1.05, .58, .9], [1.2, .82, .85], [1.4, .9, 1], [1.62, .5, .9], [.95, .72, .7], [1.75, .4, .7]].forEach(([fx, fy, k]) => { osm += flower(m * fx, H - m * fy, k * m / 80); });
      [[.75, .62, -30], [1.3, .62, 25], [1.1, .95, -60]].forEach(([fx, fy, a]) => { osm += `<ellipse cx='${r1(m * fx)}' cy='${r1(H - m * fy)}' rx='${r1(m * .14)}' ry='${r1(m * .05)}' transform='rotate(${a} ${r1(m * fx)} ${r1(H - m * fy)})' fill='#5f7a46' opacity='.9'/>`; });
      const cloud = (x, y, k) => `<path transform='translate(${r1(x)} ${r1(y)}) scale(${k})' d='M0 8c6 0 6-7 13-6c3-5 13-4 14 2c5-2 11 1 10 4H0z' fill='#2c3858' stroke='#e9d9a8' stroke-opacity='.45' stroke-width='.9'/>`;
      const body = `<defs><radialGradient id='mf'><stop offset='0' stop-color='#fff4d2'/><stop offset='.75' stop-color='#f5dc98'/><stop offset='1' stop-color='#e6c272'/></radialGradient></defs>`
        + `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r * 1.7)}' fill='#f8e6b0' opacity='.07'/><circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r * 1.25)}' fill='#f8e6b0' opacity='.08'/>`
        + `<circle cx='${r1(cx)}' cy='${r1(cy)}' r='${r1(r)}' fill='url(#mf)'/>`
        + `<g transform='translate(${r1(cx - r * .15)} ${r1(cy + r * .05)}) scale(${r1(r / 60 * 100) / 100})' fill='#c9a35a' opacity='.32'><ellipse cx='0' cy='8' rx='13' ry='10'/><circle cx='12' cy='-2' r='7'/><ellipse cx='12' cy='-16' rx='2.6' ry='9' transform='rotate(-12 12 -16)'/><ellipse cx='17' cy='-15' rx='2.4' ry='8' transform='rotate(14 17 -15)'/></g>`
        + cloud(cx - r * 1.25, cy + r * .45, m / 70) + cloud(cx - r * .1, cy + r * .78, m / 95) + osm;
      return { layers: [full(body)], padT: Math.round(m * .55) };
    }
    if (kind === 'birthday') {
      const cols = ['#f07a8a', '#f5b83d', '#5cb8c9', '#8fc46e', '#a98be0', '#f59a5a'];
      const swag = (x0, x1, y, sag, n, off) => { let o = `<path d='M${r1(x0)} ${r1(y)}Q${r1((x0 + x1) / 2)} ${r1(y + sag * 2)} ${r1(x1)} ${r1(y)}' stroke='#c9a27a' stroke-width='1' fill='none'/>`; for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 2 * 2 * t * (1 - t) * 1, fw = (x1 - x0) / n * .62, fh = m * .3; o += `<path d='M${r1(x - fw / 2)} ${r1(yy)}L${r1(x + fw / 2)} ${r1(yy)}L${r1(x)} ${r1(yy + fh)}Z' fill='${cols[(i + off) % cols.length]}' opacity='.85'/>`; } return o; };
      const balloon = (x, y, r, c, tx, ty) => `<path d='M${r1(x)} ${r1(y + r * 1.15)}C${r1(x - r * .3)} ${r1(y + r * 2)} ${r1(tx + r * .3)} ${r1(ty - r)} ${r1(tx)} ${r1(ty)}' stroke='#b49a86' stroke-width='.8' fill='none'/><ellipse cx='${r1(x)}' cy='${r1(y)}' rx='${r1(r)}' ry='${r1(r * 1.15)}' fill='${c}' opacity='.82'/><path d='M${r1(x - 3)} ${r1(y + r * 1.15 + 4)}L${r1(x)} ${r1(y + r * 1.15 - 1)}L${r1(x + 3)} ${r1(y + r * 1.15 + 4)}Z' fill='${c}'/><ellipse cx='${r1(x - r * .35)}' cy='${r1(y - r * .45)}' rx='${r1(r * .2)}' ry='${r1(r * .32)}' fill='#fff' opacity='.45' transform='rotate(-25 ${r1(x - r * .35)} ${r1(y - r * .45)})'/>`;
      const br = m * .24, bx = W - m * .5, by = H - m * .3;
      const curl = (x, y, c) => `<path d='M${r1(x)} ${r1(y)}c8-10 18 2 10 8s-14-6-2-12s20 4 14 12' stroke='${c}' stroke-width='1.6' fill='none' stroke-linecap='round' opacity='.75'/>`;
      const body = swag(m * .25, W / 2, m * .22, m * .18, 7, 0) + swag(W / 2, W - m * .25, m * .22, m * .18, 7, 3)
        + balloon(bx - br * .2, H - m * 2.5, br, cols[0], bx, by) + balloon(bx + br * .35, H - m * 1.95, br * .9, cols[2], bx, by) + balloon(bx - br * .45, H - m * 1.45, br * .85, cols[1], bx, by)
        + curl(m * .4, H - m * .5, cols[4]) + curl(m * 1.2, H - m * .35, cols[3]) + curl(m * 2.1, H - m * .55, cols[5]);
      return { layers: [full(body)] };
    }
    if (kind === 'love') {
      const p = '#d9456a', b = r1(m * .3);
      const body = `<rect x='${b}' y='${b}' width='${r1(W - b * 2)}' height='${r1(H - b * 2)}' rx='12' fill='none' stroke='${p}' stroke-width='1' opacity='.45'/><rect x='${r1(b + 5)}' y='${r1(b + 5)}' width='${r1(W - b * 2 - 10)}' height='${r1(H - b * 2 - 10)}' rx='9' fill='none' stroke='${p}' stroke-width='.6' opacity='.3' stroke-dasharray='2 4'/>`
        + `<rect x='${r1(W / 2 - 14)}' y='${r1(b - 8)}' width='28' height='16' fill='#f8e4e6'/>` + heart(W / 2, b + 1, 18, p, 'none')
        + heart(W - m * .62, m * .62, m * .42, p, 'none') + heart(W - m * 1.1, m * .42, m * .24, 'none', p, 1.2) + heart(W - m * .45, m * 1.12, m * .2, '#f08aa2', 'none') + heart(W - m * 1.32, m * .78, m * .12, p, 'none')
        + heart(m * .62, H - m * .55, m * .38, '#f08aa2', 'none') + heart(m * 1.08, H - m * .38, m * .2, 'none', p, 1.2) + heart(m * .42, H - m * 1.05, m * .16, p, 'none');
      return { layers: [full(body)] };
    }
    if (kind === 'fireworks') {
      let body = burst(m * 1.25, m * .95, m * .78, '#f2c964', 20) + burst(W - m * 1.55, m * .8, m * .62, '#f39ac0', 18) + burst(W * .56, m * .55, m * .4, '#8fdcef', 14) + burst(W * .32, m * .4, m * .22, '#f4efe2', 10);
      body += `<path d='M${r1(m * 1.25)} ${r1(m * 1.9)}q${r1(-m * .1)} ${r1(m * .5)} ${r1(m * .05)} ${r1(m * 1.1)}' stroke='#f2c964' stroke-width='1' stroke-dasharray='2 4' fill='none' opacity='.5'/>`;
      [[.45, .6], [2.2, 1.3], [W / m - 2.6, .3], [W / m - .5, 1.5]].forEach(([fx, fy]) => { const x = m * fx, y = m * fy; body += `<path d='M${r1(x)} ${r1(y - 4)}V${r1(y + 4)}M${r1(x - 4)} ${r1(y)}H${r1(x + 4)}' stroke='#f4efe2' stroke-width='1' opacity='.6'/>`; });
      return { layers: [full(body)], padT: Math.round(m * .85) };
    }
    return { layers: [] };
  }
  window.LetterDecor = { DECORS, decorFor, mix, ornament };
})();
