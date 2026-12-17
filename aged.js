/* 写信 · Letter —— 做旧（V6.0）
 * 让字迹像被岁月和风沙磨过：不是在字上盖东西（那会像橡皮擦或补丁），
 * 而是给文字一张「墨还剩多少」的遮罩：遮罩透明的地方墨掉了，露出下面原本的纸。
 * 三层叠在一起：
 *   1. 浓淡不均（大块、柔和）：墨色有的地方饱满，有的地方淡
 *   2. 风蚀痕（横向拉长、略带起伏）：像被沙一道道吹过
 *   3. 缺墨斑点（细碎成簇）+ 少量小缺口：像纸面起毛、印刷掉墨
 * 生成一张 768×768 的无缝贴图（alpha 通道 = 留下的墨），强度 0–1。 */
'use strict';
(function () {
  const SIZE = 768;
  function rng(seed) { let s = (seed * 9973 + 12345) % 2147483647; if (s <= 0) s += 2147483646; const f = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) f(); return f; }
  const fade = t => t * t * (3 - 2 * t);
  /** 无缝值噪声，可以横竖不同的格子大小（cx、cy 必须整除 SIZE），返回 [0,1] */
  function noise(cx, cy, R) {
    const gx = SIZE / cx, gy = SIZE / cy, g = new Float32Array(gx * gy);
    for (let i = 0; i < g.length; i++) g[i] = R();
    const out = new Float32Array(SIZE * SIZE);
    for (let y = 0; y < SIZE; y++) {
      const fy = y / cy, y0 = Math.floor(fy), ty = fade(fy - y0), r0 = (y0 % gy) * gx, r1 = ((y0 + 1) % gy) * gx;
      for (let x = 0; x < SIZE; x++) {
        const fx = x / cx, x0 = Math.floor(fx), tx = fade(fx - x0), c0 = x0 % gx, c1 = (x0 + 1) % gx;
        const a = g[r0 + c0] + (g[r0 + c1] - g[r0 + c0]) * tx, b = g[r1 + c0] + (g[r1 + c1] - g[r1 + c0]) * tx;
        out[y * SIZE + x] = a + (b - a) * ty;
      }
    }
    return out;
  }
  function fbm(list, R) {
    const out = new Float32Array(SIZE * SIZE); let tw = 0;
    for (const [cx, cy, w] of list) { const n = noise(cx, cy, R); tw += w; for (let i = 0; i < out.length; i++) out[i] += n[i] * w; }
    for (let i = 0; i < out.length; i++) out[i] /= tw;
    return out;
  }
  const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

  const cache = new Map();
  /** 强度 k（0–1）→ 遮罩贴图的 data URL；按 0.05 一档缓存 */
  function maskURL(k) {
    k = Math.round(Math.max(0, Math.min(1, k)) * 20) / 20;
    if (!k) return '';
    if (cache.has(k)) return cache.get(k);
    const R = rng(20261217);
    // 1. 浓淡不均：大块、柔和
    const mott = fbm([[192, 192, 1], [96, 96, .6], [48, 48, .35]], R);
    // 2. 风蚀：很扁的格子（横向长、纵向 2–3px），阈值收得很窄，边缘干脆，像一道道沙痕
    const wind = fbm([[192, 3, 1], [96, 2, .6], [384, 4, .5]], R);
    const sway = fbm([[256, 64, 1]], R);
    // 3. 缺墨：2–3px 的硬颗粒，在「簇」里更密
    const fine = fbm([[2, 2, 1], [3, 3, .6]], R);
    const clus = fbm([[64, 64, 1], [32, 32, .5]], R);
    const chip = fbm([[8, 8, 1], [6, 6, .5]], R);
    const img = new ImageData(SIZE, SIZE), d = img.data;
    for (let i = 0; i < SIZE * SIZE; i++) {
      let a = 1;
      a *= 1 - .55 * k * smooth(.36, .74, mott[i]);                                // 浓淡
      const w = wind[i] + (sway[i] - .5) * .3;
      a *= 1 - .85 * k * smooth(.6, .67, w);                                       // 风蚀痕
      const dens = .1 + .32 * k * smooth(.42, .72, clus[i]);
      if (fine[i] > 1 - dens) a *= .05 + .4 * (1 - k);                             // 缺墨颗粒
      if (chip[i] > .86 - .07 * k && clus[i] > .52) a *= .08;                      // 小缺口
      if (R() < .05 * k) a *= .25;                                                 // 沙粒小孔
      a = Math.max(.06, a);
      const p = i * 4; d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = Math.round(a * 255);
    }
    const cv = document.createElement('canvas'); cv.width = cv.height = SIZE;
    cv.getContext('2d').putImageData(img, 0, 0);
    const url = cv.toDataURL('image/png');
    cache.set(k, url);
    return url;
  }
  window.LetterAged = { maskURL, SIZE };
})();
