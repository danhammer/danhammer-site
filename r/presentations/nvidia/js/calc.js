/* GPU demand calculator.

   Demand for EO-derived information is constant-elasticity:  Q(p) = A · p^(-ε)
   Government spend on it is p · Q = A · p^(1-ε). Status quo sits at price p0 = 1
   with annual spend S0 (this sets A: the position of the demand curve).
   Open sourcing cuts the delivered cost per query by `cut`:  p1 = 1 - cut.

   GPU dollars    = spend × (GPU share of delivery cost)
   GPU hours      = GPU dollars ÷ (blended $ per GPU-hour)      all vendors
   NVIDIA dollars = GPU dollars × (NVIDIA share of GPU hours)

   Over the 4-year horizon GPU-hours grow at `gv` a year and the price per
   GPU-hour changes by `gp` a year, so dollars compound at (1+gv)(1+gp) - 1.

   Defaults follow gov-imagery-gpu-spend-estimate.md: $2.2B program spend x 15%
   compute = $330M a year, about 82M GPU-hours at $4 (estimate: $150M-$1B,
   50-150M hours, central $400M and 100M hours).

   ε > 1 is Jevons: total spend rises as the price per query falls.            */
(() => {
  const root = document.getElementById('calc');
  if (!root) return;
  const $ = (id) => root.querySelector('#' + id);
  const ids = ['spend', 'eps', 'cut', 'g0', 'g1', 'n0', 'n1', 'rate', 'gv', 'gp'];
  const inputs = Object.fromEntries(ids.map((id) => [id, $('c-' + id)]));
  const defaults = Object.fromEntries(ids.map((id) => [id, inputs[id].value]));

  const fmtUnit = {
    spend: (v) => `$${v.toFixed(1)}B / yr`,
    eps: (v) => v.toFixed(2),
    cut: (v) => `${Math.round(v)}%`,
    g0: (v) => `${Math.round(v)}%`, g1: (v) => `${Math.round(v)}%`,
    n0: (v) => `${Math.round(v)}%`, n1: (v) => `${Math.round(v)}%`,
    rate: (v) => `$${v.toFixed(2)}`,
    gv: (v) => `+${Math.round(v)}% / yr`,
    gp: (v) => `${v < 0 ? '−' : ''}${Math.abs(Math.round(v))}% / yr`,
  };
  const hours = (h) => h >= 1e9 ? `${(h / 1e9).toFixed(2)}<small>B hrs</small>` : `${Math.round(h / 1e6)}<small>M hrs</small>`;
  const dollars = (d) => d >= 1e9 ? `$${(d / 1e9).toFixed(2)}B` : `$${Math.round(d / 1e6)}M`;
  const mult = (x) => x >= 10 ? `${x.toFixed(0)}×` : `${x.toFixed(1)}×`;

  const read = () => Object.fromEntries(ids.map((id) => [id, parseFloat(inputs[id].value)]));

  const model = (v) => {
    const S0 = v.spend * 1e9;
    const p1 = Math.max(0.01, 1 - v.cut / 100);
    const qx = Math.pow(p1, -v.eps);             // queries, open source ÷ status quo
    const S1 = S0 * p1 * qx;                     // = S0 · p1^(1-ε)
    const gpu0 = S0 * (v.g0 / 100), gpu1 = S1 * (v.g1 / 100);
    const nv0 = gpu0 * (v.n0 / 100), nv1 = gpu1 * (v.n1 / 100);
    const h0 = gpu0 / v.rate, h1 = gpu1 / v.rate;
    // Four years of compounding: hours grow at gv, price per hour moves by gp.
    const hg = 1 + v.gv / 100, dg = hg * (1 + v.gp / 100);
    let cum = 0;
    for (let t = 0; t < 4; t++) cum += Math.pow(dg, t);
    const inc4 = (nv1 - nv0) * cum;
    const h1y4 = h1 * Math.pow(hg, 3);
    // Elasticity at which the two scenarios generate the same NVIDIA dollars.
    const k = (v.g1 * v.n1) / Math.max(1e-9, v.g0 * v.n0);
    const be = p1 < 1 ? 1 + Math.log(k) / Math.log(p1) : NaN;
    return { S0, S1, p1, qx, nv0, nv1, h0, h1, be, inc4, h1y4 };
  };

  /* ----- Demand curve ----- */
  const svg = $('c-svg');
  const W = 800, H = 380, L = 70, R = 780, T = 24, B = 320;
  const ns = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, text) => {
    const n = document.createElementNS(ns, tag);
    Object.entries(attrs).forEach(([k, val]) => n.setAttribute(k, val));
    if (text != null) n.textContent = text;
    svg.appendChild(n);
    return n;
  };
  const drawCurve = (v, m) => {
    svg.textContent = '';
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const pMax = 1.3;
    const qMax = Math.max(1.7, m.qx * 1.15);
    const X = (q) => L + (q / qMax) * (R - L);
    const Y = (p) => B - (p / pMax) * (B - T);
    // Spend rectangles (area = price × quantity)
    el('rect', { class: 'r0', x: X(0), y: Y(1), width: X(1) - X(0), height: Y(0) - Y(1) });
    el('rect', { class: 'r1', x: X(0), y: Y(m.p1), width: X(m.qx) - X(0), height: Y(0) - Y(m.p1) });
    // Demand curve
    const pMin = Math.pow(qMax, -1 / v.eps);
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const p = pMin + (pMax - pMin) * (i / 120);
      const q = Math.pow(p, -v.eps);
      d += `${i ? 'L' : 'M'}${X(q).toFixed(1)},${Y(p).toFixed(1)}`;
    }
    el('path', { class: 'demand', d });
    // Axes
    el('line', { class: 'axis', x1: L, y1: T - 10, x2: L, y2: B });
    el('line', { class: 'axis', x1: L, y1: B, x2: R, y2: B });
    el('text', { x: L - 12, y: T - 14, 'text-anchor': 'start' }, 'Price per query');
    el('text', { x: R, y: B + 30, 'text-anchor': 'end' }, 'Queries per year');
    // Points
    el('circle', { class: 'p0', cx: X(1), cy: Y(1), r: 7 });
    el('circle', { class: 'p1', cx: X(m.qx), cy: Y(m.p1), r: 8 });
    el('text', { class: 'lab', x: X(1) + 14, y: Y(1) - 12 }, 'Status quo');
    const right = X(m.qx) > R - 190;
    el('text', { class: 'lab b', x: X(m.qx) + (right ? -14 : 14), y: Y(m.p1) + 30, 'text-anchor': right ? 'end' : 'start' }, 'Acquire + open source');
  };

  /* ----- Render ----- */
  const render = () => {
    const v = read();
    ids.forEach((id) => {
      const inp = inputs[id];
      const pct = ((inp.value - inp.min) / (inp.max - inp.min)) * 100;
      inp.style.setProperty('--fill', `${pct}%`);
      $('o-' + id).textContent = fmtUnit[id](v[id]);
    });
    const m = model(v);
    $('k-h0').innerHTML = hours(m.h0);
    $('k-h1').innerHTML = hours(m.h1);
    $('k-x').textContent = mult(m.nv1 / Math.max(1, m.nv0));
    $('k-rev').innerHTML = `${dollars(m.nv0)} → ${dollars(m.nv1)} NVIDIA GPU revenue in year 1. Open-source GPU hours reach ${hours(m.h1y4).replace(/<[^>]+>/g, '')} by year 4.`;
    $('k-inc').textContent = `${m.inc4 >= 0 ? '' : '−'}${dollars(Math.abs(m.inc4))} incremental NVIDIA revenue over 4 years`;
    const top = Math.max(m.S0, m.S1);
    const bar = (id, val, label) => { $(id).style.width = `${(val / top) * 82}%`; $(id + 'v').textContent = label; };
    bar('b-s0', m.S0, dollars(m.S0));
    bar('b-s1', m.S1, dollars(m.S1));
    const topN = Math.max(m.nv0, m.nv1);
    $('b-n0').style.width = `${(m.nv0 / topN) * 82}%`; $('b-n0v').textContent = dollars(m.nv0);
    $('b-n1').style.width = `${(m.nv1 / topN) * 82}%`; $('b-n1v').textContent = dollars(m.nv1);
    $('n-q').textContent = mult(m.qx);
    $('n-s').textContent = `${m.S1 >= m.S0 ? '+' : '−'}${Math.abs((m.S1 / m.S0 - 1) * 100).toFixed(0)}%`;
    $('n-be').textContent = !Number.isFinite(m.be) ? 'n/a'
      : m.be <= 0 ? 'any elasticity (ε ≥ 0)' : `ε above ${m.be.toFixed(2)}`;
    drawCurve(v, m);
  };

  ids.forEach((id) => inputs[id].addEventListener('input', render));
  $('c-reset').addEventListener('click', () => { ids.forEach((id) => { inputs[id].value = defaults[id]; }); render(); });
  render();
})();
