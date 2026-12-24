/* Ode CIM deck: fills {{keys}} from data.js, draws the charts, runs the three calculators and the slides.
   Every figure is read from window.ODE (js/data.js); the name and logo from window.BRAND (js/brand.js). */
(() => {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const O = window.ODE, B = window.BRAND, deck = $('#deck');
  const INK = '#242424', BLUE = '#4353ff', PALE = '#d3d7ff', GREY = '#bdbdbd';

  /* ---------- Formatting ---------- */
  const sg = (v) => (v < 0 ? '−' : '');
  const Mx = (v, d) => sg(v) + '$' + (d == null ? String(+(Math.abs(v) / 1e6).toFixed(2)) : (Math.abs(v) / 1e6).toFixed(d)) + 'M';
  const Kx = (v) => sg(v) + '$' + +(Math.abs(v) / 1e3).toFixed(1) + 'K';
  const money = (v) => (Math.abs(v) >= 1e6 ? Mx(v) : Kx(v));
  const P = (v, d = 0) => sg(v) + (Math.abs(v) * 100).toFixed(d) + '%';
  const X = (v) => +v + 'x';
  const strip = (s) => s.replace(/^\[|\]$/g, '');
  const tbd = (s) => (/^\[TBD/.test(s) ? `<span class="tbd">${strip(s)}</span>` : s);
  const br = (s) => s.replace(/\bOde\b/g, B.name);
  const date = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

  /* ---------- Values for {{keys}} in index.html ---------- */
  const H = Object.fromEntries(O.historicals.map((h) => [h.year, h]));
  const bud = O.budget, C = O.clients, bil = O.billings, conc = bil.concentrationOfBillings;
  const G = O.growth, T = G.target;
  const margin = `${P(H[2026].ebitdaMarginLow)}–${P(H[2026].ebitdaMarginHigh)}`;
  const comp = O.bookingsBuild.find((r) => r.source.startsWith('Compendium')).values;
  const V = {
    brand: B.name, brandL: B.name.toLowerCase(), legal: B.legal,
    rev26: Mx(H[2026].revenue, 1), bill26: Mx(bil.annualBillings[2026], 2), margin,
    cash: Mx(O.cashOnHand.amount, 2), cashDate: date(O.cashOnHand.asOf),
    // Contracted (closed contracts carried in) plus deferred from 2026, over Baseline revenue. See C2.
    secured: P((bud.carriedInContracts[0] + bud.deferredRevenueFrom2026[0]) / bud.revenue[0]),
    sold27: Mx(bil.annualBillings['2027ScheduledSoldIn'], 1),      // C8: "about $7.0M"
    repeatShare: P(C.repeatClientsShareOfRevenue), repeat: C.repeatClients, named: C.namedClients,
    three: C.clientsWith3PlusProjects, threeShare: P(C.clientsWith3PlusProjectsShareOfRevenue),
    medGrowth: X(C.medianClientGrowthVsFirstProject), ret24: P(C.twoYearReturnRate2024Clients), sectorCount: O.roster.length,
    clientsSince: C.clientsServedSince2023, projectsSince: C.projectsSince2023, active: C.activeProjects2026, contractMonths: C.typicalContractMonths,
    stake: P(O.deal.stakeSold), roll: P(O.deal.founderRollover), cashClose: Mx(O.deal.cashAtClose, 1), equity: Mx(O.deal.impliedEquityValue100pct, 1),
    tgtEbitda: Mx(T.ebitda, 1), tgtMargin: P(T.margin), tgtRev: Mx(T.revenue, 0), growth: P(G.annualGrowth),
    clients25: conc[0].clientsBilled, clients26: conc[1].clientsBilled, top1_25: P(conc[0].top1), top1_26: P(conc[1].top1), cdp27: P(conc[2].top1),
    planBeat: P(bil.plan2026SetInMay.actualBilled / bil.plan2026SetInMay.target - 1),
    newBiz: (() => { const v = Object.values(bil.newBusinessInDiscussion.items), lo = v.reduce((t, x) => t + (Array.isArray(x) ? x[0] : x), 0), hi = v.reduce((t, x) => t + (Array.isArray(x) ? x[1] : x), 0); return lo === hi ? Mx(lo, 2) : `${Mx(lo, 2)}–${Mx(hi, 2)}`; })(), compendium: Mx(O.compendiumAwsFunding, 0),
    compBookings: `${Kx(Math.min(...comp))}–${Kx(Math.max(...comp))}`, officerGoal: Mx(O.growthOfficerGoal, 1),
    assumptions: O.budgetAssumptions, pnlTbd: tbd(O.pnlTbd), rosterTbd: strip(O.rosterTbd),
    useCapital: strip(O.deal.useOfNewCapital), founderComp: strip(O.deal.founderCompensation), leverage: strip(O.deal.leverage),
  };
  const AW = O.awards, awN = (f) => AW.ode.filter(f).length;
  Object.assign(V, { awWebby: awN((a) => a.level === 'Webby Winner'), awPV: awN((a) => a.level === 'People’s Voice'), awAnthem: awN((a) => a.body === 'Anthem Awards'), awAww: awN((a) => a.body === 'Awwwards') });
  $('#logo').innerHTML = B.logo;
  deck.innerHTML = deck.innerHTML.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in V ? V[k] : m));   // keys left in place are filled by later slide code
  document.title = `${B.name} CIM`;

  /* ---------- Helpers ---------- */
  const box = (id) => { const el = $(id); return [el, el.clientWidth, el.clientHeight]; };
  const svg = (W, Hh, label, inner) => `<svg width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${label}">${inner}</svg>`;
  const t = (x, y, s, size = 20, wt = 400, a = 'start', extra = '') => `<text x="${x}" y="${y}" font-size="${size}" font-weight="${wt}" text-anchor="${a}" ${extra}>${s}</text>`;
  const hrow = (label, val, segs, max, n = 0, cls = '') => `<div class="hrow ${cls}"><span>${label}</span><div class="hbar">${segs.map((s) =>
    `<i style="--n:${n};left:${(s.from || 0) / max * 100}%;width:${s.v / max * 100}%;background:${s.c}"></i>`).join('')}</div><b>${val}</b></div>`;
  const hat = `<defs><pattern id="hat" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="${PALE}"/><rect width="4" height="10" fill="${BLUE}"/></pattern></defs>`;

  /* ---------- 4 · Record ---------- */
  (() => {
    const [el, W, Hh] = box('#c-rev'), hs = O.historicals.filter((h) => h.year >= 2024);   // 2023 was barely an operating year; kept in data.js, not charted
    const top = 44, base = Hh - 64, k = (base - top) / Math.max(...hs.map((h) => h.revenue)), step = W / hs.length, w = Math.min(130, step - 44);
    el.innerHTML = svg(W, Hh, 'Revenue and EBITDA by year', hat + hs.map((h, i) => {
      const x = i * step + (step - w) / 2, cx = x + w / 2;
      let s = `<rect class="col" style="--n:${i}" x="${x}" y="${base - h.revenue * k}" width="${w}" height="${h.revenue * k}" rx="10" fill="#c4c4c4"/>`;
      if (h.ebitdaLow) s += `<rect class="col" style="--n:${i + .5}" x="${x}" y="${base - h.ebitdaLow * k}" width="${w}" height="${h.ebitdaLow * k}" rx="10" fill="${BLUE}"/>
        <rect class="col" style="--n:${i + .7}" x="${x}" y="${base - h.ebitdaHigh * k}" width="${w}" height="${(h.ebitdaHigh - h.ebitdaLow) * k}" fill="url(#hat)"/>`;
      return s + t(cx, base - h.revenue * k - 14, Mx(h.revenue), 30, 700, 'middle', 'class="fade"')
        + t(cx, base + 28, h.year === 2026 ? '2026 booked' : h.year, 21, 400, 'middle')
        + t(cx, base + 54, h.ebitdaLow ? `$${(h.ebitdaLow / 1e6).toFixed(2)}–${(h.ebitdaHigh / 1e6).toFixed(2)}M` : 'Profitable', 18, 600, 'middle');
    }).join(''));
  })();
  (() => {
    const [el, W, Hh] = box('#c-bill'), mb = bil.monthlyBillings, ab = bil.annualBillings;
    const left = 62, right = 12, top = 12, base = Hh - 32, max = 2.2e6;
    const x = (i) => left + i * (W - left - right) / 11, y = (v) => base - v / max * (base - top);
    const d = (vs) => vs.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const grid = [0, 5e5, 1e6, 1.5e6, 2e6].map((v) => `<line x1="${left}" x2="${W - right}" y1="${y(v)}" y2="${y(v)}" stroke="#d0d0d0"/>${t(left - 10, y(v) + 6, Mx(v, 1), 16, 400, 'end')}`).join('');
    const pk = mb[2026].indexOf(Math.max(...mb[2026]));
    el.innerHTML = svg(W, Hh, 'Monthly billings, 2025, 2026 and 2027 sold-in', grid
      + mb.months.map((m, i) => t(x(i), base + 26, m, 17, 400, 'middle')).join('')
      + `<path class="draw" style="--n:0" pathLength="1" d="${d(mb[2025])}" fill="none" stroke="#a6a6a6" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path class="draw" style="--n:1" pathLength="1" d="${d(mb[2026])}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>`
      + `<path class="fade" style="--n:12" d="${d(mb['2027ScheduledSoldIn'])}" fill="none" stroke="${BLUE}" stroke-width="3.5" stroke-dasharray="9 7"/>`
      + t(x(pk) + 12, y(mb[2026][pk]) + 6, Mx(mb[2026][pk]), 18, 600, 'start', 'class="fade"'));
    $('#k-bill').innerHTML = `<span><i style="background:#a6a6a6"></i>2025: ${Mx(ab[2025], 2)}</span><span><i style="background:${INK}"></i>2026: ${Mx(ab[2026], 2)}</span><span><i class="dash"></i>2027, sold-in only: about ${V.sold27}</span>`;
  })();
  (() => {
    const p = bil.plan2026SetInMay, max = p.actualBilled;
    $('#c-plan').innerHTML = [['Floor', p.floor, GREY], ['Planning', p.planning, GREY], ['Target', p.target, INK], ['Actual billed', p.actualBilled, BLUE]]
      .map(([l, v, c], i) => hrow(l, Mx(v, 2), [{ v, c }], max, i)).join('');
  })();

  /* ---------- 5 · Company milestones ---------- */
  $('#c-mile').innerHTML = [
    [2024, `New brand, 8 full-time employees, a Food & Ag practice, the launch of Clay and of ${B.name} Europe; ${Mx(H[2024].revenue)} revenue.`],
    [2025, `${Mx(H[2025].revenue)} revenue, in a slowing market before the AI adoption wave and with shifts in U.S. federal policy and funding. Margin held at ${margin}.`],
    [2026, `Record ${Mx(H[2026].revenue)} booked. ${conc[1].clientsBilled} clients billed, ${C.activeProjects2026} active projects, a Webby and a Webby People’s Voice award, an ADCE Bronze (November) and a go-to-market agreement with AWS (December).`],
  ].map(([y, s]) => `<li><b>${y}</b><span>${s}</span></li>`).join('');

  /* ---------- 6 · Clients ---------- */
  (() => {
    const [el, W, Hh] = box('#c-conc'), top = 36, base = Hh - 62, k = base - top, gw = W / conc.length, bw = Math.min(78, (gw - 50) / 3 - 8);
    el.innerHTML = svg(W, Hh, 'Share of billings from the largest 1, 5 and 10 clients', conc.map((c, g) => {
      const x0 = g * gw + (gw - (3 * bw + 16)) / 2;
      return [[c.top1, BLUE], [c.top5, INK], [c.top10, GREY]].map(([v, col], j) => {
        const x = x0 + j * (bw + 8);
        return `<rect class="col" style="--n:${g * 3 + j}" x="${x}" y="${base - v * k}" width="${bw}" height="${v * k}" rx="8" fill="${col}"/>${t(x + bw / 2, base - v * k - 10, P(v), 19, 600, 'middle', 'class="fade"')}`;
      }).join('') + t(g * gw + gw / 2, base + 28, c.year, 21, 600, 'middle') + t(g * gw + gw / 2, base + 52, `${c.clientsBilled} clients billed`, 17, 400, 'middle');
    }).join(''));
    const max = Math.max(...O.landExpand.map((l) => l.lifetime));
    $('#c-land').innerHTML = O.landExpand.map((l, i) => hrow(`${l.client}<small>${l.projects} projects, ${l.years}</small>`,
      `${money(l.lifetime)}<small>${X(l.growth)} the first</small>`, [{ v: l.initial, c: BLUE }, { from: l.initial, v: l.lifetime - l.initial, c: GREY }], max, i)).join('');
  })();

  /* ---------- 7 · Accounts ---------- */
  $('#c-anchor').innerHTML = O.anchors.map((a) => `<dt>${a.client}</dt><dd>${br(a.scope)}</dd>`).join('');
  $('#c-roster').innerHTML = O.roster.map((r) => `<dt>${r.sector}</dt><dd>${r.clients}</dd>`).join('');
  // Accounts slide: the headline awards; the full list is on the Recognition slide
  $('#c-awards').innerHTML = AW.ode.filter((a) => a.level === 'Webby Winner' || a.level === 'Gold' || (/^ADCE/.test(a.body) && a.level === 'Bronze')).map((a) =>
    `<li><b>${/^ADCE/.test(a.body) ? 'ADCE Award, Bronze' : a.level === 'Gold' ? 'Anthem Award, Gold' : 'Webby Award'}, ${a.year}</b>${a.project} (${a.client})</li>`).join('');

  /* ---------- Recognition ---------- */
  (() => {
    const lv = (a) => a.ode ? a : a;
    const groups = [['Webby Awards', AW.ode.filter((a) => a.body === 'Webby Awards')], ['Anthem Awards', AW.ode.filter((a) => a.body === 'Anthem Awards')], ['Awwwards', AW.ode.filter((a) => a.body === 'Awwwards')]];
    $('#c-awk').innerHTML = groups.map(([n, g]) => {
      const by = {}; g.forEach((a) => { by[a.level] = (by[a.level] || 0) + 1; });
      return `<div><dt>${n}</dt><dd>${g.length}</dd><span>${Object.entries(by).map(([l, c]) => `${c} ${l}`).join(', ')}</span></div>`;
    }).join('');
    // one row per award body, year and project, so a project's several medals read as one line
    const rows = [];
    AW.ode.forEach((a) => {
      const key = a.body === 'Awwwards' ? 'Awwwards' : `${a.body}|${a.year}|${a.project}`;
      const r = rows.find((x) => x.key === key);
      if (r) { r.items.push(a); } else rows.push({ key, items: [a] });
    });
    const lvls = (it) => { const c = {}; it.forEach((a) => { c[a.level] = (c[a.level] || 0) + 1; }); return Object.entries(c).map(([l, n]) => (n > 1 ? `${n} ${l}${l.endsWith('Mention') ? 's' : ''}` : l)).join(' + '); };
    $('#c-awode').innerHTML = `<thead><tr><th>Year</th><th>Award</th><th>Level</th><th>Project</th><th>Client</th></tr></thead><tbody>${rows.map(({ items: it }) => {
      const a = it[0], aww = a.body === 'Awwwards', cats = [...new Set(it.map((x) => x.category).filter(Boolean))].join('; ');
      const years = [...new Set(it.map((x) => x.year))].sort().join('–');
      return `<tr><td>${years}</td><td>${a.body}${cats ? `<small>${cats}</small>` : ''}</td><td><b>${lvls(it)}</b>${a.tbd ? `<br>${tbd(a.tbd)}` : ''}</td><td>${aww ? it.map((x) => x.project).join(', ') : a.project}</td><td>${aww ? [...new Set(it.map((x) => x.client))].join(', ') : a.client}</td></tr>`;
    }).join('')}</tbody>`;
  })();

  /* ---------- 8 · Trusted clients (public sources, js/clients.js) ---------- */
  (() => {
    const CL = window.ODE_CLIENTS, ps = CL.profiles, age = (p) => CL.asOfYear - p.founded;
    const median = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
    const Bx = (v) => '$' + (v / 1e9).toFixed(2) + 'B';
    const rev = ps.filter((p) => p.revenue && !p.kind), nonD = rev.filter((p) => p.type !== 'Commercial'), rated = ps.filter((p) => p.cn);
    Object.assign(V, {
      pfRev: Bx(nonD.reduce((s, p) => s + p.revenue, 0)), pfRevN: nonD.length, pfDeloitte: '$' + (ps.find((p) => p.name === 'Deloitte').revenue / 1e9).toFixed(1) + 'B',
      pfAge: median(ps.map(age)), pfAgeN: ps.length, pfCentury: ps.filter((p) => age(p) > 100).length,
      pfStars: rated.filter((p) => p.cn[1] === 4).length, pfRated: rated.length, pfScore: median(rated.map((p) => p.cn[0])),
      pfGlobal: ps.filter((p) => p.countries >= 50).length, pfSources: CL.sourcesNote,
    });
    const sec = $('.s-pf');
    sec.innerHTML = sec.innerHTML.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in V ? V[k] : `[missing ${k}]`));

    // Scale, log axis: each client's revenue (or commitments for multilaterals)
    (() => {
      const [el, W, Hh] = box('#c-scale'), rows = ps.filter((p) => p.revenue).sort((a, b) => b.revenue - a.revenue);
      const lab = 210, right = 70, lo = 6, hi = 11.2, x = (v) => lab + (Math.log10(v) - lo) / (hi - lo) * (W - lab - right);
      const top = 26, rh = (Hh - top) / rows.length, bh = Math.min(16, rh - 6);
      const fmt = (v) => (v >= 1e9 ? '$' + +(v / 1e9).toFixed(1) + 'B' : v >= 1e6 ? '$' + Math.round(v / 1e6) + 'M' : '$' + +(v / 1e6).toFixed(1) + 'M');
      const ticks = [1e6, 1e7, 1e8, 1e9, 1e10, 1e11].map((v) => `<line x1="${x(v)}" x2="${x(v)}" y1="${top - 6}" y2="${Hh}" stroke="#d4d4d4"/>${t(x(v), 14, fmt(v).replace('.0', ''), 14, 400, 'middle', 'fill="#666" style="fill:#666"')}`).join('');
      el.innerHTML = svg(W, Hh, 'Client annual revenue on a log scale', ticks + rows.map((p, i) => {
        const y = top + i * rh + (rh - bh) / 2, w = x(p.revenue) - lab, c = p.kind ? BLUE : INK;
        return `<text x="${lab - 12}" y="${y + bh - 3}" font-size="15" text-anchor="end">${p.name}</text>
          <rect class="grow" style="--n:${i}" x="${lab}" y="${y}" width="${w}" height="${bh}" rx="4" fill="${c}"/>
          ${t(lab + w + 8, y + bh - 3, fmt(p.revenue) + (p.kind === 'budget' ? ', 2 yrs' : ''), 14, 600, 'start', 'class="fade"')}`;
      }).join(''));
    })();

    // Longevity: a dot per client on a timeline, oldest labelled
    (() => {
      const [el, W, Hh] = box('#c-found'), y0 = 1840, y1 = 2030, pad = 14, x = (y) => pad + (y - y0) / (y1 - y0) * (W - 2 * pad), base = Hh - 34;
      const sorted = [...ps].sort((a, b) => a.founded - b.founded), r = 9;
      const lanes = [];   // greedy stacking: lowest lane with room
      const dots = sorted.map((p, i) => { const cx = x(p.founded); let l = 0; while (lanes[l] !== undefined && cx - lanes[l] < 2 * r + 2) l++; lanes[l] = cx; return { p, i, l, cx, cy: base - 14 - l * (2 * r + 2) }; });
      const labelled = sorted.filter((p) => age(p) > 100), short = { 'National Geographic Society': 'Nat Geo', 'New York Public Radio': 'WNYC', 'Royal Academy of Dance': 'Royal Academy of Dance' };
      const med = CL.asOfYear - median(ps.map(age));
      el.innerHTML = svg(W, Hh, 'Year each client was founded', `<line x1="${pad}" x2="${W - pad}" y1="${base}" y2="${base}" stroke="#a9a9a9"/>`
        + [1850, 1900, 1950, 2000].map((y) => `<line x1="${x(y)}" x2="${x(y)}" y1="${base}" y2="${base + 6}" stroke="#a9a9a9"/>${t(x(y), base + 26, y, 16, 400, 'middle')}`).join('')
        + `<line class="fade" x1="${x(med)}" x2="${x(med)}" y1="${base}" y2="22" stroke="${BLUE}" stroke-width="2" stroke-dasharray="4 4"/>${t(x(med) - 8, 18, `median, ${V.pfAge} years`, 15, 600, 'end', `class="fade" style="fill:${BLUE}" fill="${BLUE}"`)}`
        + dots.map((d) => `<circle class="fade" style="--n:${d.i * .4}" cx="${d.cx}" cy="${d.cy}" r="${r}" fill="${d.p.kind ? BLUE : INK}"><title>${d.p.name}, ${d.p.founded}</title></circle>`).join('')
        + labelled.map((p, i) => { const d = dots.find((q) => q.p === p), ly = base - 60 - i * 24; return `<line class="fade" x1="${d.cx}" x2="${d.cx}" y1="${d.cy - r}" y2="${ly + 6}" stroke="#a9a9a9"/>` + t(d.cx - 4, ly, `${short[p.name] || p.name} ${p.founded}`, 15, 600, 'start', 'class="fade"'); }).join(''));
    })();

    // Brand and reach signals, as each source words them
    $('#c-sig').innerHTML = ps.filter((p) => p.signal || (p.reach && p.countries >= 65)).slice(0, 4)
      .map((p) => `<li><b>${p.name.split(' (')[0]}</b><span>${p.signal || p.reach}</span></li>`).join('');
  })();

  /* ---------- 9 · 2027 secured ---------- */
  (() => {
    const [el, W, Hh] = box('#c-sched'), vs = bil.monthlyBillings['2027ScheduledSoldIn'], q = Object.entries(bil.quarterly2027ScheduledSoldIn);
    const top = 70, base = Hh - 30, k = (base - top) / Math.max(...vs), step = W / 12, w = Math.min(84, step - 20);
    el.innerHTML = svg(W, Hh, '2027 billings already scheduled by month', q.map(([n, v], j) => {
      const x1 = j * 3 * step + 10, x2 = (j + 1) * 3 * step - 10;
      return `<line x1="${x1}" x2="${x2}" y1="34" y2="34" stroke="#a9a9a9"/>${t((x1 + x2) / 2, 24, `${n} ${Mx(v, 2)}`, 20, 600, 'middle')}`;
    }).join('') + vs.map((v, i) => {
      const x = i * step + (step - w) / 2;
      return `<rect class="col" style="--n:${i}" x="${x}" y="${base - v * k}" width="${w}" height="${v * k}" rx="8" fill="${BLUE}"/>${t(x + w / 2, base - v * k - 9, money(v), 16, 600, 'middle', 'class="fade"')}${t(x + w / 2, base + 24, bil.monthlyBillings.months[i], 17, 400, 'middle')}`;
    }).join(''));
  })();
  (() => {
    const pr = bil.bankPlusARProjection, vs = pr.values, n = vs.length;
    // best case: every new-business item at its high end, billed evenly from bestStart through December
    const hi = Object.values(bil.newBusinessInDiscussion.items).reduce((t, x) => t + (Array.isArray(x) ? x[1] : x), 0);
    const conv = 1 - (bud.deliveryContractors[2] - bud.deliveryContractors[0]) / (bud.revenue[2] - bud.revenue[0]);
    const s0 = pr.months.indexOf(pr.bestStart), bm = n - s0, best = vs.map((v, i) => v + Math.max(0, i - s0 + 1) / bm * hi * conv);
    const series = [[best, BLUE, 0, 'Best case', `all ${Mx(hi, 2)} in discussion closes in Q1 and is billed April to December; about ${P(conv)} reaches the bank after contractor costs`],
      [vs, INK, 0, 'Sold-in work only', 'work already sold; no new business']];
    $('#k-bank').innerHTML = series.map(([a, c, d, l, def]) => `<div><b><i style="${d ? `background:none;border-top:3px dashed ${c};height:0;border-radius:0;vertical-align:4px` : `background:${c}`}"></i>${l}</b><span>${def}</span></div>`).join('');
    $('#t-bank').textContent = 'Before estimated taxes.';
    const [el, W, Hh] = box('#c-bank');   // measured once the legend and note are in place
    const left = 10, right = 10, top = 16, base = Hh - 30, lo = 3.7e6, max = Math.max(...best) * 1.03;
    const x = (i) => left + i * (W - left - right) / (n - 1), y = (v) => base - (v - lo) / (max - lo) * (base - top);
    const path = (a) => a.map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const mo = (m) => { const [yy, mm] = m.split('-'); const k = new Date(Date.UTC(+yy, +mm - 1, 1)).toLocaleDateString('en-US', { month: 'short', timeZone: 'UTC' }); return mm === '12' ? `${k} ’${yy.slice(2)}` : k; };
    el.innerHTML = svg(W, Hh, 'Bank plus receivables in 2027: sold-in work and best case', `<path class="fade" d="${path(vs)}L${x(n - 1)},${base}L${x(0)},${base}Z" fill="${PALE}" opacity=".5"/>`
      + series.map(([a, c, d]) => (d ? `<path class="fade" d="${path(a)}" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="8 7"/>`
        : `<path class="draw" pathLength="1" d="${path(a)}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linejoin="round"/>`)).join('')
      + t(x(0), y(vs[0]) - 12, Mx(vs[0], 2), 17, 600, 'start', 'class="fade"')
      // label both lines at June and December 2027: best case above its line, sold-in below
      + [pr.months.indexOf('2027-06'), n - 1].map((i) => `<circle class="fade" cx="${x(i)}" cy="${y(best[i])}" r="5" fill="${BLUE}"/><circle class="fade" cx="${x(i)}" cy="${y(vs[i])}" r="5" fill="${INK}"/>`
        + t(x(i), y(best[i]) - 12, Mx(best[i], 2), 17, 600, i === n - 1 ? 'end' : 'middle', `class="fade" style="fill:${BLUE}" fill="${BLUE}"`)
        + t(x(i), y(vs[i]) + 24, Mx(vs[i], 2), 17, 600, i === n - 1 ? 'end' : 'middle', 'class="fade"')).join('')
      + pr.months.map((m, i) => t(x(i), base + 24, mo(m), 16, 400, i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle')).join(''));
  })();
  (() => {
    const tc = O.topClients['2027 sold-in'], max = tc[0][1];
    $('#c-top27').innerHTML = tc.map(([n, v], i) => hrow(n, money(v), [{ v, c: INK }], max, i)).join('');
    $('#c-newbiz').innerHTML = Object.entries(bil.newBusinessInDiscussion.items).map(([n, v]) => `<dt>${n}</dt><dd>${Array.isArray(v) ? `${money(v[0])}–${money(v[1])}` : money(v)}</dd>`).join('');
  })();

  /* ---------- 10 · Budget tier explorer ---------- */
  const STACK = [INK, BLUE, '#7f8aff', PALE, GREY];
  const bMax = Math.max(...bud.bookings), rMax = Math.max(...bud.revenue);
  const WF = [['Revenue', 'revenue'], ['Delivery employees', 'deliveryEmployees'], ['Delivery contractors', 'deliveryContractors'], ['Overhead', 'overhead'],
    ['Bonuses, commissions, draws', 'bonusesCommissionsDraws'], ['Growth investments', 'growthInvestments'], ['Contingency', 'contingency'], ['EBITDA', 'ebitda']];
  $('#tiers').insertAdjacentHTML('beforeend', bud.tiers.map((n, i) => `<button type="button" data-tier="${i}">${n}</button>`).join(''));
  $('#c-stack').innerHTML = O.bookingsBuild.map((r, i) => `<i style="background:${STACK[i]};width:0"></i>`).join('');
  $('#c-build').innerHTML = O.bookingsBuild.map((r, i) => `<div class="hrow"><i class="sw" style="background:${STACK[i]}"></i><span>${r.source}</span><b data-b="${i}"></b></div>`).join('')
    + `<div class="hrow"><i></i><span><b>Total bookings</b></span><b data-b="tot"></b></div>`;
  $('#c-wf').innerHTML = WF.map(([l], i) => hrow(l, '', [{ v: 0, c: i === 0 ? INK : i === WF.length - 1 ? BLUE : '#8a8a8a' }], 1, i)).join('');
  $('#c-inv').innerHTML = `<thead><tr><th>Investment and gate</th><th class="r">2027 cost</th></tr></thead><tbody>${O.growthInvestments.map((g) =>
    `<tr><td>${g.item}<small>${g.gate}</small></td><td class="r">${money(g.cost2027)}</td></tr>`).join('')}<tr class="tot"><td>Total</td><td class="r" id="o-invtot"></td></tr></tbody>`;
  let tier = 1;
  const seg = (el, i) => { const b = $$('button', el); b.forEach((x, j) => x.setAttribute('aria-pressed', j === i)); const ind = $('.ind', el); ind.style.width = b[i].offsetWidth + 'px'; ind.style.transform = `translateX(${b[i].offsetLeft}px)`; };
  const setTier = (i) => {
    tier = i; seg($('#tiers'), i);
    const g = (k) => bud[k][i], gapB = bud.vsPath.bookingsGap[i], gapE = bud.vsPath.ebitdaGap[i];
    $('#o-kpi').innerHTML = [['Bookings', Mx(g('bookings'), 2)], ['vs 2026', '+' + P(g('bookingsGrowthVs2026'), 1)], ['Revenue', Mx(g('revenue'), 2)],
      ['Gross margin', P(g('grossMarginPct'), 1)], ['EBITDA', Mx(g('ebitda'), 2)],
      ['EBITDA margin', `${P(g('ebitdaMarginPct'), 1)}<small>${P(g('ebitdaMarginBeforeBonusesDrawsPct'), 1)} before bonuses and draws</small>`],
      ['EBITDA vs path', `${gapE >= 0 ? '+' : ''}${money(gapE)}<small>bookings ${gapB >= 0 ? '+' : ''}${money(gapB)}</small>`, gapE >= 0]]
      .map(([k, v, pos]) => `<div><dt>${k}</dt><dd class="${pos ? 'pos' : ''}">${v}</dd></div>`).join('');
    $$('#c-stack i').forEach((el, j) => { el.style.width = O.bookingsBuild[j].values[i] / bMax * 100 + '%'; });
    O.bookingsBuild.forEach((r, j) => { $(`[data-b="${j}"]`).textContent = money(r.values[i]); });
    $('[data-b="tot"]').textContent = Mx(g('bookings'), 2);
    let run = 0;
    $$('#c-wf .hrow').forEach((row, j) => {
      const key = WF[j][1], v = g(key), first = j === 0, last = j === WF.length - 1;
      const from = first || last ? 0 : g('revenue') - run - v;
      if (!first && !last) run += v;
      const bar = $('.hbar i', row); bar.style.left = from / rMax * 100 + '%'; bar.style.width = v / rMax * 100 + '%';
      $('b', row).textContent = (first || last ? '' : '−') + money(v);
    });
    $$('#c-inv tbody tr:not(.tot)').forEach((tr, j) => tr.classList.toggle('off', !O.growthInvestments[j].tiers[i]));
    $('#o-invtot').textContent = money(g('growthInvestments'));
    const n = bud.tiers[i];
    $('#o-tier').textContent = `${n}${i === 1 ? ', the management case' : i === 0 ? ', the downside case' : ''}: ${gapB >= 0 ? 'ahead of' : 'behind'} the growth path by ${money(Math.abs(gapB))} of bookings and ${money(Math.abs(gapE))} of EBITDA.`;
  };
  $('#tiers').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setTier(+b.dataset.tier); b.blur(); } });

  /* ---------- Shared input binding for the calculators ---------- */
  const bind = (attr, state, limits, onInput) => {
    const inputs = $$(`[data-${attr}]`);
    inputs.forEach((i) => { limits[i.dataset[attr]] = [+i.min, +i.max]; });
    const show = (skip) => inputs.forEach((i) => {
      const k = i.dataset[attr];
      if (i !== skip) i.value = i.type === 'number' ? +state[k].toFixed(2) : state[k];
      if (i.type === 'range') i.style.setProperty('--f', ((state[k] - i.min) / (i.max - i.min) * 100).toFixed(2) + '%');
    });
    inputs.forEach((i) => {
      i.addEventListener('input', () => {
        if (i.value === '' || !Number.isFinite(+i.value)) return;
        const k = i.dataset[attr], v = Math.min(limits[k][1], Math.max(limits[k][0], +i.value));
        onInput(k, v); show(i);
      });
      i.addEventListener('change', () => show());
      if (i.type === 'range') i.addEventListener('pointerup', () => i.blur());
    });
    return show;
  };

  /* ---------- 11 · Growth path calculator (brief 4.2) ---------- */
  const PD = { base: G.base.bookings / 1e6, year: T.year, ebitda: T.ebitda / 1e6, margin: T.margin * 100 };
  const p = { ...PD }, pLim = {};
  const planPath = () => {
    const isDefault = Object.keys(PD).every((k) => p[k] === PD[k]);
    const rev = p.ebitda / (p.margin / 100) * 1e6, n = p.year - G.base.year, g = Math.pow(rev / (p.base * 1e6), 1 / n) - 1;
    // At the founders' inputs, show the brief's path exactly (3.3) rather than recomputed, unrounded values.
    const path = isDefault ? G.path : Array.from({ length: n + 1 }, (_, i) => { const b = p.base * 1e6 * Math.pow(1 + g, i); return { year: G.base.year + i, bookings: b, ebitda: i ? b * p.margin / 100 : null }; });
    return { isDefault, rev, g: isDefault ? G.annualGrowth : g, path };
  };
  const renderPlan = () => {
    const { isDefault, rev, g, path } = planPath(), p27 = path.find((r) => r.year === 2027);
    $('#o-prev').textContent = Mx(rev, 1); $('#o-pg').textContent = P(g, 1);
    $('#o-plan').textContent = `Bookings must grow ${P(g)} a year, from ${Mx(p.base * 1e6)} in 2026 to ${Mx(rev, 1)} in ${p.year}, for ${Mx(p.ebitda * 1e6, 1)} of EBITDA at a ${P(p.margin / 100)} margin.`;
    const [el, W, Hh] = box('#c-path'), tblH = 175, base = Hh - tblH - 40, top = 30;
    const max = Math.max(...path.map((r) => r.bookings), ...bud.bookings), k = (base - top) / max, step = W / path.length, w = Math.min(110, step * .62);
    const bars = path.map((r, i) => {
      const x = i * step + (step - w) / 2, h = r.bookings * k, e = (r.ebitda || 0) * k;
      let s = `<rect class="col" style="--n:${i}" x="${x}" y="${base - h}" width="${w}" height="${h}" rx="8" fill="#c4c4c4"/>`;
      if (e) s += `<rect class="col" style="--n:${i + .4}" x="${x}" y="${base - e}" width="${w}" height="${e}" rx="8" fill="${BLUE}"/>`;
      if (e > 26 && w > 60) s += t(x + w / 2, base - e + 21, Mx(r.ebitda, 1), 16, 600, 'middle', 'fill="#fff" style="fill:#fff" class="fade"');
      s += t(x + w / 2, base - h - 10, Mx(r.bookings, 1), 19, 700, 'middle', 'class="fade"') + t(x + w / 2, base + 26, r.year, 19, 400, 'middle');
      if (r.year === 2027) bud.bookings.forEach((b, j) => {
        s += `<line class="fade" x1="${x - 6}" x2="${x + w + 6}" y1="${base - b * k}" y2="${base - b * k}" stroke="${INK}" stroke-width="3"/>${t(x + w + 10, base - b * k + 6, bud.tiers[j][0], 16, 700, 'start', 'class="fade"')}`;
      });
      return s;
    }).join('');
    const gaps = isDefault ? bud.vsPath : p27 ? { bookingsGap: bud.bookings.map((b) => b - p27.bookings), ebitdaGap: bud.ebitda.map((e) => e - p27.ebitda) } : null;
    const rows = bud.tiers.map((n, j) => `<tr><td>${n}${j === 1 ? ' (plan)' : ''}</td><td class="r">${Mx(bud.bookings[j], 2)}</td><td class="r">${gaps ? `${gaps.bookingsGap[j] >= 0 ? 'ahead ' : 'behind '}${money(Math.abs(gaps.bookingsGap[j]))}` : '–'}</td><td class="r">${Mx(bud.ebitda[j], 2)}</td><td class="r">${gaps ? `${gaps.ebitdaGap[j] >= 0 ? 'ahead ' : 'behind '}${money(Math.abs(gaps.ebitdaGap[j]))}` : '–'}</td></tr>`).join('');
    el.innerHTML = svg(W, base + 40, 'Bookings and EBITDA on the growth path, with the 2027 budget tiers', bars)
      + `<table class="t" style="position:absolute;left:0;right:0;bottom:0"><thead><tr><th>2027 tier</th><th class="r">Bookings</th><th class="r">vs path${p27 ? ` (${Mx(p27.bookings, 1)})` : ''}</th><th class="r">EBITDA</th><th class="r">vs path${p27 ? ` (${Mx(p27.ebitda, 1)})` : ''}</th></tr></thead><tbody>${rows}</tbody></table>`;
  };
  const showPlan = bind('p', p, pLim, (k, v) => { p[k] = k === 'year' ? Math.round(v) : v; renderPlan(); });
  $('#p-reset').addEventListener('click', (e) => { Object.assign(p, PD); showPlan(); renderPlan(); e.currentTarget.blur(); });

  /* ---------- 12 · Deal calculator (brief 4.1) ---------- */
  const BASES = [['2026 mid', (H[2026].ebitdaLow + H[2026].ebitdaHigh) / 2], ...bud.tiers.map((n, i) => [n, bud.ebitda[i]])];
  const pathEbitda = (y) => { const r = G.path.find((x) => x.year === y); return r ? r.ebitda : T.revenue * Math.pow(1 + G.annualGrowth, y - T.year) * T.margin; };
  // exitMultiple is [TBD] in the brief: 10x is a visible placeholder, labelled as such on the slide.
  const DD = { stake: O.deal.stakeSold * 100, cash: O.deal.cashAtClose / 1e6, year: T.year, ebitda: pathEbitda(T.year) / 1e6, mult: 10 };
  const d = { ...DD }, dLim = {};
  let baseIdx = 2;   // 2027 Target, per the brief
  $('#d-base').insertAdjacentHTML('beforeend', BASES.map(([n], i) => `<button type="button" data-i="${i}">${n}</button>`).join(''));
  const renderDeal = () => {
    seg($('#d-base'), baseIdx);
    const s = d.stake / 100, cash = d.cash * 1e6, ex = d.ebitda * 1e6, eq = cash / s, entry = eq / BASES[baseIdx][1];
    const roll = (1 - s) * ex * d.mult, inv = s * ex * d.mult;
    $('#o-fcash').textContent = Mx(cash, 1); $('#o-fval').textContent = Mx(eq, 1); $('#o-froll').textContent = Mx(roll, 1);
    $('#o-fexp').textContent = `${P(1 - s)} × ${Mx(ex, 2)} EBITDA in ${d.year} × ${d.mult}x, before tax and fees. Depends on delivering the plan; the multiple is a placeholder.`;
    $('#o-eq').textContent = Mx(eq, 1); $('#o-entry').textContent = entry.toFixed(1) + 'x'; $('#o-inv').textContent = Mx(inv, 1); $('#o-moic').textContent = (inv / cash).toFixed(1) + 'x';
    const rows = [['2026, low', H[2026].ebitdaLow], ['2026, high', H[2026].ebitdaHigh], ...bud.tiers.map((n, i) => [`2027 ${n}`, bud.ebitda[i]])];
    $('#c-mult').innerHTML = `<thead><tr><th>EBITDA</th><th class="r"></th><th class="r">Multiple</th></tr></thead><tbody>${rows.map(([n, e]) => `<tr><td>${n}</td><td class="r">${Mx(e, 2)}</td><td class="r"><b>${(eq / e).toFixed(1)}x</b></td></tr>`).join('')}</tbody>`;
  };
  const showDeal = bind('d', d, dLim, (k, v) => { d[k] = k === 'year' ? Math.round(v) : v; if (k === 'year') d.ebitda = pathEbitda(d.year) / 1e6; renderDeal(); });
  $('#d-base').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { baseIdx = +b.dataset.i; renderDeal(); b.blur(); } });
  $('#d-reset').addEventListener('click', (e) => { Object.assign(d, DD); baseIdx = 2; showDeal(); renderDeal(); e.currentTarget.blur(); });

  /* ---------- 13 · Team, 14 · Risks ---------- */
  /* ---------- 13 · Team ---------- */
  (() => {
    const TP = O.teamProfile, founders = O.team.filter((m) => m.founder);
    $('#c-founders').innerHTML = founders.map((m, i) => `<div class="tile dark" data-t style="--d:${i * .06}s"><i class="mono"><img src="assets/team/${m.photo}" alt="${m.name}"></i><h3>${m.name}</h3><p class="role">${m.role}</p><ul class="creds">${m.creds.map(([c]) => `<li>${c}</li>`).join('')}</ul></div>`).join('');
    // one square per person: founders, senior partners, leads, then the rest of the team
    const partners = O.team.filter((m) => !m.founder && /Partner/.test(m.role)).length, leads = O.team.length - founders.length - partners;
    const groups = [['Cofounders', founders.length, 'f'], ['Senior partners', partners, 'p'], ['Leads', leads, 'l'], ['Specialists', O.headcount - O.team.length, 'r']];
    let n = 0;
    $('#c-ppl').innerHTML = groups.map(([, k, c]) => Array.from({ length: k }, () => `<i class="${c}" style="--n:${n++}"></i>`).join('')).join('');
    $('#c-wk').innerHTML = groups.map(([l, k, c]) => `<li><i class="${c}"></i>${k} ${l.toLowerCase()}</li>`).join('');
    $('#c-ex').innerHTML = TP.expertise.map((e, i) => `<li class="fade" style="--n:${i}"><i>${String(i + 1).padStart(2, '0')}</i>${e}</li>`).join('');
    const logo = (o, i) => `<li class="fade" style="--n:${i}" title="${o.work || o.name}">${o.logo ? `<img src="assets/logos/${o.logo}" alt="${o.name}"${o.h ? ` style="max-height:${o.h}px"` : ''}>` : `<b>${o.name}</b>`}</li>`;
    $('#c-dir').innerHTML = TP.directed.map(logo).join('');
    $('#c-al').innerHTML = TP.alumni.map(logo).join('');
    $('#t-hc').textContent = O.headcount; $('#t-hcs').textContent = `people, ${O.team.length} of them partners or leads`;
    // revenue per team member: 2026 revenue over the full team of employees and freelancers (headcount, C1)
    $('#t-rpp').textContent = '$' + Math.round(H[2026].revenue / O.headcount / 1000) + 'K';
    $('#t-rppl').textContent = `2026 revenue per team member, across all ${O.headcount} people including freelancers`;
    const R = TP.retention;
    $('#t-dep').textContent = `${R.departuresPerYear} a year`;
    $('#t-depl').textContent = `departure since ${R.since}, each to graduate school or a dream job (${R.example}). Ode still contracts with all of them.`;
  })();
  $('#c-risk').innerHTML = `<thead><tr><th>Consideration</th><th>Why a buyer cares</th><th>How it is addressed</th></tr></thead><tbody>${O.considerations.map((c) =>
    `<tr><td>${c.topic}</td><td>${c.why}</td><td>${br(c.framing)}${c.tbd ? `<br>${tbd(c.tbd)}` : ''}</td></tr>`).join('')}</tbody>`;

  /* ---------- Slides ---------- */
  const slides = $$('.slide'), menu = $('#menu'), navbtn = $('#navbtn'), pad = (i) => String(i + 1).padStart(2, '0');
  menu.style.setProperty('--rows', Math.ceil(slides.length / 3));
  menu.innerHTML = slides.map((s, i) => `<li><a href="#${i + 1}"><span>${pad(i)}</span>${s.getAttribute('aria-label')}</a></li>`).join('');
  const links = $$('a', menu);
  let cur = -1;
  const openMenu = (open) => { menu.classList.toggle('open', open); navbtn.setAttribute('aria-expanded', open); if (open) links[cur]?.focus(); };
  navbtn.addEventListener('click', (e) => { e.stopPropagation(); openMenu(!menu.classList.contains('open')); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#nav')) openMenu(false); });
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
    $('#nav-n').textContent = `${pad(n)} / ${slides.length}`;
    $('#nav-t').textContent = slides[n].getAttribute('aria-label');
    links.forEach((a, i) => (i === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    history.replaceState(null, '', '#' + (n + 1));
  };
  const fromHash = () => (parseInt(location.hash.slice(1), 10) || 1) - 1;
  addEventListener('hashchange', () => go(fromHash()));
  document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (a) { e.preventDefault(); go(+a.getAttribute('href').slice(1) - 1); openMenu(false); a.blur(); } });
  document.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (menu.classList.contains('open')) {
      if (e.key === 'Escape') { openMenu(false); navbtn.focus(); }
      else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const i = links.indexOf(document.activeElement); links[(i + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length].focus(); }
      return;
    }
    if (e.key === 'm' || e.key === 'M') { openMenu(true); return; }
    if (e.target.matches('input')) { if (e.key === 'Escape') e.target.blur(); return; }
    if (e.target.matches('button, a') && (e.key === ' ' || e.key === 'Enter')) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === 'f' || e.key === 'F') { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); }
  });
  document.fonts.ready.then(() => {
    showPlan(); renderPlan(); showDeal(); renderDeal(); setTier(tier);
    document.body.classList.add('ready'); go(fromHash());
  });
})();
