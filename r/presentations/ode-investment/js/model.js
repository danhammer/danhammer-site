/* Deal model. Pure functions, $ millions, percentages as whole numbers.
   - Price is what the buyer pays for its stake. All of it goes to the founders (no new money into Ode).
   - The deal closes at the end of 2026. The buyer receives its share of each year's EBITDA at year end
     from 2027, then sells its stake at the end of the exit year for multiple x that year's EBITDA.
   - No debt, company-level tax, capex or working capital. */
window.Model = (() => {
  const BASE = 2026;
  const flows = (d, growth = d.growth) => {
    const out = [];
    for (let y = BASE + 1; y <= d.exit; y++) {
      const ebitda = d.ebitda * Math.pow(1 + growth / 100, y - BASE);
      const share = ebitda * d.stake / 100;
      out.push({ year: y, t: y - BASE, ebitda, share, sale: y === d.exit ? share * d.multiple : 0 });
    }
    return out;
  };
  const pv = (fs, rate) => fs.reduce((s, f) => s + (f.share + f.sale) / Math.pow(1 + rate / 100, f.t), 0);
  // f must change sign once between lo and hi; returns null when it does not
  const bisect = (f, lo, hi) => {
    const a = f(lo);
    if (a * f(hi) > 0) return null;
    for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (f(m) * a > 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  };
  const requiredGrowth = (d) => bisect((g) => pv(flows(d, g), d.rate) - d.price, -95, 400);
  const buyer = (d) => {
    const fs = flows(d);
    const value = pv(fs, d.rate);
    let cum = 0, breakEven = null;
    const path = fs.map((f) => {
      cum += f.share / Math.pow(1 + d.rate / 100, f.t);
      if (breakEven === null && cum >= d.price) breakEven = f.year;
      return { ...f, earned: cum, salePV: f.sale / Math.pow(1 + d.rate / 100, f.t) };
    });
    return {
      path, value, npv: value - d.price, breakEven,
      irr: bisect((r) => pv(fs, r) - d.price, -95, 2000),
      moic: fs.reduce((s, f) => s + f.share + f.sale, 0) / d.price,
      growthNeeded: requiredGrowth(d),
    };
  };
  const keep = (d) => (1 - d.fees / 100) * (1 - d.bonus / 100) * (1 - d.tax / 100) * d.share / 100;
  const founders = (d) => {
    const fees = d.price * d.fees / 100;
    const bonus = (d.price - fees) * d.bonus / 100;
    const gain = d.price - fees - bonus;
    const tax = gain * d.tax / 100;
    const net = gain - tax;
    const last = flows(d).pop();
    return { fees, bonus, tax, net, each: net * d.share / 100, priceForTarget: keep(d) > 0 ? d.target / keep(d) : null,
      kept: last.ebitda * d.multiple * (1 - d.stake / 100) * d.share / 100 };
  };
  return { flows, pv, buyer, founders, requiredGrowth };
})();
