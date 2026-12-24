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
    const conf = slide.hasAttribute('data-noconf') ? '' : '<span>Confidential</span>';
    const right = i === 0 ? '' : `<span class="pg">${conf}<b>${pad(i + 1)}</b></span>`;
    foot.innerHTML = `<span class="brand"><svg viewBox="0 0 121 121" aria-hidden="true"><use href="#p-8"/></svg><span>Planetary<br>Intelligence</span></span>${right}`;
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

    // A slide marked data-build continues the slide before it: stepping between the two swaps them with no
    // fade and no text animation; stepping forward plays only the slide's .build elements.
    slides.forEach((s) => s.classList.remove('no-fade'));
    const pi = slides.indexOf(prev);
    const cont = prev && ((n === pi + 1 && next.hasAttribute('data-build')) || (n === pi - 1 && prev.hasAttribute('data-build')));
    if (cont) {
      instant = true;
      prev.classList.add('no-fade'); next.classList.add('no-fade');
      if (n === pi + 1) {
        next.classList.add('is-build');
        clearTimeout(next._build); next._build = setTimeout(() => next.classList.remove('is-build'), 2600);
      }
    }
    // data-zoom="<selector>": the next slide's .zoom-target grows out of that element of the previous slide
    const zoomSrc = cont && n === pi + 1 && next.dataset.zoom ? prev.querySelector(next.dataset.zoom) : null;
    if (prev) {
      prev.classList.remove('is-active');
      setTimeout(() => { if (!prev.classList.contains('is-active')) prev.classList.remove('is-in'); }, 600);
    }
    next.classList.remove('is-in');
    next.classList.add('is-active');
    const zoomDst = zoomSrc && next.querySelector('.zoom-target');
    if (zoomDst && !reduce) {
      const a = zoomSrc.getBoundingClientRect(), b = zoomDst.getBoundingClientRect(), k = b.width / zoomDst.offsetWidth || 1;
      zoomDst.style.transformOrigin = '0 0';
      zoomDst.animate([
        { transform: `translate(${(a.left - b.left) / k}px, ${(a.top - b.top) / k}px) scale(${a.width / b.width}, ${a.height / b.height})` },
        { transform: 'none' },
      ], { duration: 750, easing: 'cubic-bezier(.5, 0, .1, 1)' });
      // The previous slide stays in place underneath and fades out while the panel grows over it, so the panel
      // reads as expanding rather than as a new slide. Everything on the next slide outside the panel (label,
      // footer) fades in on the same clock instead of appearing on top of the old one.
      const T = { duration: 750, easing: 'ease-in-out', fill: 'backwards' };
      next.classList.add('zooming'); prev.classList.add('zoom-under');
      // Fade the old slide's content, not the slide itself, so its paper stays and the stage never shows through
      [...prev.children].forEach((c) => c.animate([{ opacity: 1 }, { opacity: 0 }], { ...T, fill: 'forwards' }));
      setTimeout(() => {
        prev.classList.remove('zoom-under');
        [...prev.children].forEach((c) => c.getAnimations().forEach((a) => a.cancel()));
      }, 760);
      for (let el = zoomDst; el && el !== next; el = el.parentElement) {
        [...el.parentElement.children].forEach((sib) => {
          if (sib !== el && !sib.contains(zoomDst)) sib.animate([{ opacity: 0 }, { opacity: 1 }], T);
        });
      }
      setTimeout(() => next.classList.remove('zooming'), 750);
    }
    if (instant || reduce) next.classList.add('is-in');
    else requestAnimationFrame(() => requestAnimationFrame(() => next.classList.add('is-in')));
    runCounts(next);

    progress.style.setProperty('--p', ((n + 1) / total).toFixed(4));
    history.replaceState(null, '', `#${n + 1}`);
    document.title = `Earth information as a public utility · ${n + 1}/${total}`;
    // Lets slide-specific scripts (js/demo.js) react to arriving and leaving.
    if (prev) prev.dispatchEvent(new Event('slide:leave'));
    next.dispatchEvent(new Event('slide:enter'));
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
