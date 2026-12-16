/* Every Ode figure in the deck lives here. $ millions unless noted.
   Source: "Key numbers (Dec 15, 2026 working sheet)" in the PE deal handoff note.
   NOT YET RECONCILED with the Google Sheet (1aWpDJ…OH7wZQ, gid 1228902431). */
window.ODE = {
  billings25: 4.48,
  billings26: 7.24,
  revenue26: 5.2,          // recognized, estimate
  ebitda26: 2.1,           // working assumption
  marginLow: .28, marginHigh: .31,   // historical EBITDA margin
  sold27: 6.70,
  unconfirmed27: 2.5,      // inside sold27: CDP phase 2 (1.5) and Compendium (1.0), signatures to confirm
  near27: 2.25,
  deferred: 4.43,          // AWS-program revenue deferred into 2027
  cash: 3.80,              // Dec 15, 2026
  awsShare: .45,           // of 2026 billings
  people: 24,              // including freelancers

  /* Calculator starting points. Only EBITDA comes from the note; the rest are placeholders. */
  defaults: { price: 7.5, stake: 60, ebitda: 2.1, growth: 15, rate: 25, multiple: 6, exit: 2031,
              fees: 5, bonus: 10, tax: 33, share: 50, target: 2.5 },
};
