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

  // Soft spotlight that follows the pointer on work tiles.
  document.querySelectorAll('.tile, .mini').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--x', `${e.clientX - r.left}px`);
      el.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
  });
})();
