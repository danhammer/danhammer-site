/* Demand for Earth observation analytics (public sector).
   Analytics only: what is done with imagery after the pixels are acquired. Demand for the pixels
   themselves is separate and complementary, and is not modeled here.

   Constant-elasticity demand:   Q(p) = A · p^(-ε)
   Default S0 = $5.3B (gov-eo-analytics-spend-estimate.md: $3.2B purchased + $2.1B in-house analysts).
   Price is per unit of analytics (a delivered answer or information product), indexed so today's
   price is p0 = 1. Spend at today's price is S0, which sets A: the position of the demand curve.

   The price falls by `cut`, to p1 = 1 - cut. The supply side (cost curves, next slide) will set this;
   for now it is an input.
     Quantity   Q1 / Q0 = p1^(-ε)
     Spend      S1 = S0 · p1^(1-ε)         rises as the price falls when ε > 1 (Jevons)
     Value      ΔCS = S0 · (1 - p1^(1-ε)) / (1 - ε)     consumer-surplus gain to the government
                (S0 · ln(1/p1) when ε = 1)
   The demand curve shifts out by `grow` a year, so in year 4 quantity and spend are × (1+grow)^4.
   GPUs are one input to supplying analytics; they belong on the supply side.                     */
(() => {
  const root = document.getElementById('dcalc');
  if (!root) return;
  const $ = (id) => root.querySelector('#' + id);
  const ids = ['spend', 'eps', 'cut', 'grow'];
  const inputs = Object.fromEntries(ids.map((id) => [id, $('d-' + id)]));
  const defaults = Object.fromEntries(ids.map((id) => [id, inputs[id].value]));
  const fmtUnit = {
    spend: (v) => `$${v.toFixed(1)}B / yr`,
    eps: (v) => v.toFixed(2),
    cut: (v) => `${Math.round(v)}%`,
    grow: (v) => `+${Math.round(v)}% / yr`,
  };
  const dollars = (d) => d >= 1e9 ? `$${(d / 1e9).toFixed(1)}<small>B</small>` : `$${Math.round(d / 1e6)}<small>M</small>`;
  const plain = (s) => s.replace(/<[^>]+>/g, '');
  const mult = (x) => x >= 10 ? `${x.toFixed(0)}×` : `${x.toFixed(1)}×`;
  const read = () => Object.fromEntries(ids.map((id) => [id, parseFloat(inputs[id].value)]));

  const model = (v) => {
    const S0 = v.spend * 1e9;
    const p1 = Math.max(0.01, 1 - v.cut / 100);
    const qx = Math.pow(p1, -v.eps);
    const S1 = S0 * p1 * qx;
    const dcs = Math.abs(1 - v.eps) < 1e-6 ? S0 * Math.log(1 / p1) : S0 * (1 - Math.pow(p1, 1 - v.eps)) / (1 - v.eps);
    const g4 = Math.pow(1 + v.grow / 100, 4);
    return { S0, S1, p1, qx, dcs, g4, S4: S1 * g4, q4: qx * g4 };
  };

  /* ----- Demand curve: today, and shifted out by year 4 ----- */
  const svg = $('d-svg');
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
    const qMax = Math.max(1.7, m.q4 * 1.12);
    const X = (q) => L + (q / qMax) * (R - L);
    const Y = (p) => B - (p / pMax) * (B - T);
    el('rect', { class: 'r0', x: X(0), y: Y(1), width: X(1) - X(0), height: Y(0) - Y(1) });
    el('rect', { class: 'r1', x: X(0), y: Y(m.p1), width: X(m.qx) - X(0), height: Y(0) - Y(m.p1) });
    const path = (shift, cls) => {
      const pMin = Math.pow(qMax / shift, -1 / v.eps);
      let d = '';
      for (let i = 0; i <= 120; i++) {
        const p = pMin + (pMax - pMin) * (i / 120);
        d += `${i ? 'L' : 'M'}${X(shift * Math.pow(p, -v.eps)).toFixed(1)},${Y(p).toFixed(1)}`;
      }
      el('path', { class: cls, d });
    };
    if (m.g4 > 1.001) path(m.g4, 'demand shift');
    path(1, 'demand');
    el('line', { class: 'axis', x1: L, y1: T - 10, x2: L, y2: B });
    el('line', { class: 'axis', x1: L, y1: B, x2: R, y2: B });
    el('text', { x: L - 12, y: T - 14, 'text-anchor': 'start' }, 'Price per unit of analytics');
    el('text', { x: R, y: B + 30, 'text-anchor': 'end' }, 'Units of analytics per year (today = 1)');
    el('circle', { class: 'p0', cx: X(1), cy: Y(1), r: 7 });
    el('circle', { class: 'p1', cx: X(m.qx), cy: Y(m.p1), r: 8 });
    el('text', { class: 'lab', x: X(1) + 14, y: Y(1) - 12 }, 'Today');
    if (m.g4 > 1.001) {
      el('circle', { class: 'p4', cx: X(m.q4), cy: Y(m.p1), r: 7 });
      const right4 = X(m.q4) > R - 120;
      el('text', { class: 'lab', x: X(m.q4) + (right4 ? -12 : 12), y: Y(m.p1) - 16, 'text-anchor': right4 ? 'end' : 'start' }, 'Year 4');
    }
    el('text', { class: 'lab b', x: X(m.qx) + 14, y: Y(m.p1) + 30 }, 'Lower price');
  };

  const render = () => {
    const v = read();
    ids.forEach((id) => {
      const inp = inputs[id];
      inp.style.setProperty('--fill', `${((inp.value - inp.min) / (inp.max - inp.min)) * 100}%`);
      $('do-' + id).textContent = fmtUnit[id](v[id]);
    });
    const m = model(v);
    $('dk-q').textContent = mult(m.qx);
    $('dk-s').innerHTML = dollars(m.S1);
    $('dk-v').innerHTML = dollars(m.dcs);
    const top = Math.max(m.S0, m.S1, m.S4);
    const bar = (id, val) => { $(id).style.width = `${(val / top) * 82}%`; $(id + 'v').textContent = plain(dollars(val)); };
    bar('db-0', m.S0); bar('db-1', m.S1); bar('db-4', m.S4);
    $('dn-q').textContent = mult(m.qx);
    $('dn-s').textContent = `${m.S1 >= m.S0 ? '+' : '−'}${Math.abs((m.S1 / m.S0 - 1) * 100).toFixed(0)}%`;
    $('dn-j').innerHTML = v.eps > 1.0001 ? `<b>Spend rises as the price falls</b>, because demand is elastic (ε above 1). This is the Jevons effect.`
      : v.eps < 0.9999 ? `<b>Spend falls as the price falls</b>, because demand is inelastic (ε below 1).`
      : `<b>Spend is unchanged</b> at ε = 1: quantity rises exactly as fast as the price falls.`;
    drawCurve(v, m);
  };
  ids.forEach((id) => inputs[id].addEventListener('input', render));
  $('d-reset').addEventListener('click', () => { ids.forEach((id) => { inputs[id].value = defaults[id]; }); render(); });
  render();
})();
