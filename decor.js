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
        const w = Math.min(W * .32, 210), h = Math.min(W * .36, 235);
        const R = rng(23);
        let stems = '', flowers = '';
        const seg = (x, y, ang, len, depth) => {
          let px = x, py = y, a = ang; const pts = [[x, y]];
          for (let i = 0; i < 4; i++) { a += (R() - .5) * .7; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4; pts.push([px, py]); }
          stems += `<path d='M${pts.map(p => r1(p[0]) + ' ' + r1(p[1])).join('L')}' stroke-width='${r1(1.2 + depth * 1.6)}'/>`;
          pts.slice(1).forEach((p, i) => {
            if (R() > .3) { const r = 6 + R() * 5; flowers += `<g>${flower5(p[0] + (R() - .5) * 10, p[1] + (R() - .5) * 10, r, R() * 6)}</g><circle cx='${r1(p[0])}' cy='${r1(p[1])}' r='1.3' fill='${ink}' fill-opacity='.6'/>`; }
            else if (R() > .5) flowers += `<circle cx='${r1(p[0] + 5)}' cy='${r1(p[1] - 4)}' r='2.6' fill='${pet}' fill-opacity='.55'/>`;
            if (depth > 0 && i === 1) seg(p[0], p[1], a - .8 - R() * .4, len * .55, depth - 1);
            if (depth > 0 && i === 2 && R() > .4) seg(p[0], p[1], a + .7, len * .45, depth - 1);
          });
        };
        seg(w - 2, h + 2, -Math.PI * .72, h * 1.05, 2);
        const body = `<g fill='none' stroke='${ink}' stroke-linecap='round' stroke-linejoin='round' opacity='.5'>${stems}</g><g fill='${pet}' fill-opacity='.22' stroke='${pet}' stroke-opacity='.55' stroke-width='.6'>${flowers}</g>`;
        return { layers: [{ img: svgURL(w, h, body), w, h, pos: 'right bottom' }] };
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
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: 'left bottom' }] };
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
        return { layers: [{ img: svgURL(w, h, d), w, h, pos: `right ${Math.round(m * .3)}px top ${Math.round(m * .3)}px` }] };
      },
    },

    cloud: {
      n: '祥云', draw(W, H, m, dark) {
        const col = dark ? '#e0b48a' : '#b0533c';
        const cloud = (sc, flip) => {
          const g = (x, y, r) => `M${r1(x + r)} ${r1(y)}a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * .5)} ${r1(r * .87)}a${r1(r * .55)} ${r1(r * .55)} 0 1 1 ${r1(-r * .2)} ${r1(-r * .9)}`;
          let d = `<path d='${g(30, 30, 16)}${g(58, 22, 12)}${g(80, 34, 9)}' />`;
          d += `<path d='M12 44C30 50 60 50 92 40C104 36 112 40 118 46M20 48C40 56 70 56 96 48' />`;
          d += `<path d='M26 46c-6 4-8 10-4 14c4 3 9 0 8-4' />`;
          return `<g transform='translate(${flip ? 130 * sc : 0} 0) scale(${flip ? -sc : sc} ${sc})' fill='none' stroke='${col}' stroke-width='${r1(1.4 / sc)}' stroke-linecap='round' opacity='.75'>${d}</g>`;
        };
        const sc = Math.min(W / 560, 1.2), w = 130 * sc, h = 66 * sc;
        return { layers: [{ img: svgURL(w, h, cloud(sc, false)), w, h, pos: `left ${Math.round(m * .25)}px top ${Math.round(m * .2)}px` }, { img: svgURL(w, h, cloud(sc, true)), w, h, pos: `right ${Math.round(m * .25)}px bottom ${Math.round(m * .15)}px` }] };
      },
    },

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
      const bw = 96, bh = 30;
      const badge = rawSVG(bw, bh, `<rect x='1' y='1' width='${bw - 2}' height='${bh - 2}' rx='4' fill='none' stroke='${blue}' stroke-width='1.4'/><text x='${bw / 2}' y='13' text-anchor='middle' font-family='Georgia,serif' font-size='10' font-weight='700' letter-spacing='1.5' fill='${blue}'>PAR AVION</text><text x='${bw / 2}' y='24' text-anchor='middle' font-family='sans-serif' font-size='8.5' letter-spacing='3' fill='${red}'>航 空 信</text>`);
      return { layers: [
        { img: badge, w: bw, h: bh, pos: `left ${Math.round(b + m * .45)}px top ${Math.round(b + m * .22)}px` },
        { img: H1, w: t * 2, h: b, pos: 'left top', rep: 'repeat-x' },
        { img: H1, w: t * 2, h: b, pos: 'left bottom', rep: 'repeat-x' },
        { img: V1, w: b, h: t * 2, pos: 'left top', rep: 'repeat-y' },
        { img: V1, w: b, h: t * 2, pos: 'right top', rep: 'repeat-y' },
      ], padT: Math.round(b * .6) };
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
    return { layers: [] };
  }
  window.LetterDecor = { DECORS, decorFor, mix, ornament };
})();
