/* Tiling illustrations: MajorTOM (fixed grid) vs Strabo (multi-scale, like a tile server).

   Both panels show the same scene, about 40 km across (840 px = 40 km), and cycle
   through three features of very different size. MajorTOM can only answer with its
   fixed ~10.7 km tiles; Strabo refines a quadtree until tiles match the feature.

   MajorTOM: anchor points every 10 km (210 px); Sentinel-2 samples are 1,068 px
   at 10 m (~10.7 km, 224 px), so neighbours overlap slightly. Each latitude row
   computes its own longitudes, so columns don't line up from row to row.
   Each .tiling container on any slide holds one pair (svg.tiles-mt, svg.tiles-st, and [data-stat] pills) and
   runs its own copy, so the pair can be reused at a smaller size elsewhere in the deck.          */
document.querySelectorAll('.tiling').forEach((box) => {
  const ns = 'http://www.w3.org/2000/svg';
  const mt = box.querySelector('.tiles-mt');
  const st = box.querySelector('.tiles-st');
  if (!mt || !st) return;
  const slide = mt.closest('.slide');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const W = 840, H = 480, PX_PER_KM = 21;
  const targets = [
    { x: 420, y: 206, r: 26, name: 'A facility', km: '2 km' },
    { x: 690, y: 372, r: 74, name: 'A block of fields', km: '7 km' },
    { x: 380, y: 360, r: 205, name: 'A river corridor', km: '20 km' },
  ];

  const mk = (tag, attrs, parent) => {
    const n = document.createElementNS(ns, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const hits = (x, y, s, t) => {
    const cx = Math.max(x, Math.min(t.x, x + s)), cy = Math.max(y, Math.min(t.y, y + s));
    return (cx - t.x) ** 2 + (cy - t.y) ** 2 <= t.r ** 2;
  };
  const kmOf = (px) => { const k = px / PX_PER_KM; return k >= 10 ? `${Math.round(k)} km` : `${k.toFixed(1)} km`; };

  const setup = (svg) => {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    mk('image', { href: 'assets/img/tiles-base.jpg', x: 0, y: 0, width: W, height: W * 820 / 980, preserveAspectRatio: 'none' }, svg);
    mk('rect', { x: 0, y: 0, width: W, height: H, fill: 'rgba(8,12,18,.28)' }, svg);
    const layer = mk('g', {}, svg);
    const ring = mk('circle', { class: 'tgt', r: 10, cx: 0, cy: 0 }, svg);
    const lab = mk('text', { class: 'tgt-lab', x: 0, y: 0 }, svg);
    return { layer, ring, lab };
  };
  const MT = setup(mt), ST = setup(st);

  /* ----- MajorTOM: fixed grid, built once ----- */
  const SP = 210, TS = 224, rowOff = [30, 142, 76, 188];
  const mtTiles = [];
  for (let r = 0; r < 4; r++) {
    for (let x = rowOff[r] - SP; x < W; x += SP) {
      const y = 12 + r * SP - 70;
      const g = mk('rect', { class: 'tile mt', x, y, width: TS, height: TS, style: `--i:${mtTiles.length}` }, MT.layer);
      mtTiles.push({ x, y, el: g });
    }
  }

  /* ----- Strabo: quadtree refined to the feature's scale ----- */
  const quad = (t) => {
    const leaves = [];
    const rec = (x, y, s, d) => {
      if (x >= W || y >= H) return;
      const inT = hits(x, y, s, t);
      const split = d < 1 || (inT && s > t.r * 2.2 && d < 5);
      if (split) { const h = s / 2; rec(x, y, h, d + 1); rec(x + h, y, h, d + 1); rec(x, y + h, h, d + 1); rec(x + h, y + h, h, d + 1); }
      else leaves.push({ x, y, s, d, hit: inT });
    };
    rec(0, 0, W, 0);
    return leaves;
  };

  const place = (P, t) => {
    P.ring.setAttribute('cx', t.x); P.ring.setAttribute('cy', t.y); P.ring.setAttribute('r', t.r);
    const above = t.y - t.r > 40;
    P.lab.setAttribute('x', Math.min(W - 12, Math.max(12, t.x)));
    P.lab.setAttribute('y', above ? t.y - t.r - 14 : t.y + t.r + 28);
    P.lab.setAttribute('text-anchor', t.x < 120 ? 'start' : t.x > W - 120 ? 'end' : 'middle');
    P.lab.textContent = `${t.name} · ${t.km}`;
  };

  const out = (k, html) => { const el = box.querySelector(`[data-stat="${k}"]`); if (el) el.innerHTML = html; };

  const show = (i) => {
    const t = targets[i];
    // MajorTOM
    place(MT, t);
    let n = 0;
    mtTiles.forEach((m) => { const h = hits(m.x, m.y, TS, t); m.el.classList.toggle('hit', h); if (h) n++; });
    const cover = (Math.PI * t.r * t.r) / (n * TS * TS);
    out('mt', `<b>${n}</b> tile${n > 1 ? 's' : ''} at a fixed 10.7 km · feature fills ${Math.max(1, Math.round(cover * 100))}% of them`);
    // Strabo
    place(ST, t);
    ST.layer.textContent = '';
    const leaves = quad(t);
    const hit = leaves.filter((l) => l.hit);
    const size = Math.min(...hit.map((l) => l.s));
    leaves.forEach((l, k) => mk('rect', { class: `tile st${l.hit ? ' hit' : ''}`, x: l.x, y: l.y, width: l.s, height: l.s, style: `--i:${l.hit ? k % 12 : 0}` }, ST.layer));
    out('st', `<b>${hit.length}</b> tile${hit.length > 1 ? 's' : ''} at the ${kmOf(size)} level · chosen to fit the feature`);
  };

  let i = 0;
  show(0);
  if (reduce) return;
  setInterval(() => {
    if (!slide.classList.contains('is-active') || document.body.classList.contains('is-overview')) return;
    i = (i + 1) % targets.length;
    show(i);
  }, 3600);
});
