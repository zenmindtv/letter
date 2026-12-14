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
    pen: { n: '钢笔沙沙',
      key(t) { burst(t, { f: rnd(5500, 7500), q: .6, dur: rnd(.05, .09), gain: rnd(.12, .2), attack: .012, type: 'highpass' }); },
      space(t) { burst(t, { f: 6000, q: .5, dur: .04, gain: .06, attack: .01, type: 'highpass' }); },
      back(t) { burst(t, { f: 4000, q: .6, dur: .05, gain: .08, attack: .01, type: 'highpass' }); },
      enter(t) { burst(t, { f: 4800, q: .5, dur: .18, gain: .14, attack: .04, type: 'highpass' }); },
      bell() {},
    },
  };

  /* 禅定模式的环境声：轻雨（粉红噪声 + 偶尔的雨滴） */
  let amb = null;
  function ambient(on) {
    init(); if (!ctx) return;
    if (!on) { if (amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, ctx.currentTime, .6); setTimeout(() => { try { a.src.stop(); } catch {} clearInterval(a.t); }, 2500); } return; }
    if (amb) return;
    const len = ctx.sampleRate * 4, buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; b0 = .99765 * b0 + w * .099046; b1 = .963 * b1 + w * .2965; b2 = .57 * b2 + w * 1.0526; d[i] = (b0 + b1 + b2 + w * .1848) * .11; }
    }
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ctx.destination);
    src.start(); g.gain.setTargetAtTime(.22, ctx.currentTime, 1.5);
    const drop = () => { if (!amb) return; const t = ctx.currentTime; const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; const f = 900 + Math.random() * 1600; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .55, t + .08); og.gain.setValueAtTime(0, t); og.gain.linearRampToValueAtTime(.025 + Math.random() * .03, t + .004); og.gain.exponentialRampToValueAtTime(.0005, t + .12); o.connect(og); og.connect(ctx.destination); o.start(t); o.stop(t + .15); };
    amb = { src, g, t: setInterval(() => { if (Math.random() < .55) drop(); }, 260) };
  }
  function play(what) {
    if (kind === 'off' || vol <= 0) return;
    init(); if (!ctx) return;
    const P = PROFILES[kind] || PROFILES.typewriter;
    (P[what] || P.key)(ctx.currentTime + .003);
  }
  function setKind(k) { kind = k; }
  function setVolume(v) { vol = v; if (master) master.gain.value = v; }
  window.LetterSound = { PROFILES, play, setKind, setVolume, init, ambient, get kind() { return kind; } };
})();
