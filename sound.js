/* 写信 · Letter —— 打字声（Web Audio 现场合成，不需要音频文件） */
'use strict';
(function () {
  let ctx = null, master = null, noise = null, vol = .5, kind = 'typewriter';
  function init() {
    if (ctx) return ctx.state === 'suspended' ? ctx.resume() : null;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = vol;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * .6);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  }
  const rnd = (a, b) => a + Math.random() * (b - a);

  function burst(t, { f = 3000, q = 1.2, dur = .03, gain = .6, type = 'bandpass', attack = .0015 }) {
    const src = ctx.createBufferSource(); src.buffer = noise;
    const flt = ctx.createBiquadFilter(); flt.type = type; flt.frequency.value = f; flt.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master);
    src.start(t, Math.random() * .4); src.stop(t + dur + .02);
  }
  function thump(t, { f = 140, dur = .06, gain = .5, type = 'triangle', drop = .6 }) {
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * drop, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function bell(t, gain = .32) {
    [[2093, 1], [3136, .45], [5274, .18]].forEach(([f, k]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + 1.4);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.5);
    });
  }
  function ratchet(t, n = 9, step = .028) {
    for (let i = 0; i < n; i++) burst(t + i * step * rnd(.85, 1.1), { f: rnd(1800, 2600), q: 3, dur: .018, gain: .28 });
    burst(t, { f: 700, q: .7, dur: n * step + .05, gain: .12, attack: .03 });
    thump(t + n * step + .01, { f: 110, dur: .09, gain: .5 });
  }

  // 五声音阶（C D E G A，第五八度）
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
  function note(t, f, gain = .25, dur = .55) {
    [[1, 1], [4, .18], [10, .05]].forEach(([h, k]) => {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f * h;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + .004); g.gain.exponentialRampToValueAtTime(.0005, t + dur / h ** .3);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
    });
  }
  function ping(t, f, gain, dur) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .002); g.gain.exponentialRampToValueAtTime(.0005, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02);
  }
  function sweep(t, f0, f1, dur, gain) {
    const src = ctx.createBufferSource(); src.buffer = noise;
    const flt = ctx.createBiquadFilter(); flt.type = 'bandpass'; flt.Q.value = 2;
    flt.frequency.setValueAtTime(f0, t); flt.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + .05); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    src.connect(flt); flt.connect(g); g.connect(master); src.start(t, Math.random() * .1); src.stop(t + dur + .02);
  }

  /* ---------- 和弦：吉他忧郁（小调为主），木琴欢快（大调为主） ---------- */
  const mtof = n => 440 * Math.pow(2, (n - 69) / 12);
  // 吉他的六弦按法（MIDI 音高，从低到高）
  const GUITAR_CHORDS = {
    Am: [45, 52, 57, 60, 64], Em: [40, 47, 52, 55, 59, 64], Dm: [50, 57, 62, 65], F: [41, 48, 53, 57, 60, 65],
    C: [48, 52, 55, 60, 64], G: [43, 47, 50, 55, 59, 67], E7: [40, 47, 50, 56, 59, 64], Am7: [45, 52, 55, 60, 64], Fmaj7: [41, 48, 52, 57, 60, 64],
  };
  // 走向：每个和弦后面接哪些比较好听（偏小调、带一点叹息）
  const GUITAR_NEXT = { Am: ['F', 'Dm', 'Em', 'Fmaj7', 'Am7'], Am7: ['Dm', 'F', 'Fmaj7'], Dm: ['Am', 'E7', 'G', 'Em'], Em: ['Am', 'F', 'Am7'], F: ['C', 'G', 'Em', 'Dm'], Fmaj7: ['Em', 'Am', 'G'], C: ['Am', 'G', 'Fmaj7'], G: ['Am', 'Em', 'C'], E7: ['Am', 'Am7'] };
  const MARIMBA_CHORDS = { C: [60, 64, 67, 72, 76, 79], F: [65, 69, 72, 77, 81, 84], G: [67, 71, 74, 79, 83, 86], Am: [69, 72, 76, 81, 84], D: [62, 66, 69, 74, 78, 81], Em: [64, 67, 71, 76, 79] };
  const MARIMBA_NEXT = { C: ['G', 'F', 'Am', 'D'], G: ['C', 'Em', 'F', 'Am'], F: ['C', 'G', 'D'], Am: ['F', 'G', 'C'], D: ['G', 'C'], Em: ['F', 'C', 'Am'] };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  function chordWalker(next, first) {
    let cur = first, left = 6 + Math.floor(Math.random() * 6), idx = 0;
    return {
      get chord() { return cur; },
      step() { if (--left <= 0) { cur = pick(next[cur]); left = 6 + Math.floor(Math.random() * 7); idx = 0; } return cur; },
      change() { cur = pick(next[cur]); left = 6 + Math.floor(Math.random() * 7); idx = 0; return cur; },
      // 分解和弦：大致往上走，偶尔跳一下，听起来像在弹而不是乱按
      nextIdx(n) { idx = Math.random() < .25 ? Math.floor(Math.random() * n) : (idx + 1 + (Math.random() < .3 ? 1 : 0)) % n; return idx; },
    };
  }
  const gw = chordWalker(GUITAR_NEXT, 'Am'), mw = chordWalker(MARIMBA_NEXT, 'C');
  // 吉他：Karplus–Strong 拨弦（一段短噪声在延迟线里来回、慢慢变软）
  const ksCache = new Map();
  function pluckBuf(f, bright) {
    const key = Math.round(f * 10) + ':' + bright; if (ksCache.has(key)) return ksCache.get(key);
    const sr = ctx.sampleRate, len = Math.floor(sr * 2.2), buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
    const N = Math.max(2, Math.round(sr / f)), line = new Float32Array(N);
    for (let i = 0; i < N; i++) line[i] = (Math.random() * 2 - 1) * (.6 + .4 * Math.sin(Math.PI * i / N));
    const decay = .9965 - Math.max(0, (f - 300) / 9000), mix = bright ? .5 : .62;
    let p = 0, prev = 0;
    for (let i = 0; i < len; i++) { const cur = line[p], nx = line[(p + 1) % N]; const v = (cur * (1 - mix) + nx * mix) * decay; line[p] = v; d[i] = cur * .8 + prev * .2; prev = cur; p = (p + 1) % N; }
    if (ksCache.size > 80) ksCache.clear();
    ksCache.set(key, buf); return buf;
  }
  function pluck(t, midi, gain = .5, dur = 1.8, bright = 0) {
    const src = ctx.createBufferSource(); src.buffer = pluckBuf(mtof(midi), bright);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600 + midi * 20; lp.Q.value = .4;
    const g = ctx.createGain(); g.gain.setValueAtTime(gain, t); g.gain.setTargetAtTime(.0001, t + dur * .55, dur * .25);
    src.connect(lp); lp.connect(g); g.connect(master); src.start(t); src.stop(t + dur + .3);
  }
  function strum(t, notes, gain = .34, gap = .022) { notes.forEach((n, i) => pluck(t + i * gap * (.8 + Math.random() * .4), n, gain * (1 - i * .05), 2.2)); }

  /* ---------- 钢琴：多变——大调、小调、爵士和弦都有，隔一阵会转调、换情绪 ---------- */
  // 和弦用相对根音的半音表示；左手低音 + 右手和弦音
  const PIANO_Q = { maj: [0, 4, 7, 12], m: [0, 3, 7, 12], maj7: [0, 4, 7, 11, 14], m7: [0, 3, 7, 10, 14], dom7: [0, 4, 7, 10], sus2: [0, 2, 7, 12], sus4: [0, 5, 7, 12], add9: [0, 4, 7, 14], m9: [0, 3, 10, 14], dim: [0, 3, 6, 9] };
  // 三种情绪，每种是一组（级数根音, 和弦性质）的走向
  const PIANO_MOODS = {
    明亮: [[0, 'maj7'], [5, 'add9'], [7, 'sus4'], [9, 'm7'], [2, 'm7'], [7, 'dom7'], [4, 'm7']],
    温柔: [[9, 'm9'], [5, 'maj7'], [0, 'add9'], [7, 'sus2'], [2, 'm7'], [4, 'm'], [11, 'dim']],
    爵士: [[2, 'm7'], [7, 'dom7'], [0, 'maj7'], [9, 'm7'], [4, 'm7'], [5, 'maj7'], [10, 'dom7']],
  };
  const pianoState = { key: 60, mood: '明亮', idx: 0, left: 6, n: 0, keysSinceMod: 0 };
  function pianoChord() { const [deg, q] = PIANO_MOODS[pianoState.mood][pianoState.idx]; return { root: pianoState.key - 12 + deg, tones: PIANO_Q[q] }; }
  function pianoNext(force) {
    if (!force && --pianoState.left > 0) return;
    const prog = PIANO_MOODS[pianoState.mood];
    // 多半往下一个走，偶尔跳着走
    pianoState.idx = Math.random() < .7 ? (pianoState.idx + 1) % prog.length : Math.floor(Math.random() * prog.length);
    pianoState.left = 4 + Math.floor(Math.random() * 6);
    // 走了一阵就换情绪、转个调
    if (++pianoState.keysSinceMod > 6 && Math.random() < .3) {
      pianoState.keysSinceMod = 0;
      pianoState.mood = pick(Object.keys(PIANO_MOODS).filter(m => m !== pianoState.mood));
      pianoState.key = 57 + pick([0, 2, 3, 5, 7, 8]);
      pianoState.idx = 0;
    }
  }
  function pianoNote(t, midi, gain = .3, dur = 2.2) {
    const f = mtof(midi), bright = Math.min(1, Math.max(.25, (midi - 36) / 60));
    const out = ctx.createGain(); out.gain.value = 1;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800 + f * 6 * bright, t); lp.frequency.exponentialRampToValueAtTime(700 + f * 1.5, t + dur * .7);
    lp.connect(out); out.connect(master);
    // 几个泛音 + 一点点走音，听起来像琴弦
    [[1, 1, 0], [2, .45, 1.5], [3, .22, -2], [4, .12, 2.5], [5, .06, -3]].forEach(([h, k, det]) => {
      const o = ctx.createOscillator(); o.type = h === 1 ? 'triangle' : 'sine'; o.frequency.value = f * h; o.detune.value = det;
      const g = ctx.createGain(), d = dur / (1 + h * .35);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain * k, t + .006);
      g.gain.setTargetAtTime(gain * k * .35, t + .01, .12); g.gain.setTargetAtTime(.0001, t + .25, d * .32);
      o.connect(g); g.connect(lp); o.start(t); o.stop(t + dur + .4);
    });
    burst(t, { f: 1800 + f, q: .8, dur: .02, gain: gain * .25 });   // 琴槌碰到弦的那一下
  }

  const PROFILES = {
    typewriter: { n: '打字机',
      key(t) { burst(t, { f: rnd(2600, 3600), q: 1.4, dur: .035, gain: rnd(.5, .7) }); thump(t, { f: rnd(130, 170), dur: .05, gain: .45 }); burst(t + rnd(.011, .016), { f: rnd(4200, 5200), q: 2, dur: .02, gain: .25 }); },
      space(t) { burst(t, { f: 900, q: .9, dur: .05, gain: .55 }); thump(t, { f: 95, dur: .08, gain: .6 }); },
      back(t) { burst(t, { f: 1700, q: 1.5, dur: .03, gain: .4 }); thump(t, { f: 120, dur: .04, gain: .3 }); },
      enter(t) { bell(t); ratchet(t + .09); },
      bell(t) { bell(t, .22); },
    },
    vintage: { n: '老式打字机',
      key(t) { burst(t, { f: rnd(1700, 2400), q: 1, dur: .05, gain: rnd(.6, .8) }); thump(t, { f: rnd(95, 125), dur: .08, gain: .6, type: 'sine' }); burst(t + rnd(.018, .026), { f: rnd(3000, 3800), q: 2.5, dur: .03, gain: .35 }); burst(t + .045, { f: 5200, q: 4, dur: .015, gain: .12 }); },
      space(t) { burst(t, { f: 600, q: .8, dur: .07, gain: .6 }); thump(t, { f: 80, dur: .1, gain: .7, type: 'sine' }); },
      back(t) { burst(t, { f: 1300, q: 1.2, dur: .045, gain: .45 }); },
      enter(t) { bell(t, .38); ratchet(t + .12, 12, .032); },
      bell(t) { bell(t, .28); },
    },
    keyboard: { n: '机械键盘',
      key(t) { burst(t, { f: rnd(3800, 4600), q: 2.2, dur: .018, gain: .45 }); thump(t + .006, { f: rnd(260, 320), dur: .035, gain: .3, type: 'sine', drop: .8 }); },
      space(t) { burst(t, { f: 2200, q: 1.4, dur: .025, gain: .45 }); thump(t + .006, { f: 180, dur: .05, gain: .4, type: 'sine', drop: .8 }); },
      back(t) { burst(t, { f: 3300, q: 2, dur: .018, gain: .38 }); },
      enter(t) { burst(t, { f: 2600, q: 1.4, dur: .03, gain: .55 }); thump(t + .006, { f: 200, dur: .06, gain: .45, type: 'sine', drop: .8 }); },
      bell() {},
    },
    electric: { n: '电动打字机',
      key(t) { burst(t, { f: rnd(4200, 5400), q: 2.6, dur: .018, gain: rnd(.45, .6) }); thump(t, { f: rnd(210, 250), dur: .03, gain: .35, type: 'square', drop: .5 }); ping(t + .004, rnd(2900, 3400), .05, .06); },
      space(t) { burst(t, { f: 2400, q: 1.6, dur: .03, gain: .45 }); thump(t, { f: 150, dur: .05, gain: .45, type: 'square', drop: .5 }); },
      back(t) { burst(t, { f: 3600, q: 2, dur: .02, gain: .35 }); },
      enter(t) { sweep(t, 300, 1400, .32, .16); bell(t + .3, .16); thump(t + .34, { f: 120, dur: .08, gain: .4 }); },
      bell(t) { bell(t, .14); },
    },
    marimba: { n: '木琴',
      // 欢快：大调和弦里的音，一个字一个音，几个字换一个和弦
      key(t) { const c = MARIMBA_CHORDS[mw.step()]; note(t, mtof(c[mw.nextIdx(c.length)]), .27); },
      space(t) { const c = MARIMBA_CHORDS[mw.chord]; note(t, mtof(c[0] - 12), .3, .7); },
      back(t) { note(t, mtof(MARIMBA_CHORDS[mw.chord][1] - 12), .16, .2); },
      enter(t) { const c = MARIMBA_CHORDS[mw.change()]; c.slice(0, 4).forEach((n, i) => note(t + i * .07, mtof(n), .24)); note(t + .3, mtof(c[c.length - 1]), .2, .8); },
      bell(t) { note(t, mtof(MARIMBA_CHORDS[mw.chord][2] + 12), .18); },
    },
    piano: { n: '钢琴',
      // 多变：右手弹和弦里的音（偶尔经过音），空格是左手低音，回车弹整个和弦并往下走
      key(t) {
        pianoNext(false); const c = pianoChord();
        const pool = c.tones.map(x => c.root + 12 + x);
        let n = pool[Math.floor(Math.random() * pool.length)];
        if (Math.random() < .18) n += pick([2, -1, 5]);   // 偶尔一个经过音
        pianoNote(t, n + (Math.random() < .25 ? 12 : 0), .26, 1.8);
      },
      space(t) { const c = pianoChord(); pianoNote(t, c.root - 12, .32, 2.6); pianoNote(t + .01, c.root - 5, .14, 2.2); },
      back(t) { const c = pianoChord(); pianoNote(t, c.root + c.tones[1], .1, .3); },
      enter(t) { pianoNext(true); const c = pianoChord(); pianoNote(t, c.root - 12, .3, 3); c.tones.forEach((x, i) => pianoNote(t + .03 + i * .035, c.root + 12 + x, .2, 3)); },
      bell(t) { const c = pianoChord(); pianoNote(t, c.root + 24 + c.tones[2], .16, 2.4); },
    },
    guitar: { n: '吉他',
      // 忧郁：小调走向的分解和弦，空格是低音，回车扫一下整个和弦并换到下一个
      key(t) { const c = GUITAR_CHORDS[gw.step()]; const hi = c.slice(1); pluck(t, hi[gw.nextIdx(hi.length)], .42, 1.9); },
      space(t) { pluck(t, GUITAR_CHORDS[gw.chord][0], .5, 2.4); },
      back(t) { pluck(t, GUITAR_CHORDS[gw.chord][1], .2, .35); },
      enter(t) { strum(t, GUITAR_CHORDS[gw.change()]); },
      bell(t) { const c = GUITAR_CHORDS[gw.chord]; pluck(t, c[c.length - 1] + 12, .22, 2.2, 1); },
    },
  };

  /* 禅定模式的环境声：雨声 / 海浪 / 篝火（全部现场合成） */
  let amb = null;
  function noiseBuf(sec, color) {
    const len = ctx.sampleRate * sec, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0, last = 0;
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1;
        if (color === 'brown') { last = (last + .02 * w) / 1.02; d[i] = last * 3.2; }
        else { b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
      }
      // 首尾交叉淡化，循环时没有接缝
      const fade = Math.floor(ctx.sampleRate * .05);
      for (let i = 0; i < fade; i++) { const k = i / fade; d[i] = d[i] * k + d[len - fade + i] * (1 - k); }
    }
    return buf;
  }
  function stopAmb() {
    if (!amb) return;
    const a = amb; amb = null;
    a.g.gain.setTargetAtTime(0, ctx.currentTime, .6);
    setTimeout(() => { a.nodes.forEach(n => { try { n.stop(); } catch {} }); clearInterval(a.t); }, 2500);
  }
  const AMBIENTS = {
    rain: { n: '雨声', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(4, 'pink'); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
      src.connect(hp); hp.connect(lp); lp.connect(g); src.start();
      const drop = () => { const t = ctx.currentTime, o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; const f = 900 + Math.random() * 1600; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .08); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.025 + Math.random() * .03, t + .004); og.gain.exponentialRampToValueAtTime(.0005, t + .12); o.connect(og); og.connect(g); o.start(t); o.stop(t + .15); };
      return { nodes: [src], t: setInterval(() => { if (Math.random() < .55) drop(); }, 260), level: .22 };
    } },
    waves: { n: '海浪', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(6, 'pink'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = .4;
      const swell = ctx.createGain(); swell.gain.value = .35;
      // 慢慢涨落的浪：约 9 秒一次，浪头时声音更亮
      const lfo = ctx.createOscillator(); lfo.frequency.value = 1 / 9;
      const lg = ctx.createGain(); lg.gain.value = .32; lfo.connect(lg); lg.connect(swell.gain);
      const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 1 / 9;
      const lg2 = ctx.createGain(); lg2.gain.value = 500; lfo2.connect(lg2); lg2.connect(lp.frequency);
      const deep = ctx.createBufferSource(); deep.buffer = noiseBuf(5, 'brown'); deep.loop = true;
      const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 220;
      const dg = ctx.createGain(); dg.gain.value = .5;
      src.connect(lp); lp.connect(swell); swell.connect(g); deep.connect(dl); dl.connect(dg); dg.connect(g);
      src.start(); deep.start(); lfo.start(); lfo2.start();
      return { nodes: [src, deep, lfo, lfo2], t: 0, level: .3 };
    } },
    fire: { n: '篝火', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(5, 'brown'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
      const bg = ctx.createGain(); bg.gain.value = .55;
      src.connect(lp); lp.connect(bg); bg.connect(g); src.start();
      const crack = () => {
        const t = ctx.currentTime, n = 1 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
          const s = ctx.createBufferSource(); s.buffer = noise;
          const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500 + Math.random() * 3500; f.Q.value = 1.5;
          const cg = ctx.createGain(), tt = t + i * (.01 + Math.random() * .04), amp = .08 + Math.random() * .22;
          cg.gain.setValueAtTime(0, tt); cg.gain.linearRampToValueAtTime(amp, tt + .001); cg.gain.exponentialRampToValueAtTime(.0005, tt + .015 + Math.random() * .03);
          s.connect(f); f.connect(cg); cg.connect(g); s.start(tt, Math.random() * .4); s.stop(tt + .06);
        }
      };
      return { nodes: [src], t: setInterval(() => { if (Math.random() < .42) crack(); }, 140), level: .32 };
    } },
    /* —— 下面这些给桌面风景配环境声 —— */
    wind: { n: '风', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(6, 'pink'); src.loop = true;
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = .8;
      const sw = ctx.createGain(); sw.gain.value = .55;
      // 两个很慢、周期不同的起伏：风一阵紧一阵松，音色也跟着变
      const l1 = ctx.createOscillator(); l1.frequency.value = 1 / 7.3; const g1 = ctx.createGain(); g1.gain.value = 260; l1.connect(g1); g1.connect(bp.frequency);
      const l2 = ctx.createOscillator(); l2.frequency.value = 1 / 11.7; const g2 = ctx.createGain(); g2.gain.value = .4; l2.connect(g2); g2.connect(sw.gain);
      src.connect(bp); bp.connect(sw); sw.connect(g); src.start(); l1.start(); l2.start();
      return { nodes: [src, l1, l2], t: 0, level: .5 };
    } },
    breeze: { n: '微风', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(6, 'pink'); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
      const sw = ctx.createGain(); sw.gain.value = .35;
      const l = ctx.createOscillator(); l.frequency.value = 1 / 6.1; const lg = ctx.createGain(); lg.gain.value = .3; l.connect(lg); lg.connect(sw.gain);
      src.connect(hp); hp.connect(lp); lp.connect(sw); sw.connect(g); src.start(); l.start();
      return { nodes: [src, l], t: 0, level: .28 };
    } },
    crickets: { n: '虫鸣', start(g) {
      // 两三只蟋蟀：每声是 3～4 个极短的高音脉冲
      const bugs = [4300, 4700, 3900].map(f => ({ f, pan: Math.random() * 1.6 - .8, next: 0 }));
      const chirp = b => {
        const t = ctx.currentTime + .02, n = 3 + (Math.random() < .5), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (p) { p.pan.value = b.pan; p.connect(g); }
        for (let i = 0; i < n; i++) {
          const o = ctx.createOscillator(), og = ctx.createGain(), tt = t + i * .045;
          o.type = 'sine'; o.frequency.value = b.f + Math.random() * 60;
          og.gain.setValueAtTime(0, tt); og.gain.linearRampToValueAtTime(.05, tt + .006); og.gain.linearRampToValueAtTime(0, tt + .03);
          o.connect(og); og.connect(p || g); o.start(tt); o.stop(tt + .04);
        }
      };
      let k = 0;
      return { nodes: [], t: setInterval(() => { k++; bugs.forEach((b, i) => { if (k >= b.next) { chirp(b); b.next = k + 3 + Math.floor(Math.random() * (i ? 6 : 3)); } }); }, 180), level: .5 };
    } },
    birds: { n: '鸟鸣', start(g) {
      // 偶尔一只鸟叫：几个快速滑音或颤音，位置随机
      const sing = () => {
        const t = ctx.currentTime + .02, n = 2 + Math.floor(Math.random() * 5), base = 2200 + Math.random() * 1800, p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
        if (p) { p.pan.value = Math.random() * 1.6 - .8; p.connect(g); }
        const trill = Math.random() < .35;
        for (let i = 0; i < n; i++) {
          const o = ctx.createOscillator(), og = ctx.createGain(), tt = t + i * (trill ? .06 : .13 + Math.random() * .08), d = trill ? .05 : .08 + Math.random() * .07;
          const f0 = base * (1 + (Math.random() - .5) * .25), f1 = f0 * (trill ? 1.1 : (Math.random() < .5 ? 1.35 : .75));
          o.type = 'sine'; o.frequency.setValueAtTime(f0, tt); o.frequency.exponentialRampToValueAtTime(f1, tt + d);
          og.gain.setValueAtTime(0, tt); og.gain.linearRampToValueAtTime(.06, tt + .01); og.gain.exponentialRampToValueAtTime(.0005, tt + d);
          o.connect(og); og.connect(p || g); o.start(tt); o.stop(tt + d + .02);
        }
      };
      return { nodes: [], t: setInterval(() => { if (Math.random() < .28) sing(); }, 900), level: .6 };
    } },
    stream: { n: '溪流', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(5, 'pink'); src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
      const bp = ctx.createBiquadFilter(); bp.type = 'peaking'; bp.frequency.value = 2400; bp.gain.value = 6;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
      const bg = ctx.createGain(); bg.gain.value = .5;
      src.connect(hp); hp.connect(bp); bp.connect(lp); lp.connect(bg); bg.connect(g); src.start();
      // 水流的「咕噜」：音色中心不停地小幅跳动
      return { nodes: [src], t: setInterval(() => { bp.frequency.setTargetAtTime(1600 + Math.random() * 2200, ctx.currentTime, .05); bg.gain.setTargetAtTime(.38 + Math.random() * .22, ctx.currentTime, .08); }, 110), level: .3 };
    } },
    lapping: { n: '湖水', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(5, 'brown'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
      const sw = ctx.createGain(); sw.gain.value = .45;
      const l = ctx.createOscillator(); l.frequency.value = 1 / 3.6; const lg = ctx.createGain(); lg.gain.value = .3; l.connect(lg); lg.connect(sw.gain);
      src.connect(lp); lp.connect(sw); sw.connect(g); src.start(); l.start();
      return { nodes: [src, l], t: 0, level: .45 };
    } },
    pad: { n: '低吟', start(g) {
      // 很轻的持续和弦，慢慢地呼吸
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.connect(g);
      const sw = ctx.createGain(); sw.gain.value = .5; sw.connect(lp);
      const l = ctx.createOscillator(); l.frequency.value = 1 / 13; const lg = ctx.createGain(); lg.gain.value = .3; l.connect(lg); lg.connect(sw.gain); l.start();
      const nodes = [l];
      [110, 164.8, 220.5, 277.2, 329.6].forEach((f, i) => { const o = ctx.createOscillator(); o.type = i % 2 ? 'sine' : 'triangle'; o.frequency.value = f; o.detune.value = (Math.random() - .5) * 8; const og = ctx.createGain(); og.gain.value = .05 / (1 + i * .3); o.connect(og); og.connect(sw); o.start(); nodes.push(o); });
      return { nodes, t: 0, level: .5 };
    } },
    brown: { n: '褐噪音', start(g) {
      const src = ctx.createBufferSource(); src.buffer = noiseBuf(5, 'brown'); src.loop = true;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 700;
      src.connect(lp); lp.connect(g); src.start();
      return { nodes: [src], t: 0, level: .35 };
    } },
  };
  /* 桌面风景的混音台：风景自带的声音 + 叠加的雨声、篝火、褐噪音，和禅定的环境声互不干扰 */
  let mix = null, mixVol = .6, mixPaused = false;
  function mixStop(fast) {
    if (!mix) return; const m = mix; mix = null;
    m.out.gain.setTargetAtTime(0, ctx.currentTime, fast ? .2 : .6);
    setTimeout(() => { m.layers.forEach(l => { l.nodes.forEach(n => { try { n.stop(); } catch {} }); clearInterval(l.t); }); m.out.disconnect(); }, fast ? 900 : 2500);
  }
  function sceneMix(list) {
    init(); if (!ctx) return;
    const key = (list || []).map(x => x.join(':')).join(',');
    if (mix && mix.key === key) return;
    mixStop(true);
    if (!list || !list.length) return;
    const out = ctx.createGain(); out.gain.value = 0; out.connect(ctx.destination);
    const layers = list.filter(([k]) => AMBIENTS[k]).map(([k, m]) => { const g = ctx.createGain(); g.connect(out); const r = AMBIENTS[k].start(g); g.gain.value = r.level * (m || 1); return { nodes: r.nodes, t: r.t }; });
    mix = { out, layers, key };
    if (!mixPaused) out.gain.setTargetAtTime(mixVol, ctx.currentTime, 1.2);
  }
  function sceneVolume(v) { mixVol = v; if (mix && !mixPaused) mix.out.gain.setTargetAtTime(v, ctx.currentTime, .1); }
  function scenePause(p) { mixPaused = p; if (mix) mix.out.gain.setTargetAtTime(p ? 0 : mixVol, ctx.currentTime, .5); }

  function ambient(kind) {
    init(); if (!ctx) return;
    if (kind === true) kind = 'rain';
    stopAmb();
    if (!kind || !AMBIENTS[kind]) return;
    const g = ctx.createGain(); g.gain.value = 0; g.connect(ctx.destination);
    const r = AMBIENTS[kind].start(g);
    g.gain.setTargetAtTime(r.level, ctx.currentTime, 1.5);
    amb = { g, nodes: r.nodes, t: r.t, kind };
  }
  function play(what) {
    if (kind === 'off' || vol <= 0) return;
    init(); if (!ctx) return;
    const P = PROFILES[kind] || PROFILES.typewriter;
    (P[what] || P.key)(ctx.currentTime + .003);
  }
  // 滚动信纸时的棘轮声：一下很短的金属「咔」，往下滚略低、往上滚略高
  function ratchet(dir) {
    if (kind === 'off' || vol <= 0) return;
    init(); if (!ctx || ctx.state !== 'running') return;
    const t = ctx.currentTime + .002, up = dir < 0;
    burst(t, { f: rnd(3600, 4200) * (up ? 1.08 : 1), q: 5, dur: .012, gain: .22 });
    burst(t + .001, { f: 1400, q: 2, dur: .02, gain: .1 });
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = up ? 2700 : 2300;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500; f.Q.value = 8;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .001); g.gain.exponentialRampToValueAtTime(.0005, t + .03);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + .04);
  }
  /* 公路车花鼓的「滑行棘轮」（V5.9.3）：鼠标快速一甩（比如 MX Master 的自由滚轮），
     咔哒声变成又密又脆的棘爪声；松手后像车轮惯性滑行，越来越疏，慢慢停下。
     用 WebAudio 的时间轴提前 0.1 秒排好每一声，节奏稳，不受 setTimeout 抖动影响。 */
  let fwRate = 0, fwNext = 0, fwTimer = 0, fwLastT = 0, fwUp = false;
  function pawl(t, k, up) {
    // 一下棘爪：极短的高频「哒」+ 一点金属余振 + 很轻的低频「咯」
    burst(t, { f: rnd(5600, 6800) * (up ? 1.05 : 1), q: 8, dur: .005, gain: .2 + .12 * k, attack: .0004 });
    burst(t + .0006, { f: rnd(2900, 3300), q: 10, dur: .02, gain: .06 + .05 * k, attack: .0006 });
    ping(t, rnd(7400, 8200), .012 + .02 * k, .018);
    burst(t, { f: 900, q: 1.5, dur: .008, gain: .05, attack: .0005 });
  }
  function fwLoop() {
    if (!ctx) { fwTimer = 0; return; }
    const now = ctx.currentTime, dt = now - fwLastT; fwLastT = now;
    fwRate *= Math.pow(.5, dt / .38);              // 滑行：半衰期约 0.38 秒
    if (fwRate < 7) { fwRate = 0; fwTimer = 0; return; }
    if (fwNext < now) fwNext = now + .004;
    while (fwNext < now + .1) {
      const r = fwRate * Math.pow(.5, (fwNext - now) / .38);
      if (r < 7) break;
      pawl(fwNext, Math.min(1, r / 40), fwUp);
      fwNext += (1 / r) * rnd(.9, 1.1);
    }
    fwTimer = setTimeout(fwLoop, 30);
  }
  /** speed：滚动速度（像素/秒）；dir：方向 */
  function freewheel(speed, dir) {
    if (kind === 'off' || vol <= 0) return;
    init(); if (!ctx || ctx.state !== 'running') return;
    const target = Math.min(48, Math.max(14, speed / 70));
    fwUp = dir < 0;
    if (target > fwRate) fwRate = target;
    if (!fwTimer) { fwLastT = ctx.currentTime; fwNext = ctx.currentTime + .004; fwLoop(); }
  }
  const coasting = () => fwRate >= 7;
  function setKind(k) { kind = k; }
  function setVolume(v) { vol = v; if (master) master.gain.value = v; }
  window.LetterSound = { PROFILES, AMBIENTS, play, ratchet, freewheel, get coasting() { return coasting(); }, setKind, setVolume, init, ambient, sceneMix, sceneVolume, scenePause, get kind() { return kind; } };
})();
