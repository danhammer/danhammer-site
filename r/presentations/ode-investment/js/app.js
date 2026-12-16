(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const O = window.ODE, M = window.Model;
  const m = (v, d = 2) => (v < 0 ? '−' : '') + '$' + Math.abs(v).toFixed(d) + 'm';
  const pct = (v, d = 0) => { const s = Math.abs(v).toFixed(d); return (v < 0 && +s ? '−' : '') + s + '%'; };

  /* ---------- Business slide: text and chart from data.js ---------- */
  const V = {
    growth26: pct((O.billings26 / O.billings25 - 1) * 100), ebitda26: m(O.ebitda26, 1),
    mBill: pct(O.ebitda26 / O.billings26 * 100), mRev: pct(O.ebitda26 / O.revenue26 * 100),
    mHist: `${pct(O.marginLow * 100)} to ${pct(O.marginHigh * 100)}`,
    ebitdaAlt: `${m(O.revenue26 * O.marginLow, 1)} to ${m(O.revenue26 * O.marginHigh, 1)}`,
    awsShare: pct(O.awsShare * 100), aws: m(O.billings26 * O.awsShare, 1), cash: m(O.cash), deferred: m(O.deferred),
    people: O.people, perHead: '$' + Math.round(O.revenue26 / O.people * 1000) + 'k',
  };
  $$('[data-v]').forEach((e) => { e.textContent = V[e.dataset.v]; });
  $('#awsbar').style.width = O.awsShare * 100 + '%';

  (() => {
    const W = 840, H = 610, base = 555, k = 440 / (O.sold27 + O.near27), w = 190;
    const bar = (x, from, v, fill, n, extra = '') => `<rect class="col" style="--n:${n}" x="${x}" y="${base - (from + v) * k}" width="${w}" height="${v * k - 3}" rx="10" fill="${fill}" ${extra}/>`;
    const t = (x, y, s, size = 22, wt = 400, a = 'start') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${wt}" text-anchor="${a}">${s}</text>`;
    const firm = O.sold27 - O.unconfirmed27, x3 = 460, mid = (f, v) => base - (f + v / 2) * k + 2;
    $('#c-billings').innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Billings: ${m(O.billings25)} in 2025, ${m(O.billings26)} in 2026. 2027: ${m(O.sold27)} sold, ${m(O.near27)} near-signed">
      <defs><pattern id="hat" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#d3d7ff"/><rect width="4" height="10" fill="#4353ff"/></pattern></defs>
      ${bar(0, 0, O.billings25, '#a6a6a6', 0)}${bar(230, 0, O.billings26, '#242424', 1)}
      ${bar(x3, 0, firm, '#4353ff', 2)}${bar(x3, firm, O.unconfirmed27, 'url(#hat)', 3)}${bar(x3, O.sold27, O.near27, '#fff', 4)}
      ${t(w / 2, base - O.billings25 * k - 14, m(O.billings25), 32, 700, 'middle')}${t(230 + w / 2, base - O.billings26 * k - 14, m(O.billings26), 32, 700, 'middle')}
      ${t(x3 + w / 2, base - (O.sold27 + O.near27) * k - 14, m(O.sold27 + O.near27), 32, 700, 'middle')}
      ${t(w / 2, base + 34, '2025', 24, 400, 'middle')}${t(230 + w / 2, base + 34, '2026', 24, 400, 'middle')}${t(x3 + w / 2, base + 34, '2027 so far', 24, 400, 'middle')}
      ${t(x3 + w + 18, mid(O.sold27, O.near27), m(O.near27), 24, 600)}${t(x3 + w + 18, mid(O.sold27, O.near27) + 26, 'near-signed')}
      ${t(x3 + w + 18, mid(firm, O.unconfirmed27), m(O.unconfirmed27), 24, 600)}${t(x3 + w + 18, mid(firm, O.unconfirmed27) + 26, 'sold, confirm it')}${t(x3 + w + 18, mid(firm, O.unconfirmed27) + 52, 'is signed')}
      ${t(x3 + w + 18, mid(0, firm), m(firm), 24, 600)}${t(x3 + w + 18, mid(0, firm) + 26, 'sold')}
    </svg>`;
  })();

  /* ---------- Calculator ---------- */
  const d = { ...O.defaults };
  const inputs = $$('[data-k]');
  const limits = {};
  inputs.forEach((i) => { limits[i.dataset.k] = [+i.min, +i.max]; });
  const clamp = (k, v) => Math.min(limits[k][1], Math.max(limits[k][0], v));

  const show = (skip) => inputs.forEach((i) => {
    const k = i.dataset.k;
    if (i !== skip) i.value = i.type === 'number' ? +d[k].toFixed(2) : d[k];
    if (i.type === 'range') i.style.setProperty('--f', ((d[k] - i.min) / (i.max - i.min) * 100).toFixed(2) + '%');
  });

  const fall = (f) => {
    const W = 540, k = 330 / d.price, rows = [['Price', 0, d.price, '#f6f6f6'], ['Deal fees', d.price - f.fees, f.fees, '#8a8a8a'],
      ['Team bonus pool', d.price - f.fees - f.bonus, f.bonus, '#8a8a8a'], ['Tax', f.net, f.tax, '#8a8a8a'], ['Net to all founders', 0, f.net, '#7f8aff']];
    return `<svg width="${W}" height="345" viewBox="0 0 ${W} 345" role="img" aria-label="From price to founders' net proceeds">${rows.map(([n, from, v, c], i) => {
      const y = i * 69, cost = i > 0 && i < 4;
      return `<text x="0" y="${y + 20}" font-size="22">${n}</text><text x="${W}" y="${y + 47}" font-size="26" font-weight="600" text-anchor="end">${cost && v > 0 ? '−' : ''}${m(v)}</text>
      <rect x="${from * k}" y="${y + 30}" width="${Math.max(v * k, 2)}" height="20" rx="4" fill="${c}"/>`;
    }).join('')}</svg>`;
  };

  const pvChart = (b) => {
    const W = 588, H = 300, top = 34, base = 262, p = b.path, max = Math.max(b.value, d.price) * 1.06, k = (base - top) / max;
    const step = W / p.length, w = Math.min(step - 10, 76), yp = base - d.price * k;
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Cumulative present value to the buyer against the price">${p.map((f, i) => {
      const x = i * step + (step - w) / 2, h1 = f.earned * k, h2 = f.salePV * k;
      return `<rect x="${x}" y="${base - h1}" width="${w}" height="${h1}" rx="6" fill="#242424"/>${h2 ? `<rect x="${x}" y="${base - h1 - h2}" width="${w}" height="${Math.max(h2 - 3, 1)}" rx="6" fill="#4353ff"/>` : ''}
      <text x="${x + w / 2}" y="${base + 26}" font-size="19" text-anchor="middle">${f.year}</text>`;
    }).join('')}
    <line x1="0" x2="${W}" y1="${yp}" y2="${yp}" stroke="#242424" stroke-width="2" stroke-dasharray="3 5"/><text x="0" y="${yp - 9}" font-size="19" font-weight="600">Price paid, ${m(d.price, 1)}</text></svg>
    <div class="key" style="margin:2px 0 10px;padding:0"><span><i style="background:#242424"></i>Share of earnings so far</span><span><i class="ok"></i>Sale of the stake</span></div>`;
  };

  const RATES = [15, 20, 25, 30, 35];
  const grid = () => {
    const near = (list, v) => list.reduce((a, x) => (Math.abs(x - v) < Math.abs(a - v) ? x : a));
    const step = Math.max(.5, Math.round(d.price * .2 * 2) / 2);
    const prices = [-3, -2, -1, 0, 1, 2, 3].map((i) => d.price + i * step).filter((p) => p > 0);
    const rates = [...new Set([...RATES.filter((r) => r !== near(RATES, d.rate)), d.rate])].sort((a, b) => a - b);
    return `<table><thead><tr><th></th><th colspan="${rates.length}" scope="colgroup">Discount rate</th></tr><tr><th scope="col" style="text-align:left">Price</th>${rates.map((r) => `<th scope="col">${pct(r)}</th>`).join('')}</tr></thead><tbody>${prices.map((p) =>
      `<tr><th scope="row">${m(p, 1)}</th>${rates.map((r) => { const g = M.requiredGrowth({ ...d, price: p, rate: r });
        return `<td class="${g !== null && g <= d.growth ? 'ok' : ''} ${p === d.price && r === d.rate ? 'cur' : ''}">${g === null ? 'n/a' : pct(g, 1)}</td>`; }).join('')}</tr>`).join('')}</tbody></table>
      <div class="key"><span><i class="ok"></i>At or below your ${pct(d.growth)} growth</span><span><i></i>Needs faster growth</span><span><i class="cur"></i>Your deal</span></div>`;
  };

  const pathChart = (g) => {
    if (g === null) return '<p style="margin-top:30px">No growth rate makes this deal break even.</p>';
    const W = 864, H = 285, base = 245, p = [{ year: 2026, ebitda: d.ebitda, share: d.ebitda * d.stake / 100 }, ...M.flows(d, g)];
    const max = Math.max(...p.map((f) => f.ebitda)), k = 185 / max, step = W / p.length, w = Math.min(step - 14, 100);
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="EBITDA path at the growth the buyer needs">${p.map((f, i) => {
      const x = i * step + (step - w) / 2, h = f.ebitda * k, s = f.share * k;
      return `<rect x="${x}" y="${base - h}" width="${w}" height="${h}" rx="8" fill="#bdbdbd"/><rect x="${x}" y="${base - s}" width="${w}" height="${s}" rx="8" fill="#4353ff"/>
      <text x="${x + w / 2}" y="${base - h - 10}" font-size="22" font-weight="600" text-anchor="middle">${m(f.ebitda, 1)}</text><text x="${x + w / 2}" y="${base + 27}" font-size="20" text-anchor="middle">${f.year}</text>`;
    }).join('')}</svg><div class="key" style="position:absolute;right:30px;top:20px;margin:0"><span><i class="ok"></i>Buyer’s share</span><span><i style="background:#bdbdbd"></i>Founders’ share</span></div>`;
  };

  const render = (skip) => {
    show(skip);
    const b = M.buyer(d), f = M.founders(d), val = d.price / (d.stake / 100);
    $('#o-each').textContent = m(f.each);
    $('#c-fall').innerHTML = fall(f);
    $('#o-kept').textContent = d.stake < 100 ? `Founders keep ${pct(100 - d.stake)} of Ode. At the ${d.exit} exit price, that is worth ${m(f.kept)} to each, before tax.` : 'Founders keep no stake in Ode.';
    $('#o-need').textContent = f.priceForTarget === null ? 'n/a' : m(f.priceForTarget);
    const canUse = f.priceForTarget !== null && f.priceForTarget >= limits.price[0] && f.priceForTarget <= limits.price[1];
    $('#use').disabled = !canUse; $('#use').style.opacity = canUse ? 1 : .4;
    const g = b.growthNeeded, good = b.npv >= 0;
    $('#o-verdict').textContent = `At a ${pct(d.rate)} discount rate, the stake is worth ${m(b.value)} to the buyer, ${m(Math.abs(b.npv))} ${good ? 'more' : 'less'} than the price.`;
    $('#o-npv').textContent = m(b.npv); $('#o-irr').textContent = b.irr === null ? 'n/a' : pct(b.irr); $('#o-moic').textContent = b.moic.toFixed(1) + 'x';
    $('#o-val').textContent = m(val, 1); $('#o-mult').textContent = (val / d.ebitda).toFixed(1) + 'x'; $('#o-rev').textContent = (val / O.revenue26).toFixed(1) + 'x';
    $('#c-pv').innerHTML = pvChart(b);
    $('#o-be').textContent = b.breakEven ? `Earnings alone repay the price in ${b.breakEven}.` : `Earnings alone do not repay the price by ${d.exit}. The return depends on the sale.`;
    $('#o-grow').textContent = g === null ? 'No growth rate makes this deal break even for the buyer.'
      : `At ${m(d.price, 1)} for ${pct(d.stake)} of Ode, a buyer who wants ${pct(d.rate)} a year needs EBITDA to ${g < 0 ? `shrink no faster than ${pct(-g, 1)}` : `grow ${pct(g, 1)}`} a year to ${d.exit}.`;
    $('#c-grid').innerHTML = grid();
    $('#c-path').innerHTML = pathChart(g);
  };
  inputs.forEach((i) => {
    i.addEventListener('input', () => { if (i.value === '' || !Number.isFinite(+i.value)) return; const k = i.dataset.k; const v = clamp(k, +i.value); d[k] = k === 'exit' ? Math.round(v) : v; render(i); });
    i.addEventListener('change', () => render());                               // snap typed values to the allowed range
    if (i.type === 'range') i.addEventListener('pointerup', () => i.blur());    // arrow keys go back to changing slides
  });
  $('#reset').addEventListener('click', (e) => { Object.assign(d, O.defaults); render(); e.currentTarget.blur(); });
  $('#use').addEventListener('click', (e) => { d.price = M.founders(d).priceForTarget; render(); e.currentTarget.blur(); });
  render();

  /* ---------- Slides ---------- */
  const slides = $$('.slide'), links = $$('#nav a'), ind = $('#nav .ind');
  let cur = -1;
  const fit = () => document.documentElement.style.setProperty('--s', Math.min(innerWidth / 1920, innerHeight / 1080));
  addEventListener('resize', fit); fit();
  const go = (n) => {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    const prev = slides[cur];
    if (prev) { prev.classList.remove('on'); setTimeout(() => { if (!prev.classList.contains('on')) prev.classList.remove('in'); }, 420); }
    cur = n;
    slides[n].classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => slides[n].classList.add('in')));
    ind.style.width = links[n].offsetWidth + 'px';
    ind.style.transform = `translateX(${links[n].offsetLeft}px)`;
    links.forEach((a, i) => (i === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    history.replaceState(null, '', '#' + (n + 1));
  };
  const fromHash = () => (parseInt(location.hash.slice(1), 10) || 1) - 1;
  addEventListener('hashchange', () => go(fromHash()));
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(+a.getAttribute('href').slice(1) - 1); a.blur(); } });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target.matches('input')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.target.matches('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
  });
  document.fonts.ready.then(() => { document.body.classList.add('ready'); go(fromHash()); });
})();
