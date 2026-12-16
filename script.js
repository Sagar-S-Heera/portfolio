(() => {
  'use strict';
  const root = document.documentElement;

  // Live local time in Bengaluru.
  const clock = document.getElementById('clock');
  if (clock) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
    const tick = () => { clock.textContent = fmt.format(new Date()); };
    tick();
    setInterval(tick, 15000);
  }

  // Theme toggle: system by default, remembered once chosen.
  const btn = document.getElementById('theme');
  const sysLight = matchMedia('(prefers-color-scheme: light)');
  const current = () => root.dataset.theme || (sysLight.matches ? 'light' : 'dark');
  const label = () => btn && btn.setAttribute('aria-label', `Switch to ${current() === 'dark' ? 'light' : 'dark'} theme`);
  if (btn) {
    label();
    btn.addEventListener('click', () => {
      const next = current() === 'dark' ? 'light' : 'dark';
      root.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch (e) {}
      label();
    });
    sysLight.addEventListener('change', label);
  }

  // Accent paths in diagrams draw once when they scroll into view.
  const figs = document.querySelectorAll('.fig');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in-view'); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    figs.forEach((f) => io.observe(f));
  } else {
    figs.forEach((f) => f.classList.add('in-view'));
  }

  // Click sounds: a short synthesised tick, made with Web Audio (no audio files).
  // The audio context is created on the first click, so nothing plays before the visitor interacts.
  const soundBtn = document.getElementById('sound');
  let soundOn = true;
  try { soundOn = localStorage.getItem('sound') !== 'off'; } catch (e) {}
  let ctx = null, out = null, grain = null;

  const audio = () => {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    out.gain.value = 0.25;
    out.connect(ctx.destination);
    // 25 ms of noise with a steep fade: the "contact" part of the click.
    const n = Math.floor(ctx.sampleRate * 0.025);
    grain = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = grain.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5);
    return ctx;
  };

  // kind: 'tap' for links and buttons, 'toggle' for switches, 'off' when sound is turned off.
  const play = (kind) => {
    const c = audio();
    if (!c) return;
    if (c.state === 'suspended') c.resume();
    const t = c.currentTime + 0.005;

    const src = c.createBufferSource();
    src.buffer = grain;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = kind === 'tap' ? 4200 : 2600;
    bp.Q.value = 1.2;
    const ng = c.createGain();
    ng.gain.value = 0.8;
    src.connect(bp).connect(ng).connect(out);
    src.start(t);

    // A tiny pitched body under the tick; toggles sit lower than taps.
    const f = { tap: 1250, toggle: 660, off: 420 }[kind] || 1250;
    const o = c.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(f * 1.3, t);
    o.frequency.exponentialRampToValueAtTime(f, t + 0.025);
    const og = c.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.32, t + 0.003);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    o.connect(og).connect(out);
    o.start(t);
    o.stop(t + 0.06);
  };

  const showSound = () => soundBtn && soundBtn.setAttribute('aria-pressed', String(soundOn));
  showSound();

  document.addEventListener('click', (e) => {
    const el = e.target.closest('a, button');
    if (!el) return;
    if (el === soundBtn) {
      soundOn = !soundOn;
      try { localStorage.setItem('sound', soundOn ? 'on' : 'off'); } catch (err) {}
      showSound();
      play(soundOn ? 'toggle' : 'off');
      return;
    }
    if (soundOn) play(el.id === 'theme' ? 'toggle' : 'tap');
  });

  // Fig. 1: simulated failover. Clicking a region (or a button) runs the DR pipeline,
  // then moves traffic. Real drills take about 20 minutes; this takes under two seconds.
  const fig = document.querySelector('.hero-fig');
  if (fig) {
    const btns = fig.querySelectorAll('.seg button');
    const status = fig.querySelector('.dr-status');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let active = 'primary';
    let busy = false;

    const render = () => {
      fig.querySelectorAll('.pill-t-p').forEach((t) => { t.textContent = active === 'primary' ? 'active' : 'passive'; });
      fig.querySelectorAll('.pill-t-s').forEach((t) => { t.textContent = active === 'secondary' ? 'active' : 'passive'; });
      fig.querySelectorAll('.s-note').forEach((t) => { t.textContent = active === 'secondary' ? t.dataset.on : t.dataset.off; });
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.region === active)));
    };

    const go = (target) => {
      if (busy || target === active) return;
      busy = true;
      const out = target === 'secondary';
      fig.dataset.dir = out ? 'fwd' : 'back';
      fig.dataset.phase = 'switching';
      status.textContent = out
        ? 'Failing over: the DR pipeline moves data and workloads to the secondary region, then switches DNS…'
        : 'Failing back: the pipeline moves everything to the primary region, then switches DNS back…';
      setTimeout(() => {
        active = target;
        fig.dataset.active = target;
        delete fig.dataset.phase;
        render();
        status.textContent = out
          ? 'Failed over. Traffic now flows to the secondary region (about 20 minutes in the real drills). Click the primary region to fail back.'
          : 'Failed back. Traffic flows to the primary region again.';
        busy = false;
      }, reduce.matches ? 0 : 1600);
    };

    btns.forEach((b) => b.addEventListener('click', () => go(b.dataset.region)));
    fig.querySelectorAll('.hit').forEach((h) => h.addEventListener('click', () => {
      if (busy || h.dataset.region === active) return;
      if (soundOn) play('toggle');
      go(h.dataset.region);
    }));
  }

  // Soft spotlight that follows the pointer on work tiles.
  document.querySelectorAll('.tile, .mini').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });
})();
