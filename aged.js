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
  let F = null;   // 噪声场只算一次，三个参数变化时只重新合成
  function fields() {
    if (F) return F;
    const R = rng(20261217);
    F = {
      mott: fbm([[192, 192, 1], [96, 96, .6], [48, 48, .35]], R),           // 浓淡不均：大块、柔和
      wind: fbm([[192, 3, 1], [96, 2, .6], [384, 4, .5]], R),               // 风蚀：很扁的格子，像一道道沙痕
      sway: fbm([[256, 64, 1]], R),
      fine: fbm([[2, 2, 1], [3, 3, .6]], R),                                // 缺墨：2–3px 硬颗粒
      clus: fbm([[64, 64, 1], [32, 32, .5]], R),                            //       成簇
      chip: fbm([[8, 8, 1], [6, 6, .5]], R),                                //       小缺口
      pit: new Float32Array(SIZE * SIZE).map(() => R()),                     //       沙粒小孔
    };
    return F;
  }
  const q = v => Math.round(Math.max(0, Math.min(1, +v || 0)) * 20) / 20;
  /** 三个参数各 0–1：m 浓淡不均、w 风蚀痕、d 缺墨 → 遮罩贴图 data URL（按 0.05 一档缓存） */
  function maskURL(m, w, d) {
    m = q(m); w = q(w); d = q(d);
    if (!m && !w && !d) return '';
    const key = m + '|' + w + '|' + d;
    if (cache.has(key)) return cache.get(key);
    const { mott, wind, sway, fine, clus, chip, pit } = fields();
    const img = new ImageData(SIZE, SIZE), px = img.data;
    for (let i = 0; i < SIZE * SIZE; i++) {
      let a = 1;
      if (m) a *= 1 - .6 * m * smooth(.36, .74, mott[i]);
      if (w) { const v = wind[i] + (sway[i] - .5) * .3; a *= 1 - .88 * w * smooth(.62 - .04 * w, .68, v); }
      if (d) {
        const dens = .04 + .1 * d + .3 * d * smooth(.42, .72, clus[i]);
        if (fine[i] > 1 - dens) a *= .05 + .5 * (1 - d);
        if (chip[i] > .88 - .08 * d && clus[i] > .52) a *= .08;
        if (pit[i] < .06 * d) a *= .25;
      }
      a = Math.max(.06, a);
      const p = i * 4; px[p] = px[p + 1] = px[p + 2] = 255; px[p + 3] = Math.round(a * 255);
    }
    const cv = document.createElement('canvas'); cv.width = cv.height = SIZE;
    cv.getContext('2d').putImageData(img, 0, 0);
    const url = cv.toDataURL('image/png');
    if (cache.size > 40) cache.delete(cache.keys().next().value);
    cache.set(key, url);
    return url;
  }
  /** 旧版只有一个「做旧」数值：三项同时用这个值 */
  function norm(x) {
    if (x == null || x === 0) return { m: 0, w: 0, d: 0 };
    if (typeof x === 'number') return { m: x, w: x, d: x };
    return { m: +x.m || 0, w: +x.w || 0, d: +x.d || 0 };
  }
  const on = x => { const n = norm(x); return n.m > 0 || n.w > 0 || n.d > 0; };
  window.LetterAged = { maskURL, norm, on, SIZE };
})();
