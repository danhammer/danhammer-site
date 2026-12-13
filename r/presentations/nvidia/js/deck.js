/* Deck engine: one slide per step. No dependencies.
   No on-screen controls.
   → / Space / PageDown / Enter: next      ← / PageUp / Backspace: previous
   Home / End: first / last                 Esc or O: overview grid
   F: fullscreen                            #n in the URL: open slide n          */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));

  const deck = $('#deck');
  const slides = $$('.slide', deck);
  const total = slides.length;
  const progress = $('#progress');
  let current = -1;

  /* ---------- Fit the 1920x1080 stage to the window ---------- */
  const fit = () => {
    const s = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    document.documentElement.style.setProperty('--s', s.toFixed(5));
  };
  window.addEventListener('resize', fit);
  fit();

  /* ---------- Footers and page numbers ---------- */
  const pad = (n) => String(n).padStart(2, '0');
  slides.forEach((slide, i) => {
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', `${i + 1} of ${total}: ${slide.dataset.title || ''}`);
    if (slide.hasAttribute('data-nofoot')) return;
    const foot = document.createElement('div');
    foot.className = 'foot';
    const conf = slide.hasAttribute('data-noconf') ? '' : '<span>Prepared for NVIDIA · Confidential</span>';
    const right = i === 0 ? '' : `<span class="pg">${conf}<b>${pad(i + 1)}</b></span>`;
    foot.innerHTML = `<span class="brand"><i></i>LEGEND</span>${right}`;
    $('.frame', slide).appendChild(foot);
  });

  /* ---------- Split headings into words ---------- */
  $$('.words').forEach((el) => {
    let i = 0;
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span');
            w.className = 'w';
            const inner = document.createElement('span');
            inner.style.setProperty('--i', i++);
            inner.textContent = part;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1 && !child.classList.contains('tk')) {
          walk(child);
        }
      });
    };
    walk(el);
  });

  /* ---------- Count-ups (replay on every visit) ---------- */
  const fmt = (n, dec) => n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
  const runCounts = (slide) => {
    $$('[data-count]', slide).forEach((el) => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      const pre = el.dataset.prefix || '';
      const suf = el.dataset.suffix || '';
      const done = () => { el.textContent = pre + fmt(target, dec) + suf; };
      if (reduce) { done(); return; }
      const holder = el.closest('[data-a]');
      const delay = holder ? (parseFloat(getComputedStyle(holder).getPropertyValue('--d')) || 0) * 1000 : 0;
      el.textContent = pre + fmt(0, dec) + suf;
      const token = (el._token = Symbol('count'));
      setTimeout(() => {
        const t0 = performance.now();
        const tick = (t) => {
          if (el._token !== token) return;
          const p = Math.min(1, (t - t0) / 1500);
          const e = 1 - Math.pow(1 - p, 4);
          el.textContent = pre + fmt(target * e, dec) + suf;
          if (p < 1) requestAnimationFrame(tick); else done();
        };
        requestAnimationFrame(tick);
      }, delay);
    });
  };

  /* ---------- Navigation ---------- */
  const go = (n, { instant = false } = {}) => {
    n = Math.max(0, Math.min(total - 1, n));
    if (n === current) return;
    const prev = slides[current];
    const next = slides[n];
    current = n;

    if (prev) {
      prev.classList.remove('is-active');
      setTimeout(() => { if (!prev.classList.contains('is-active')) prev.classList.remove('is-in'); }, 600);
    }
    next.classList.remove('is-in');
    next.classList.add('is-active');
    if (instant || reduce) next.classList.add('is-in');
    else requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-in')));
    runCounts(next);

    progress.style.setProperty('--p', ((n + 1) / total).toFixed(4));
    history.replaceState(null, '', `#${n + 1}`);
    document.title = `Legend × NVIDIA · ${n + 1}/${total}`;
  };
  const step = (d) => go(current + d);

  const fromHash = () => {
    const n = parseInt(location.hash.replace('#', ''), 10);
    return Number.isFinite(n) ? n - 1 : 0;
  };
  window.addEventListener('hashchange', () => go(fromHash()));

  // In-slide links like the agenda (#7) jump to that slide.
  deck.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || document.body.classList.contains('is-overview')) return;
    e.preventDefault();
    go(parseInt(a.getAttribute('href').slice(1), 10) - 1);
  });

  /* ---------- Overview ---------- */
  const toggleOverview = (force) => {
    const on = typeof force === 'boolean' ? force : !document.body.classList.contains('is-overview');
    document.body.classList.toggle('is-overview', on);
    if (on) slides[current].scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
  };
  slides.forEach((slide, i) => slide.addEventListener('click', () => {
    if (!document.body.classList.contains('is-overview')) return;
    toggleOverview(false);
    current = -1;
    go(i);
  }));

  /* ---------- Keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    // Let sliders and form fields keep their own arrow keys (the calculator).
    if (e.target.closest('input, select, textarea') && e.key !== 'Escape') return;
    const overview = document.body.classList.contains('is-overview');
    switch (e.key) {
      case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
        if (overview && e.key !== 'Enter') { step(1); slides[current].scrollIntoView({ block: 'nearest' }); e.preventDefault(); break; }
        if (overview && e.key === 'Enter') { toggleOverview(false); const c = current; current = -1; go(c); e.preventDefault(); break; }
        if (e.target.closest('button, a') && (e.key === ' ' || e.key === 'Enter')) break;
        e.preventDefault(); step(1); break;
      case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
        e.preventDefault(); step(-1); if (overview) slides[current].scrollIntoView({ block: 'nearest' }); break;
      case 'Home': e.preventDefault(); go(0); break;
      case 'End': e.preventDefault(); go(total - 1); break;
      case 'Escape': case 'o': case 'O': toggleOverview(); break;
      case 'f': case 'F':
        if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
        else document.exitFullscreen?.();
        break;
      default:
    }
  });

  /* ---------- Touch swipe ---------- */
  let tx = null, ty = null;
  window.addEventListener('touchstart', (e) => { if (e.target.closest('input')) { tx = ty = null; return; } tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  window.addEventListener('touchend', (e) => {
    if (tx === null || document.body.classList.contains('is-overview')) return;
    const dx = e.changedTouches[0].clientX - tx;
    const dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
    tx = ty = null;
  });

  /* ---------- Start once fonts are ready (avoids a reflow mid-animation) ---------- */
  const start = () => go(fromHash(), { instant: false });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
