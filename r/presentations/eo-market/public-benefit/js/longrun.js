/* Long-run supply of Earth observation analytics: one cost model, two pathways.

   The two scenarios share every assumption except their mix of variable cost (at today's input prices): human
   labor l, GPU compute g, model providers m, and an unnamed other o = 1 − l − g − m (the sliders cap l + g + m at 100%).
   Units match the demand calculator: quantity is $B of analytics a year at today's prices; cost and price are
   an index where today's price = 1. Today's volume Q0 is the demand slide's anchor ($5.3B).

   Technology. A unit of analytics is a set of tasks. Done by analysts a task costs cL; automated, it costs cA,
   split between GPU compute and model providers in the ratio g : m. x = share of tasks automated, from the
   labor share of the non-other cost, λ = l / (l + g + m):  x = (1 − λ)·cL / ((1 − λ)·cL + λ·cA).
   Other cost is a flat per-unit cost, o / (l + g + m) times the rest at reference prices.
   Firm cost at analyst wage w and GPU price r (model-provider and other prices stay flat):
     C(q) = r·F(x) + w·cL·h·(1 + (h/kL)^2) + cA·x·q·(1 + (q/kG)^3)·(γ·r + 1 − γ) + o'·q,
     h = (1 − x)·q (analyst work), γ = g / (g + m) (GPU part of automated cost)
     F(x) = F0 + F1·x²       building the models and infrastructure: the more automated, the larger
     kL: a firm's analyst teams get hard to grow past this size, so labor-heavy firms hit rising cost early
     kG: compute stays cheap far out; it turns up only at very large output
   Input prices depend on the industry's size Q:
     analysts  w(H) = (1 + (H/Hb)^1.5) / (1 + (H0/Hb)^1.5),  Hb = 3·H0,  H = (1 − x)·cL·Q
               a limited pool of cleared analysts: wages rise gently at first, then faster, without a hard wall
     compute   r(G) = ((1 + G/Gs) / (1 + Gref/Gs))^(−d),  G = γ·x·cA·Q     cheaper with volume, gently
     H0 is the analyst work in a services-led industry (scenario 1's default mix) at today's volume.
   Long run, free entry: firms enter until each produces at its efficient scale, so the long-run supply price is
   the firm's minimum average total cost at the input prices an industry of size Q faces.
   Both scenarios are future paths, so both sit below today's price: scaled so that scenario 1 at its default
   mix, at today's volume, costs P1 of today's price. Today's price is the market as it stands, not either path.

   Demand (the slide with data-demand): positioned by the demand slide's slider (D: $B bought at today's price),
   but with an elasticity that rises as the price falls, instead of slide 3's constant one. Near today's and the
   services-led price, buyers are the existing analytic programs and demand is inelastic; at GPU-led prices,
   new uses open up and demand turns elastic. With x = ln p:
     ε(p) = εL + (εH − εL)·σ(−k·(x − ln pm)),   σ the logistic function
     ln Q(p) = ln D − ∫_0^x ε = ln D − εL·x + ((εH − εL)/k)·[softplus(−k(x − ln pm)) − softplus(k·ln pm)]
   Each path clears where its long-run supply curve crosses demand: quantity Q*, price P*, and spend P*·Q*.
   Revenue to GPU suppliers: the GPU part of variable cost in producing Q* at efficient scale. It leaves out
   the fixed cost of building models and infrastructure, part of which may also be compute.                                          */
