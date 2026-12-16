/* 写信 Letter · 桌面背景（纸张后面的风景）
   全部用代码画：不依赖图片、离线可用、任何尺寸都清晰。
   每个场景 draw(ctx, W, H, R)：W、H 是画布像素，R 是固定种子的随机数，所以每次画出来一样。 */
(function () {
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // 一维平滑噪声：用来画山脊、沙丘、地平线
  function noise1(R, n) { const v = Array.from({ length: n + 3 }, R); return x => { x = Math.max(0, x) * n; const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return v[i] * (1 - s) + v[i + 1] * s; }; }
  function ridge(R, oct) { const ns = oct.map(([n]) => noise1(R, n)); return x => oct.reduce((a, [, w], i) => a + ns[i](x) * w, 0); }
  // 二维值噪声：流光大理石纹
  function noise2(R, n) {
    const g = Array.from({ length: (n + 1) * (n + 1) }, R);
    return (x, y) => {
      x = ((x % n) + n) % n; y = ((y % n) + n) % n;
      const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
      const i1 = (i + 1) % n, j1 = (j + 1) % n, at = (a, b) => g[b * (n + 1) + a];
      return (at(i, j) * (1 - sx) + at(i1, j) * sx) * (1 - sy) + (at(i, j1) * (1 - sx) + at(i1, j1) * sx) * sy;
    };
  }
  const lin = (ctx, y0, y1, stops) => { const g = ctx.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; };
  function sky(ctx, W, H, stops) { ctx.fillStyle = lin(ctx, 0, H, stops); ctx.fillRect(0, 0, W, H); }
  function glow(ctx, x, y, r, c, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  function stars(ctx, W, H, R, n, maxY) {
    for (let i = 0; i < n; i++) {
      const x = R() * W, y = Math.pow(R(), 1.4) * H * maxY, r = (R() < .06 ? 1.5 : .6 + R() * .7) * Math.max(1, W / 1600);
      ctx.fillStyle = `rgba(255,${235 + R() * 20 | 0},${210 + R() * 45 | 0},${.35 + R() * .6})`;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    }
  }
  // 一层山（或丘陵、沙丘）：base 是山脚高度比例，amp 是起伏
  function range(ctx, W, H, f, base, amp, fill) {
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += Math.max(2, W / 400)) ctx.lineTo(x, H * (base - amp * f(x / W)));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  }
  function mist(ctx, W, H, y, h, c, a) { ctx.fillStyle = lin(ctx, H * (y - h), H * (y + h), [[0, `rgba(${c},0)`], [.5, `rgba(${c},${a})`], [1, `rgba(${c},0)`]]); ctx.fillRect(0, H * (y - h), W, H * h * 2); }
  function pine(ctx, x, yb, h, c) {
    const w = h * .34; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, yb - h);
    for (let k = 1; k <= 4; k++) { const yy = yb - h + h * k / 4.2, ww = w * (k / 4) * (.7 + .3 * k / 4); ctx.lineTo(x + ww, yy); ctx.lineTo(x + ww * .45, yy - h * .02); }
    ctx.lineTo(x + w * .12, yb); ctx.lineTo(x - w * .12, yb);
    for (let k = 4; k >= 1; k--) { const yy = yb - h + h * k / 4.2, ww = w * (k / 4) * (.7 + .3 * k / 4); ctx.lineTo(x - ww * .45, yy - h * .02); ctx.lineTo(x - ww, yy); }
    ctx.closePath(); ctx.fill();
  }

  const SCENES = {
    none: { n: '无', dark: false },

    /* —— 深色 —— */
    starry: { lift: 0.1, n: '星夜山峦', dark: true, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#070b1f'], [.55, '#18204a'], [.8, '#35345e'], [1, '#4a3f62']]);
      glow(ctx, W * .5, H * .78, W * .55, '120,110,170', .22);
      stars(ctx, W, H, R, (W * H) / 2600, .75);
      const mx = W * .74, my = H * .2, mr = Math.min(W, H) * .045;
      glow(ctx, mx, my, mr * 7, '255,236,200', .16);
      // 月牙：在小画布上挖掉一块，再贴回来（不会留下深色圆盘）
      const mc = document.createElement('canvas'); mc.width = mc.height = Math.ceil(mr * 2.4); const m2 = mc.getContext('2d'), o = mc.width / 2;
      m2.fillStyle = '#fbf1d8'; m2.beginPath(); m2.arc(o, o, mr, 0, 7); m2.fill();
      m2.globalCompositeOperation = 'destination-out'; m2.beginPath(); m2.arc(o + mr * .42, o - mr * .18, mr * .92, 0, 7); m2.fill();
      ctx.drawImage(mc, mx - o, my - o);
      const L = [['#2e2c58', .7, .2], ['#221f45', .78, .2], ['#171633', .88, .22], ['#0d0c20', .98, .2]];
      L.forEach(([c, b, a], i) => { range(ctx, W, H, ridge(R, [[3 + i, .6], [9 + i * 3, .3], [26, .1]]), b, a, c); if (i < 3) mist(ctx, W, H, b - .02, .05, '150,140,200', .12); });
    } },

    lilies: { n: '暗夜花影', dark: true, draw(ctx, W, H, R) {
      ctx.fillStyle = '#100c16'; ctx.fillRect(0, 0, W, H);
      glow(ctx, W * .3, H * .35, W * .5, '70,30,70', .5); glow(ctx, W * .8, H * .7, W * .45, '30,40,70', .5);
      const S = Math.min(W, H);
      // 叶子
      for (let i = 0; i < 9; i++) {
        const x = R() * W, y = H * (.45 + R() * .6), L = S * (.35 + R() * .35), a = -Math.PI / 2 + (R() - .5) * 1.6;
        ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, 'rgba(24,40,34,.9)'); g.addColorStop(1, 'rgba(30,52,44,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * .5, -L * .12, L, 0); ctx.quadraticCurveTo(L * .5, L * .12, 0, 0); ctx.fill(); ctx.restore();
      }
      // 百合：六片长花瓣，花心亮、花瓣边缘隐进黑里
      const lily = (x, y, r, rot, hue) => {
        for (let k = 0; k < 6; k++) {
          ctx.save(); ctx.translate(x, y); ctx.rotate(rot + k * Math.PI / 3 + (R() - .5) * .25);
          const g = ctx.createLinearGradient(0, 0, r, 0);
          g.addColorStop(0, `hsla(${hue},45%,62%,.85)`); g.addColorStop(.55, `hsla(${hue},40%,38%,.55)`); g.addColorStop(1, `hsla(${hue},40%,20%,0)`);
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0);
          ctx.bezierCurveTo(r * .3, -r * .28, r * .75, -r * .2, r, r * .06); ctx.bezierCurveTo(r * .7, r * .2, r * .3, r * .22, 0, 0); ctx.fill();
          ctx.strokeStyle = `hsla(${hue},40%,75%,.18)`; ctx.lineWidth = Math.max(1, r / 160); ctx.beginPath(); ctx.moveTo(r * .08, 0); ctx.quadraticCurveTo(r * .5, -r * .04, r * .9, r * .05); ctx.stroke();
          ctx.restore();
        }
        glow(ctx, x, y, r * .35, '255,214,170', .35);
        ctx.strokeStyle = 'rgba(240,200,140,.45)'; ctx.lineWidth = Math.max(1, r / 120);
        for (let k = 0; k < 6; k++) { const a = rot + k * 1.05 + .3; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * .4, y + Math.sin(a) * r * .4); ctx.stroke(); }
      };
      lily(W * .2, H * .32, S * .42, .4, 325); lily(W * .78, H * .26, S * .34, 1.2, 290); lily(W * .58, H * .9, S * .4, 2.1, 335); lily(W * .02, H * .95, S * .3, .8, 300); lily(W * 1.0, H * .75, S * .3, 2.6, 320);
      const v = ctx.createRadialGradient(W / 2, H / 2, S * .2, W / 2, H / 2, Math.max(W, H) * .75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
    } },

    aurora: { lift: 0.12, n: '极光雪原', dark: true, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#03101a'], [.6, '#0b2332'], [1, '#123544']]);
      stars(ctx, W, H, R, (W * H) / 3200, .7);
      // 极光帘：一条条竖线，高度和亮度随噪声起伏
      const f = ridge(R, [[4, .6], [11, .3], [30, .1]]), g2 = ridge(R, [[6, .7], [17, .3]]);
      ctx.globalCompositeOperation = 'lighter';
      for (let x = 0; x < W; x += Math.max(1, W / 900)) {
        const t = x / W, top = H * (.12 + .22 * f(t)), len = H * (.2 + .24 * g2(t)), a = .09 + .16 * Math.pow(g2(t * .7 + .25), 1.5);
        const g = ctx.createLinearGradient(0, top, 0, top + len);
        g.addColorStop(0, 'rgba(160,90,220,0)'); g.addColorStop(.25, `rgba(150,110,230,${a * .6})`); g.addColorStop(.75, `rgba(80,240,170,${a})`); g.addColorStop(1, 'rgba(60,230,150,0)');
        ctx.fillStyle = g; ctx.fillRect(x, top, Math.max(1.5, W / 700), len);
      }
      ctx.globalCompositeOperation = 'source-over';
      glow(ctx, W * .45, H * .75, W * .6, '70,200,160', .12);
      range(ctx, W, H, ridge(R, [[3, .7], [12, .3]]), .84, .12, '#0f2a36');
      range(ctx, W, H, ridge(R, [[2, .8], [7, .2]]), .95, .07, '#d9e6ea');
      range(ctx, W, H, ridge(R, [[2, .8], [7, .2]]), 1.0, .04, '#b9cdd4');
      const yb = H * .9;
      for (let i = 0; i < 46; i++) { const x = R() * W, h = H * (.05 + R() * .1); pine(ctx, x, yb + R() * H * .05, h, 'rgba(6,18,24,.95)'); }
    } },

    marble: { n: '流光', dark: true, draw(ctx, W, H, R) {
      // 低分辨率逐像素算「域扭曲」噪声，再放大，像墨在水上流动
      const w = 360, h = Math.round(360 * H / W), c = document.createElement('canvas'); c.width = w; c.height = h;
      const cx = c.getContext('2d'), im = cx.createImageData(w, h), d = im.data;
      const n = noise2(R, 16), fbm = (x, y) => n(x, y) * .55 + n(x * 2.1, y * 2.1) * .28 + n(x * 4.3, y * 4.3) * .17;
      const P = [[18, 30, 70], [20, 95, 120], [210, 70, 120], [235, 180, 70], [60, 40, 120], [25, 120, 90]];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w * 3, v = y / h * 3 * h / w;
        const qx = fbm(u, v), qy = fbm(u + 5.2, v + 1.3);
        const r = fbm(u + 4 * qx + 1.7, v + 4 * qy + 9.2), s = fbm(u + 3 * r, v + 3 * qx);
        let t = (r * 2.2 + s) % 1 * P.length; const i = Math.floor(t), k = t - i, a = P[i % P.length], b = P[(i + 1) % P.length];
        const sm = k * k * (3 - 2 * k), dk = .55 + .45 * s, o = (y * w + x) * 4;
        d[o] = (a[0] + (b[0] - a[0]) * sm) * dk; d[o + 1] = (a[1] + (b[1] - a[1]) * sm) * dk; d[o + 2] = (a[2] + (b[2] - a[2]) * sm) * dk; d[o + 3] = 255;
      }
      cx.putImageData(im, 0, 0); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(c, 0, 0, W, H);
      ctx.fillStyle = 'rgba(8,10,24,.28)'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(255,248,230,.9)';
      for (let i = 0; i < 5; i++) { const x = R() * W, y = R() * H * .6, r = Math.min(W, H) * (.008 + R() * .012); ctx.beginPath(); ctx.moveTo(x, y - r * 3); ctx.quadraticCurveTo(x, y, x + r * 3, y); ctx.quadraticCurveTo(x, y, x, y + r * 3); ctx.quadraticCurveTo(x, y, x - r * 3, y); ctx.quadraticCurveTo(x, y, x, y - r * 3); ctx.fill(); }
    } },

    /* —— 浅色 —— */
    pines: { lift: 0.22, n: '晨雾松林', dark: false, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#c9d6d9'], [.5, '#e4e9e6'], [1, '#f1efe8']]);
      glow(ctx, W * .62, H * .3, W * .4, '255,250,235', .6);
      const L = [['rgba(150,170,170,.55)', .62, .06], ['rgba(110,135,135,.65)', .74, .07], ['rgba(70,95,95,.75)', .88, .08], ['rgba(40,60,58,.9)', 1.04, .1]];
      L.forEach(([c, yb, sz], i) => {
        range(ctx, W, H, ridge(R, [[4, 1]]), yb + .02, .04, c);
        const n = Math.round(W / (W * sz * .55));
        for (let k = 0; k < n * 1.6; k++) pine(ctx, R() * W, H * (yb - .01 + R() * .03), H * sz * (1.1 + R() * 1.6), c);
        mist(ctx, W, H, yb - .03, .07, '240,242,238', .7);
      });
    } },

    hills: { lift: 0.32, n: '麦田丘陵', dark: false, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#b9d3df'], [.5, '#f2e4cf'], [.75, '#f7dcb8']]);
      glow(ctx, W * .3, H * .42, W * .35, '255,236,200', .7);
      const L = [['#c9c49a', .58, .1], ['#b7b27a', .68, .12], ['#d1b36a', .8, .14], ['#a9a45c', .92, .13], ['#c6a35a', 1.05, .14]];
      L.forEach(([c, b, a], i) => {
        const f = ridge(R, [[2 + i % 2, .8], [5, .2]]);
        range(ctx, W, H, f, b, a, c);
        if (i % 2) { // 一排柏树站在坡顶
          for (let k = 0; k < 5; k++) {
            const t = R(), x = t * W, y = H * (b - a * f(t)), h = H * (.04 + .03 * i);
            ctx.fillStyle = `rgba(52,64,40,${.55 + i * .08})`; ctx.beginPath(); ctx.ellipse(x, y - h / 2, h * .13, h / 2, 0, 0, 7); ctx.fill();
          }
        }
        mist(ctx, W, H, b - a * .3, .04, '255,244,225', .35);
      });
    } },

    dunes: { lift: 0.3, n: '沙丘', dark: false, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#e9d6bd'], [.55, '#f6e7cf'], [1, '#f2d5ae']]);
      const sx = W * .7, sy = H * .46, sr = Math.min(W, H) * .05;
      glow(ctx, sx, sy, sr * 8, '255,232,190', .55); ctx.fillStyle = '#fff3dc'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, 7); ctx.fill();
      const C = [['#e8bf8c', '#d29a62'], ['#e2b07a', '#c4844d'], ['#dba26a', '#b8733e'], ['#d39460', '#a9643a']];
      C.forEach(([lt, dk], i) => {
        const b = .6 + i * .12, a = .14, f = ridge(R, [[2 + i, .8], [6, .2]]);
        // 迎光面亮、背光面暗：先填暗色，再沿山脊偏一点填亮色
        range(ctx, W, H, f, b, a, dk);
        ctx.save(); ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += Math.max(2, W / 400)) ctx.lineTo(x, H * (b - a * f(x / W)));
        ctx.lineTo(W, H); ctx.closePath(); ctx.clip();
        ctx.fillStyle = lin(ctx, H * (b - a), H * (b + .08), [[0, lt], [1, dk]]);
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W * 1.08; x += Math.max(2, W / 400)) ctx.lineTo(x - W * .06, H * (b - a * f(Math.min(x, W) / W)) + H * .01);
        ctx.lineTo(W, H); ctx.closePath(); ctx.fill(); ctx.restore();
      });
    } },

    clouds: { lift: 0.3, n: '云海', dark: false, draw(ctx, W, H, R) {
      sky(ctx, W, H, [[0, '#a9c4dc'], [.45, '#d9dfe8'], [.75, '#f3dfd8'], [1, '#f6e6dc']]);
      glow(ctx, W * .5, H * .62, W * .5, '255,230,210', .5);
      range(ctx, W, H, ridge(R, [[3, .6], [10, .3], [25, .1]]), .7, .3, 'rgba(120,135,160,.55)');
      range(ctx, W, H, ridge(R, [[4, .6], [13, .4]]), .72, .18, 'rgba(95,110,140,.6)');
      // 云海：很多软边的白色圆团叠起来
      for (let i = 0; i < 260; i++) {
        const x = R() * W, y = H * (.66 + Math.pow(R(), .7) * .4), r = Math.min(W, H) * (.05 + R() * .12);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(255,252,250,.55)'); g.addColorStop(1, 'rgba(255,250,248,0)');
        ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      mist(ctx, W, H, .7, .06, '255,250,246', .6);
    } },
  };

  // 胶片颗粒：一块小噪点图，平铺在风景上面
  let grainURL = '';
  function grain() {
    if (grainURL) return grainURL;
    const c = document.createElement('canvas'); c.width = c.height = 160; const x = c.getContext('2d'), im = x.createImageData(160, 160), d = im.data, R = rng(7);
    for (let i = 0; i < d.length; i += 4) { const v = R() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 26; }
    x.putImageData(im, 0, 0); return grainURL = c.toDataURL();
  }
  const cache = {};
  function render(id, W, H) {
    const S = SCENES[id]; if (!S || !S.draw) return null;
    const k = id + W + 'x' + H; if (cache[k]) return cache[k];
    // lift：纸张会盖住画面中下部，所以把地平线往上提一些，只留上面一点天空
    const lift = S.lift || 0, Hs = Math.round(H / (1 - lift));
    const full = document.createElement('canvas'); full.width = W; full.height = Hs;
    S.draw(full.getContext('2d'), W, Hs, rng(id.length * 977 + id.charCodeAt(0) * 31));
    if (!lift) return cache[k] = full;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    c.getContext('2d').drawImage(full, 0, Hs - H, W, H, 0, 0, W, H);
    return cache[k] = c;
  }
  window.LetterScenes = { SCENES, render, grain };
})();