(() => {
  const roots = Array.from(document.querySelectorAll('.lr2'));
  if (!roots.length) return;
  const M = { cL: 1, cA: 0.25, F0: 0.02, F1: 0.8, kL: 0.25, kG: 6, lb: 3, le: 1.5, gs: 0.2, gref: 1, gd: 0.12 };
  const P1 = 0.8;    // scenario 1's long-run price at today's volume, as a share of today's price
  const todayQ = () => { const sp = document.getElementById('d-spend'); return sp ? parseFloat(sp.getAttribute('value')) : 5.3; };
  // A scenario's cost mix from its sliders (default values when `initial`)
  const readMix = (root, s, initial) => {
    const v = (part) => { const i = root.querySelector(`input[data-s="${s}"][data-part="${part}"]`); return parseFloat(initial ? i.getAttribute('value') : i.value) / 100; };
    const l = v('l'), g = v('g'), m = v('m'); return { l, g, m, o: Math.max(0, 1 - l - g - m) };
  };
  const tech = (mx) => {
    const core = Math.max(0.01, mx.l + mx.g + mx.m), lam = mx.l / core;
    const x = ((1 - lam) * M.cL) / ((1 - lam) * M.cL + lam * M.cA + 1e-9);
    const gam = mx.g + mx.m > 0 ? mx.g / (mx.g + mx.m) : 0.5;
    const other = (mx.o / core) * ((1 - x) * M.cL + x * M.cA);
    return { x, gam, other };
  };
  const BASE = readMix(roots[0], 1, true);   // scenario 1's default mix: the services-led reference

  const model = (Q0) => {
    const H0 = (1 - tech(BASE).x) * M.cL * Q0, Hb = M.lb * H0;
    const w = (H) => (1 + (H / Hb) ** M.le) / (1 + (H0 / Hb) ** M.le);
    const r = (G) => ((1 + G / M.gs) / (1 + M.gref / M.gs)) ** -M.gd;
    const firm = (mx, Q) => {
      const { x, gam, other } = tech(mx);
      const W = w((1 - x) * M.cL * Q), R = r(gam * x * M.cA * Q), F = R * (M.F0 + M.F1 * x * x);
      const auto = M.cA * x * (gam * R + 1 - gam);   // automated cost per unit, before the far-out upturn
      const VC = (q) => { const h = (1 - x) * q; return W * M.cL * h * (1 + (h / M.kL) ** 2) + auto * q * (1 + (q / M.kG) ** 3) + other * q; };
      const MC = (q) => { const h = (1 - x) * q; return W * M.cL * (1 - x) * (1 + 3 * (h / M.kL) ** 2) + auto * (1 + 4 * (q / M.kG) ** 3) + other; };
      let min = Infinity, mes = 0;
      for (let q = 0.004; q < 40; q *= 1.01) { const a = (F + VC(q)) / q; if (a < min) { min = a; mes = q; } }
      // GPU (compute) cost per unit of output at the efficient scale: the variable revenue to GPU suppliers
      // Cost per unit at efficient scale, by input (sums to min ATC): what each input's suppliers are paid
      const up = 1 + (mes / M.kG) ** 3, hm = (1 - x) * mes;
      const parts = {
        l: W * M.cL * (1 - x) * (1 + (hm / M.kL) ** 2),
        g: gam * R * M.cA * x * up,
        m: (1 - gam) * M.cA * x * up,
        f: F / mes + other,
      };
      return { x, F, VC, MC, mes, min, parts };
    };
    const s = P1 / firm(BASE, Q0).min;
    return { firm, s, supply: (g) => (Q) => s * firm(g, Q).min };
  };

  /* ----- Charts ----- */
  const ns = 'http://www.w3.org/2000/svg';
  const W = 560, H = 430, Lx = 52, Rx = 545, T = 36, B = 386;
  const chart = (svg) => {
    svg.textContent = ''; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    return (tag, attrs, text) => {
      const n = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => n.setAttribute(k, v));
      if (text != null) n.textContent = text;
      svg.appendChild(n); return n;
    };
  };
  const path = (fn, x0, x1, X, Y, yMax, log) => {
    let d = '', pen = false;
    for (let i = 0; i <= 260; i++) {
      const x = log ? x0 * (x1 / x0) ** (i / 260) : x0 + (x1 - x0) * i / 260, y = fn(x);
      if (!Number.isFinite(y) || y > yMax * 1.03 || y < 0) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${X(x).toFixed(1)},${Y(y).toFixed(1)}`; pen = true;
    }
    return d;
  };
  const niceStep = (max) => { const r = max / 4, p = 10 ** Math.floor(Math.log10(r)); return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= r); };
  const ticks = (max) => { const s = niceStep(max), out = []; for (let x = s; x < max * 0.999; x += s) out.push(+x.toFixed(6)); return out; };
  const fmtB = (x) => x >= 10 ? `$${Math.round(x)}B` : `$${+x.toFixed(2)}B`;
  // x ticks: positions in $B at today's prices, labelled in units of analytics (today's volume Q0 = 1)
  const frame = (el, X, Y, xMax, yMax, xl, yl, xt, Q0) => {
    xt.forEach((x) => el('text', { class: 't', x: X(x), y: B + 16, 'text-anchor': 'middle' }, `${+(x / Q0).toFixed(3)}`));
    ticks(yMax).forEach((y) => el('text', { class: 't', x: Lx - 8, y: Y(y) + 4, 'text-anchor': 'end' }, y.toFixed(1)));
    el('line', { class: 'ax', x1: Lx, y1: T - 8, x2: Lx, y2: B });
    el('line', { class: 'ax', x1: Lx, y1: B, x2: Rx, y2: B });
    el('text', { x: Lx - 10, y: T - 10 }, yl);
    el('text', { x: Rx, y: B + 32, 'text-anchor': 'end' }, xl);
  };
  const Y_MAX = 1.6;

  const DEM = { eL: 0.5, eH: 2.5, pm: 0.5, k: 3 };   // elasticity at high prices, at low prices, midpoint price, steepness
  const sp = (z) => (z > 30 ? z : Math.log1p(Math.exp(z)));
  const elas = (p) => DEM.eL + (DEM.eH - DEM.eL) / (1 + Math.exp(DEM.k * (Math.log(p) - Math.log(DEM.pm))));
  const demandQ = (D, p) => {
    const x = Math.log(p), xm = Math.log(DEM.pm);
    return D * Math.exp(-DEM.eL * x + ((DEM.eH - DEM.eL) / DEM.k) * (sp(-DEM.k * (x - xm)) - sp(-DEM.k * -xm)));
  };
  // Inverse demand: the price at which buyers take Q (bisect on ln p; demand falls with price)
  const demandP = (D, Q) => {
    let lo = Math.log(1e-3), hi = Math.log(50);
    for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (demandQ(D, Math.exp(mid)) > Q) lo = mid; else hi = mid; }
    return Math.exp((lo + hi) / 2);
  };
  // Today's market (FY2026): $5.3B of federal EO analytics spend, of which about $320M is GPU compute for
  // satellite and aerial imagery (gov-eo-analytics-spend-estimate.md, gov-imagery-gpu-spend-estimate.md).
  const TODAY_GPU = 0.32;   // $B a year
  const demandIn = () => { const e = document.getElementById('d-spend'); return { D: e ? parseFloat(e.value) : 5.3 }; };
  // Where supply S(Q) meets demand: bisect on log Q for S(Q) = P_d(Q)
  const clear = (S, D, lo, hi) => {
    const f = (Q) => S(Q) - demandP(D, Q);
    if (f(lo) > 0 || f(hi) < 0) return null;
    for (let i = 0; i < 50; i++) { const mid = Math.sqrt(lo * hi); if (f(mid) > 0) hi = mid; else lo = mid; }
    const Q = Math.sqrt(lo * hi); return { Q, P: S(Q) };
  };

  const renders = [];
  roots.forEach((root) => {
  const withDemand = 'demand' in root.dataset;
  const inputs = Array.from(root.querySelectorAll('input[type=range]'));
  const defaults = inputs.map((i) => i.value);
  const q = (sel) => root.querySelector(sel);
  const pct = (v) => `${Math.round(v * 100)}%`;

  const render = () => {
    const Q0 = todayQ(), m = model(Q0);
    const g = [1, 2].map((s) => readMix(root, s));   // each scenario's cost mix
    inputs.forEach((i) => {
      i.style.setProperty('--fill', `${((i.value - i.min) / (i.max - i.min)) * 100}%`);
      q(`output[data-k="${i.dataset.k}"]`).textContent = `${i.value}%`;
      q(`[data-bar="${i.dataset.k}"]`).style.width = `${i.value}%`;
    });
    g.forEach((mx, k) => { q(`[data-o="o${k + 1}"]`).textContent = pct(mx.o); });

    // Both slides draw each firm at the industry size where supply meets demand (slide 5 just does not show the
    // demand curve), so the firm numbers do not change between them. The firm's lowest average total cost is then
    // exactly the industry price; without a crossing, fall back to today's volume.
    const Sall = g.map((gk) => m.supply(gk));
    const eqs = Sall.map((Sk) => clear(Sk, demandIn().D, Q0 / 16, Q0 * 100));

    /* Firms, at the input prices of that industry size; all three panels share one price scale */
    g.forEach((gk, k) => {
      const Qk = eqs[k] ? eqs[k].Q : Q0;
      const f = m.firm(gk, Qk), s = m.s, el = chart(q(`.lr-firm${k + 1}`));
      const xMax = f.mes * 2.6;
      const X = (x) => Lx + (x / xMax) * (Rx - Lx), Y = (y) => B - (y / Y_MAX) * (B - T);
      frame(el, X, Y, xMax, Y_MAX, 'Units of analytics per firm per year (today’s industry = 1)', 'Price per unit of analytics (today = 1)', ticks(xMax / Q0).map((u) => u * Q0), Q0);
      el('line', { class: 'today', x1: Lx, x2: Rx, y1: Y(1), y2: Y(1) });
      el('text', { class: 't', x: Rx, y: Y(1) - 8, 'text-anchor': 'end' }, 'Today’s price');
      el('path', { class: 'avc', d: path((x) => s * f.VC(x) / x, xMax * 0.005, xMax, X, Y, Y_MAX) });
      el('path', { class: 'mc', d: path((x) => s * f.MC(x), 0, xMax, X, Y, Y_MAX) });
      el('path', { class: 'atc', d: path((x) => s * (f.F + f.VC(x)) / x, xMax * 0.01, xMax, X, Y, Y_MAX) });
      el('line', { class: 'eqline', x1: X(f.mes), x2: X(f.mes), y1: B, y2: Y(s * f.min) });
      el('circle', { class: k ? 'eq' : 'p0', cx: X(f.mes), cy: Y(s * f.min), r: 6 });
      el('text', { class: 't', x: X(f.mes) + 8, y: B - 10 }, 'Efficient scale');
      q(`[data-o="f${k + 1}"]`).textContent = `$${Math.round(s * f.F * 1000)}M`;
      q(`[data-o="v${k + 1}"]`).textContent = (s * f.VC(f.mes) / f.mes).toFixed(2);
      q(`[data-o="p${k + 1}"]`).textContent = (s * f.min).toFixed(2);
    });

    /* Industry: the two long-run supply curves */
    {
      // Log scale: services-led supply turns up within a doubling of today's volume, GPU-led only past ~10×
      const el = chart(q('.lr-ind')), xMin = Q0 / 4, xMax = Q0 * 25, yMax = Y_MAX;
      const X = (x) => Lx + (Math.log(x / xMin) / Math.log(xMax / xMin)) * (Rx - Lx), Y = (y) => B - (y / yMax) * (B - T);
      const xt = [0.5, 1, 2, 5, 10, 20].map((u) => u * Q0).filter((x) => x > xMin * 1.1 && x < xMax * 0.95);
      frame(el, X, Y, xMax, yMax, 'Units of analytics per year (today = 1, log scale)', 'Price per unit of analytics (today = 1)', xt, Q0);
      el('line', { class: 'today', x1: Lx, x2: Rx, y1: Y(1), y2: Y(1) });
      el('text', { class: 't', x: Lx + 8, y: Y(1) - 8 }, 'Today’s price');
      el('line', { class: 'today', x1: X(Q0), x2: X(Q0), y1: B, y2: T });
      el('text', { class: 't', x: X(Q0) + 8, y: B - 10 }, 'Today’s volume');
      const S = g.map((gk) => m.supply(gk));
      el('path', { class: 'sup1', d: path(S[0], xMin, xMax, X, Y, yMax, true) });
      el('path', { class: 'sup', d: path(S[1], xMin, xMax, X, Y, yMax, true) });
      if (!withDemand) {
        return;   // slide 5 shows the supply curves alone; the points arrive with demand on slide 6
      }
      const { D } = demandIn();
      el('path', { class: 'dem2 build-draw', pathLength: 1, style: '--bd:.1s', d: path((Qd) => demandP(D, Qd), xMin, xMax, X, Y, yMax, true) });
      el('circle', { class: 'today-pt build', style: '--bd:.6s', cx: X(Q0), cy: Y(1), r: 5 });
      const fmtQ = (x) => x >= 100 ? `$${Math.round(x)}B` : `$${x.toFixed(1)}B`;
      const fmtG = (x) => x < 1 ? `$${Math.round(x * 1000)}M` : `$${x.toFixed(1)}B`;   // GPU revenue
      S.forEach((Sk, k) => {
        const e = eqs[k], n = k + 1;
        if (!e) { ['q', 'pp', 'sp'].forEach((o) => { q(`[data-o="${o}${n}"]`).textContent = '—'; }); return; }
        if (e.Q >= xMin && e.Q <= xMax && e.P <= yMax) {
          const bd = `--bd:${k ? 1.1 : 0.9}s`;
          el('line', { class: `${k ? 'eqline' : 'eqline1'} build`, style: bd, x1: X(e.Q), x2: X(e.Q), y1: B, y2: Y(e.P) });
          el('line', { class: `${k ? 'eqline' : 'eqline1'} build`, style: bd, x1: Lx, x2: X(e.Q), y1: Y(e.P), y2: Y(e.P) });
          el('circle', { class: `${k ? 'eq' : 'p0'} build`, style: bd, cx: X(e.Q), cy: Y(e.P), r: 7 });
        }
        q(`[data-o="q${n}"]`).textContent = (e.Q / Q0).toFixed(1);
        q(`[data-o="qx${n}"]`).textContent = `${fmtQ(e.Q)} at today’s prices`;
        q(`[data-o="pp${n}"]`).textContent = e.P.toFixed(2);
        q(`[data-o="e${n}"]`).textContent = `elasticity ${elas(e.P).toFixed(1)}`;
        q(`[data-o="sp${n}"]`).textContent = fmtQ(e.P * e.Q);
      });
      q('[data-o="q0"]').textContent = (D / Q0).toFixed(1);
      q('[data-o="qx0"]').textContent = `${fmtQ(D)} at today’s prices`;
      q('[data-o="sp0"]').textContent = fmtQ(D);
      q('[data-o="e0"]').textContent = `elasticity ${elas(1).toFixed(1)}`;
    }
  };
  // The slides share their sliders: moving one moves its twin on the other slide
  inputs.forEach((i, k) => i.addEventListener('input', () => {
    const rest = inputs.filter((t) => t !== i && t.dataset.s === i.dataset.s).reduce((a, t) => a + parseFloat(t.value), 0);
    if (parseFloat(i.value) > 100 - rest) i.value = 100 - rest;   // labor + GPU + model providers stay at or under 100%
    roots.forEach((r) => { const t = r.querySelectorAll('input[type=range]')[k]; if (t && t !== i) t.value = i.value; });
    renders.forEach((f) => f());
  }));
  // Circular arrow on each scenario card: reset that scenario's sliders (on both slides)
  root.querySelectorAll('.lr-reset').forEach((b) => b.addEventListener('click', () => {
    roots.forEach((r) => r.querySelectorAll('input[type=range]').forEach((t, k) => { if (t.dataset.s === b.dataset.s) t.value = defaults[k]; }));
    renders.forEach((f) => f());
  }));
  renders.push(render);
  render();
  });
  /* ----- Where the spend goes (the slide after): spend by input at each scenario's market-clearing point ----- */
  const spr = document.querySelector('.sp');
  if (spr) {
    const o = (k) => spr.querySelector(`[data-sp="${k}"]`);
    const money = (x) => (x < 1 ? `$${Math.round(x * 1000)}M` : `$${x.toFixed(1)}B`);
    // Set a number so the deck's count-up (data-count) replays it on entry
    const count = (el, x) => {
      const b = x >= 1, v = b ? x : x * 1000;
      Object.assign(el.dataset, { count: v.toFixed(b ? 1 : 0), decimals: b ? '1' : '0', prefix: '$', suffix: b ? 'B' : 'M' });
      el.textContent = money(x);
    };
    renders.push(() => {
      const Q0 = todayQ(), mdl = model(Q0), D = demandIn().D, K = ['l', 'g', 'm', 'f'];
      const sc = [1, 2].map((s) => {
        const mx = readMix(roots[0], s), S = mdl.supply(mx), e = clear(S, D, Q0 / 16, Q0 * 100);
        if (!e) return null;
        const p = mdl.firm(mx, e.Q).parts;
        return { q: e.Q / Q0, spend: e.P * e.Q, v: Object.fromEntries(K.map((k) => [k, mdl.s * p[k] * e.Q])) };
      });
      // Every number is rewritten on each render; a scenario whose supply never meets demand shows dashes
      const dash = (keys) => keys.forEach((k) => { const el = o(k); if (el) { el.textContent = '—'; delete el.dataset.count; } });
      const xs = (x) => `${x.toFixed(1)}×`;
      const ok = sc.filter(Boolean);
      const top = ok.length ? Math.max(...ok.flatMap((r) => [r.q, r.spend / D])) : 1;   // one scale for output and spend multiples
      // Rows lead with the scenario: services-led (1), GPU-led (2); multiples are against today's output and spend
      sc.forEach((r, k0) => {
        const i = k0 + 1;
        if (!r) {
          dash([`q${i}`, `s${i}`, ...K.flatMap((k) => [`${k}${i}`, `${k}${i}p`])]);
          ['q', 's'].forEach((b) => { spr.querySelector(`[data-bar="${b}${i}"]`).style.width = '0px'; });
          return;
        }
        o(`q${i}`).textContent = `${xs(r.q)}`;
        o(`s${i}`).textContent = `${xs(r.spend / D)} · ${money(r.spend)}`;
        spr.querySelector(`[data-bar="q${i}"]`).style.width = `${(r.q / top) * 460}px`;
        spr.querySelector(`[data-bar="s${i}"]`).style.width = `${(r.spend / D / top) * 460}px`;
        K.forEach((k) => {
          const el = o(`${k}${i}`), pc = o(`${k}${i}p`);
          if (r.v[k] == null) { el.textContent = '—'; delete el.dataset.count; pc.textContent = i ? '' : 'not split out'; return; }
          count(el, r.v[k]);
          pc.textContent = `${Math.round((r.v[k] / r.spend) * 100)}% of spend`;
        });
      });
      if (!sc[1]) dash(['hq', 'hs']);
      else { o('hq').textContent = xs(sc[1].q); o('hs').textContent = xs(sc[1].spend / D); }
      if (!sc[0] || !sc[1]) { dash(['dq', 'ds', ...K.flatMap((k) => [`${k}d`, `${k}x`])]); return; }
      o('dq').textContent = xs(sc[1].q / sc[0].q);
      o('ds').textContent = xs(sc[1].spend / sc[0].spend);
      K.forEach((k) => {
        const d = sc[1].v[k] - sc[0].v[k], r = sc[0].v[k] > 1e-6 ? sc[1].v[k] / sc[0].v[k] : null;
        const db = o(`${k}d`); db.textContent = `${d >= 0 ? '+' : '−'}${money(Math.abs(d))}`; db.classList.toggle('neg', d < 0);
        o(`${k}x`).textContent = r == null ? (sc[1].v[k] > 1e-6 ? 'none under services-led' : 'none in either')
          : r >= 1.05 ? `${r.toFixed(1)}×` : r <= 0.95 ? `${Math.round((1 - r) * 100)}% less` : 'about the same';
      });
    });
    renders[renders.length - 1]();
  }

  // The demand curve comes from the demand slide's sliders
  ['d-spend'].forEach((id) => { const e = document.getElementById(id); if (e) e.addEventListener('input', () => renders.forEach((r) => r())); });
})();
