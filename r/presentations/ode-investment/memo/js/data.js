/* Every number in the deck, and the lists the slides render. USD, whole dollars; shares as fractions.
   Source: "Ode CIM: source brief for Claude Code", December 19, 2026, section 3 (values copied exactly).
   Conflicts between sources (brief section 5) are noted inline as C1–C10. Strings starting "[TBD" render as
   visible placeholders. Do not round, fill or "improve" figures here. */
window.ODE = {
  /* 3.1 Historical revenue and EBITDA. Company dossier (Oct 2026) and internal lead accounting. */
  historicals: [
    { year: 2023, revenue: 2400000, ebitdaMarginLow: null, ebitdaMarginHigh: null, note: 'First year; profitable' },
    { year: 2024, revenue: 6430000, ebitdaMarginLow: 0.28, ebitdaMarginHigh: 0.31, ebitdaLow: 1800000, ebitdaHigh: 1990000 },
    { year: 2025, revenue: 4500000, ebitdaMarginLow: 0.28, ebitdaMarginHigh: 0.31, ebitdaLow: 1260000, ebitdaHigh: 1400000 },
    // C5: 2026 revenue shown as $7.2M "booked"; billings tracked at $7.15M; Q1 2026 plan targeted $6.4M.
    { year: 2026, revenue: 7200000, ebitdaMarginLow: 0.28, ebitdaMarginHigh: 0.31, ebitdaLow: 2020000, ebitdaHigh: 2230000, note: 'Booked; 2026 billings tracked at $7.15M' },
  ],
  debt: 0,
  outsideCapital: 0,
  // C4: use the bank balance. The budget's cash-flow tab still uses a $1M placeholder.
  cashOnHand: { amount: 4110322, asOf: '2026-12-17' },
  pnlTbd: '[TBD: audited or reviewed P&L, gross margin and adjusted EBITDA by year]',

  /* 3.2 Deal terms, as entered by the founders. */
  deal: {
    stakeSold: 0.51,
    founderRollover: 0.49,
    cashAtClose: 18200000,
    impliedEquityValue100pct: 35686275,
    useOfNewCapital: '[TBD: primary vs secondary split]',
    founderCompensation: '[TBD: step-ups tied to growth milestones]',
    leverage: '[TBD: whether the deal includes leverage]',
    exitMultiple: '[TBD]',
  },

  /* 3.3 Growth path to 2031. bookings(year) = 7.2M × (1 + g)^(year − 2026); EBITDA on path = bookings × 25%. */
  growth: {
    target: { year: 2031, ebitda: 7500000, margin: 0.25, revenue: 30000000 },
    base: { year: 2026, bookings: 7200000 },
    annualGrowth: 0.3303,
    path: [
      { year: 2026, bookings: 7200000, ebitda: null },
      { year: 2027, bookings: 9578000, ebitda: 2394000 },
      { year: 2028, bookings: 12742000, ebitda: 3185000 },
      { year: 2029, bookings: 16950000, ebitda: 4238000 },
      { year: 2030, bookings: 22549000, ebitda: 5637000 },
      { year: 2031, bookings: 30000000, ebitda: 7500000 },
    ],
  },

  /* 3.4 2027 budget, three tiers. "Ode 2027 Budget — Three Tiers" (Claude Sheets, revision 36). Target is the management case.
     C2: closed contracts ($3.865M) and deferred revenue ($3.6M) are the newer budget values; confirm they do not overlap.
     C9: the deferred-revenue tracker puts AWS revenue deferred into 2027 at $3.932M (not shown in the deck); the
     budget still assumes $3.6M. Budget values are kept here so the tiers add up. */
  budget: {
    tiers: ['Baseline', 'Target', 'Stretch'],
    bookings: [8280000, 10000000, 13000000],
    bookingsGrowthVs2026: [0.15, 0.389, 0.806],
    carriedInContracts: [3865000, 3865000, 3865000],
    deferredRevenueFrom2026: [3600000, 3600000, 3600000],
    newBookings: [4415000, 6135000, 9135000],
    newBookingsRecognized: [2649000, 3681000, 5481000],
    revenue: [10114000, 11146000, 12946000],
    backlogInto2028: [1766000, 2454000, 3654000],
    deliveryEmployees: [2640000, 2640000, 2640000],
    deliveryContractors: [2400000, 2644888, 3072019],
    grossMargin: [5074000, 5861112, 7233981],
    grossMarginPct: [0.502, 0.526, 0.559],
    overhead: [660000, 660000, 660000],
    bonusesCommissionsDraws: [1500000, 1500000, 1500000],
    growthInvestments: [585000, 768333, 1135000],
    contingency: [314250, 335661, 375351],
    totalOperatingCost: [8099250, 8548883, 9382370],
    ebitda: [2014750, 2597117, 3563630],
    ebitdaMarginPct: [0.199, 0.233, 0.275],
    ebitdaMarginBeforeBonusesDrawsPct: [0.348, 0.368, 0.391],
    vsPath: {
      bookingsGap: [-1298000, 422000, 3422000],
      ebitdaGap: [-380000, 203000, 1169000],
    },
  },
  bookingsBuild: [
    { source: 'Closed contracts carried in', values: [3865000, 3865000, 3865000] },
    { source: 'Probable pipeline ($3.2M × win rate 50/75/100%)', values: [1600000, 2400000, 3200000] },
    { source: 'Compendium (AWS Marketplace)', values: [50000, 100000, 100000] },
    { source: 'New accounts (6/8/10 × $150K)', values: [900000, 1200000, 1500000] },
    { source: 'Existing-client expansion and other (still to win)', values: [1865000, 2435000, 4335000] },
  ],
  budgetAssumptions: 'Assumes 60% of new 2027 bookings are recognized in 2027; payroll $220K a month; overhead $55K a month; contractors $200K a month at Baseline, scaling with revenue; contingency 5% of costs excluding bonuses, commissions and draws; EBITDA goal 30%.',
  growthInvestments: [
    { item: 'Rebrand: name, identity, site, trademark', annual: 225000, cost2027: 125000, tiers: [1, 1, 1], gate: 'Commit Q1; launch by end of Q2' },
    { item: 'Strategic growth officer (fractional, 1 day/wk)', annual: 60000, cost2027: 60000, tiers: [1, 1, 1], gate: 'Review at 6 months; goal $1.5M sourced bookings' },
    { item: 'Engineer 1 (from Feb)', annual: 200000, cost2027: 183333, tiers: [0, 1, 1], gate: 'Baseline: hire once new bookings pass $2M YTD' },
    { item: 'Engineer 2 (from Feb)', annual: 200000, cost2027: 183333, tiers: [0, 0, 1], gate: 'Hire once new bookings pass $4M YTD' },
    { item: 'Program and project manager (from Feb)', annual: 200000, cost2027: 183333, tiers: [0, 0, 1], gate: 'Hire once 8+ projects run at once' },
    { item: 'Events', annual: 100000, cost2027: 100000, tiers: [1, 1, 1], gate: 'Per event, with target meetings booked' },
    { item: 'Google Cloud partnership', annual: 50000, cost2027: 50000, tiers: [1, 1, 1], gate: 'Continue past Q2 only with a first opportunity' },
    { item: 'Microsoft Azure partnership', annual: 50000, cost2027: 50000, tiers: [1, 1, 1], gate: 'Continue past Q2 only with a first opportunity' },
    { item: 'Sale process: QoE, deal legal, advisers', annual: 150000, cost2027: 150000, tiers: [1, 1, 1], gate: 'Release at letter of intent' },
    { item: 'Legal: trademark, contracts, Marketplace', annual: 50000, cost2027: 50000, tiers: [1, 1, 1], gate: 'As needed' },
  ],
  growthOfficerGoal: 1500000,   // sourced bookings goal for the fractional strategic growth officer (2.8, 3.4)
  notableContract: { client: 'Free Law Project', value: 1500000, note: 'AWS-funded engagement running August 2026 to June 2027' },

  /* 3.5 Client metrics. C6: the precise dossier wording is used, not "about 67% of clients are repeat". */
  clients: {
    clientsServedSince2023: '50+',
    projectsSince2023: '100+',
    activeProjects2026: 36,
    namedClients: 55,
    repeatClients: 21,
    repeatClientsShareOfRevenue: 0.68,
    clientsWith3PlusProjects: 12,
    clientsWith3PlusProjectsShareOfRevenue: 0.54,
    medianClientGrowthVsFirstProject: 2.9,
    twoYearReturnRate2024Clients: 0.67,
    typicalContractMonths: '9–12',
    concentration2026: { top2ProjectsShare: 0.23, top8ProjectsShare: 0.50 },
    awsFundedEngagements2026: 14,
  },

  /* 3.6 Land and expand. */
  landExpand: [
    { client: 'WWF', initial: 557000, initialYear: 2023, lifetime: 1270000, growth: 2.3, projects: 9, years: '2023–2027' },
    { client: 'Jane Goodall Institute', initial: 400000, initialYear: 2026, lifetime: 1060000, growth: 2.7, projects: 6, years: '2026–2027' },
    { client: 'Carbon Mapper', initial: 210000, initialYear: 2023, lifetime: 867000, growth: 4.1, projects: 9, years: '2023–2027' },
    { client: 'ONE.org', initial: 20000, initialYear: 2026, lifetime: 382000, growth: 19, projects: 2, years: '2026' },
    { client: 'CDP', initial: 60000, initialYear: 2025, lifetime: 375000, growth: 6.3, projects: 5, years: '2025–2026' },
    { client: 'The Nature Conservancy', initial: 24500, initialYear: 2025, lifetime: 240000, growth: 9.8, projects: 3, years: '2025–2026' },
  ],

  /* 3.7 Client roster by sector. */
  roster: [
    { sector: 'Conservation and nature', clients: 'WWF, Jane Goodall Institute, National Geographic Society, The Nature Conservancy, NatureServe, The Nature Record, Monterey Bay Aquarium, Friends of the Boundary Waters, United by Nature, Trase, Robertson Foundation' },
    { sector: 'Climate and Earth observation', clients: 'Carbon Mapper, Climate TRACE, CDP, Clay, CTrees, Radiant Earth, LGND AI, Arc, Arctic Basecamp, FAIRR, Planetary Health Check, Amazon Sustainability, The YEARS Project' },
    { sector: 'Ocean', clients: 'Ocean Central (FII Institute), ORRAA (CORVI)' },
    { sector: 'Development finance and multilaterals', clients: 'IFC (World Bank Group), Asian Development Bank, UN FAO, ONE.org, Aspen Institute' },
    { sector: 'Legal, public interest and humanitarian', clients: 'Free Law Project, NDN Collective, Convoy of Hope, UnidosUS, PPSL, Office of Rep. Ro Khanna' },
    { sector: 'Media and education', clients: 'PBS, New York Public Radio, NYC School Bus Umbrella Services, The Margin, Royal Academy of Dance' },
    { sector: 'Commercial and culture', clients: 'Deloitte (Consulting; WDFW), Grateful Dead, Morphosis, BuildEngine, Sequoia (TDE), Fika' },
  ],
  rosterTbd: '[TBD: confirm each client may be named in the CIM]',

  anchors: [
    { client: 'Carbon Mapper', scope: 'From a new website to a full AI operation: public data portal on web and mobile, plume detection, AI metadata enrichment and agentic workflows, operated and maintained by Ode' },
    { client: 'WWF', scope: 'Partner across ocean, wildlife, plastics and Arctic programs, including Blue Corridors, the Webby and Anthem Gold-winning platform mapping whale migration from three decades of tracking data' },
    { client: 'Jane Goodall Institute', scope: 'Bringing 65 years of Gombe research into the AI era: a living archive, EstherAI, geospatial analysis and tools for community-led Tacare conservation' },
    { client: 'Ocean Central (FII Institute)', scope: 'Built and runs an AI-powered ocean knowledge platform, a 2026 Webby People’s Voice winner, now extended with an ecosystem evaluation tool' },
    { client: 'CDP', scope: 'Embedded with CDP’s Google Fellows program, renewed and expanded across consecutive phases' },
    { client: 'Climate TRACE', scope: 'Platform work, addenda, metadata enrichment' },
    { client: 'LGND AI', scope: 'Product build, enterprise offering, data room' },
  ],

  /* 3.8 Billings, contracted work and cash. "Picture" Google Sheet, updated Dec 17, 2026. Billings are invoiced
     amounts by month, not recognized revenue. */
  billings: {
    cash: { bank: 4110322, asOf: '2026-12-17', debt: 0 },
    monthlyBillings: {
      months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
      2025: [495160, 299568, 425492, 288274, 270885, 386027, 414780, 362891, 239727, 334699, 560535, 403504],
      2026: [162250, 318085, 402634, 234185, 231928, 243518, 295142, 411868, 806108, 2047159, 1406759, 587340],
      // C8: these monthly cells sum to $7,070,656; the sheet's total cell says $7,013,670 (the Carbon Mapper Data
      // Portal & AI Extension row's months add to $95,588 but its total says $57,353). Charts use the months;
      // text says "about $7.0M".
      '2027ScheduledSoldIn': [1125943, 1068770, 1294003, 716348, 601210, 1108460, 321873, 177210, 177210, 172210, 156210, 151210],
    },
    annualBillings: { 2025: 4481541, 2026: 7146974, '2027ScheduledSoldIn': 7013670 },
    plan2026SetInMay: { target: 6400000, planning: 5500000, floor: 4500000, actualBilled: 7146974 },
    quarterly2027ScheduledSoldIn: { Q1: 3488715, Q2: 2426018, Q3: 676293, Q4: 479630 },
    concentrationOfBillings: [
      { year: 2025, clientsBilled: 25, top1: 0.269, top1Client: 'Ocean Central', top5: 0.656, top10: 0.890 },
      { year: 2026, clientsBilled: 35, top1: 0.132, top1Client: 'Ocean Central', top5: 0.483, top10: 0.693 },
      { year: '2027 sold-in', clientsBilled: 20, top1: 0.247, top1Client: 'CDP', top5: 0.627, top10: 0.874 },
    ],
    awsFundedContracts: {
      count: 21, contractValue: 5938000, earnedThrough2026: 2006000, toRecognizeIn2027: 3932000,
      recognition2027ByMonth: { Jan: 1026521, Feb: 706021, Mar: 706021, Apr: 668521, May: 549083, Jun: 275833 },
    },
    bankPlusARProjection: {
      note: 'Sold-in work only; before estimated taxes and any new business',
      months: ['2026-12', '2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10', '2027-11', '2027-12'],
      values: [3974850, 4349793, 5028063, 5945105, 6294453, 6565663, 7342623, 7332995, 7178705, 7095415, 7007125, 6902835, 6793545],
      /* Pathways, per Dan (December 2026). Best case: all new business in discussion closes in Q1 at the high end and is
         billed evenly from bestStart to December; the sold-in line already carries payroll and overhead, so each new dollar
         adds 1 minus the budget's marginal contractor cost (contractors over revenue, Baseline to Stretch, about 24%). */
      bestStart: '2027-04',
    },
    monthlyCostBase2027: { salariesAndBenefits: 220000, otherExpensesJanAug: 100000, otherExpensesSepDec: 29000, januaryBonus: 300000, odeEuropeRange: [10000, 131000] },
    // C10: AR/AP 2027 schedules CDP phase 2 ($1.5M), Compendium ($1.0M) and Clay ($565K) as sold-in. CDP is sold-in, per Dan
    // (December 2026), so the $1.4M CDP line in "Conceptual New Business" is the same work and is not counted here.
    // Whether Compendium and Clay are signed is still [TBD].
    // Added per Dan (December 2026): The Nature Conservancy ($1.2M) and PSE Healthy Energy, a 4–8 month partnership whose
    // engineering and project management costs range from $200K (discovery and one pilot) to $800K (discovery, two pilots
    // and two proofs of concept). A [low, high] pair is a range; the total is shown as a range too.
    newBusinessInDiscussion: { items: { 'The Nature Conservancy': 1200000, 'PSE Healthy Energy': [200000, 800000], 'United by Nature': 500000, 'Carbon Mapper': 200000, WWF: 150000 } },
  },
  topClients: {
    2025: [['Ocean Central', 1206470], ['LGND AI', 543812], ['MPS', 470000], ['Sound Future', 361129], ['Sequoia (TDE)', 360000], ['WWF', 354441], ['United by Nature', 220800], ['CDP', 205000]],
    2026: [['Ocean Central', 943274], ['Free Law Project', 900000], ['Jane Goodall Institute', 660000], ['Convoy of Hope', 500000], ['Carbon Mapper', 447332], ['ONE.org', 407112], ['WWF', 306062], ['ADB', 283600]],
    '2027 sold-in': [['CDP', 1730000], ['Compendium', 1000000], ['Free Law Project', 600000], ['Clay', 565000], ['UnidosUS', 500000], ['Arc', 419150], ['Jane Goodall Institute', 400000], ['National Geographic', 367500]],
  },
  awsContracts: [
    { project: 'Free Law Project', value: 1500000, earned: 675000, in2027: 825000, period: 'Aug 2026–Jun 2027' },
    { project: 'Convoy of Hope', value: 500000, earned: 75000, in2027: 425000, period: 'Oct 2026–Jun 2027' },
    { project: 'UnidosUS', value: 500000, earned: 0, in2027: 500000, period: 'Dec 2026–May 2027' },
    { project: 'National Geographic', value: 490000, earned: 12250, in2027: 477750, period: 'Nov 2026–Apr 2027' },
    { project: 'PBS', value: 450000, earned: 45000, in2027: 405000, period: 'Dec 2026–Jun 2027' },
    { project: 'Fika', value: 320000, earned: 0, in2027: 320000, period: 'Jan–May 2027' },
    { project: 'RAD (Banesh Studio)', value: 250000, earned: 137500, in2027: 112500, period: 'Oct 2026–Mar 2027' },
    { project: 'ADB (buildings)', value: 223000, earned: 167250, in2027: 55750, period: 'Sep 2026–Jan 2027' },
    { project: 'JGI (Tacare)', value: 200000, earned: 10000, in2027: 190000, period: 'Nov 2026–Jun 2027' },
    { project: 'JGI Living Archive', value: 200000, earned: 0, in2027: 200000, period: 'Nov 2026–Mar 2027' },
    { project: 'Clay, IFC (World Bank), NYPR, EstherAI, NatureServe, JGI Geospatial, TNC Segmentation, NYC School Bus Umbrella, NDN Collective (each $125,000)', short: 'Nine at $125K each', value: 1125000, earned: 762500, in2027: 362500, period: 'Sep 2026–Feb 2027' },
    { project: 'ADB (evals), TNC Stormwater (each $90,000)', short: 'ADB evals, TNC Stormwater', value: 180000, earned: 121500, in2027: 58500, period: 'Sep 2026–Jan 2027' },
  ],
  compendiumAwsFunding: 1000000,

  /* Awards, verified on public winner pages December 2026 (src). Replaces the brief's 3.9, which had Ocean Central as a
     Webby (it won the People's Voice, the public vote). ADCE Bronze confirmed December 21, 2026 in the ADCE 2026 winners
     showcase (entry ADCE26_IN012B, Interactive & Mobile: Creative Data), credited to Related Stories + Ode + Huncwot / Warsaw.
     The same project was also shortlisted (ADCE's nearest equivalent to an honorable mention) in Interactive & Mobile:
     Interactive Design (entry ADCE26_IN027M). A shortlist is not an award, so it is not counted as one.
     ode: credited to Ode. lineage: Huncwot, the Warsaw studio whose principals co-lead Ode Europe (not Ode projects).
     individuals: team members before or outside Ode. lineage and individuals are kept for reference but not shown. */
  awards: {
    ode: [
      { year: 2026, body: 'Webby Awards', level: 'Webby Winner', category: 'Best Data Visualization', project: 'Blue Corridors', client: 'WWF', src: 'https://winners.webbyawards.com/2026/websites-and-mobile-sites/features-design/best-data-visualization/364937/wwf--blue-corridors' },
      { year: 2026, body: 'Webby Awards', level: 'People’s Voice', category: 'Sustainability & Environment', project: 'Ocean Central', client: 'Wave / FII Institute', src: 'https://winners.webbyawards.com/2026/websites-and-mobile-sites/general-desktop-mobile-sites/sustainability-environment/379652/ocean-central' },
      { year: 2026, body: 'ADCE Awards (35th)', level: 'Bronze', category: 'Creative Data', project: 'Blue Corridors', entry: 'Protecting Blue Corridors', credit: 'with Related Stories and Huncwot', client: 'WWF', src: 'https://www.oneclub.org/adceurope/showcase/2026/-item/67112' },
      { year: 2026, body: 'ADCE Awards (35th)', level: 'Shortlist', category: 'Interactive Design', project: 'Blue Corridors', entry: 'Protecting Blue Corridors', credit: 'with Related Stories and Huncwot', client: 'WWF', src: 'https://www.oneclub.org/adceurope/showcase/2026/-item/67127' },
      { year: 2026, body: 'Anthem Awards', level: 'Silver', category: 'Community Engagement', project: 'The Nature Record', client: 'The Nature Record', src: 'https://www.anthemawards.com/winners/list/entry/ode-the-nature-record-734862/' },
      { year: 2026, body: 'Anthem Awards', level: 'Silver', category: 'Research Projects or Publications', project: 'The Nature Record', client: 'The Nature Record', src: 'https://www.anthemawards.com/winners/list/entry/ode-the-nature-record-734861/' },
      { year: 2025, body: 'Anthem Awards', level: 'Gold', category: 'Best Use of Data', project: 'Blue Corridors', client: 'WWF', src: 'https://www.anthemawards.com/winners/list/entry/ode-blue-corridors-wwf-609754/' },
      { year: 2025, body: 'Anthem Awards', level: 'Silver', category: 'Digital & Innovative Experiences', project: 'Blue Corridors', client: 'WWF', src: 'https://www.anthemawards.com/winners/list/entry/ode-blue-corridors-wwf-609754/' },
      { year: 2025, body: 'Anthem Awards', level: 'Silver', category: 'Special Projects', project: 'Blue Corridors', client: 'WWF', src: 'https://www.anthemawards.com/winners/list/entry/ode-blue-corridors-wwf-616835/' },
      { year: 2025, body: 'Anthem Awards', level: 'Silver', category: 'Innovation', project: 'Coastal Risk Index', client: 'ORRAA', src: 'https://www.anthemawards.com/winners/list/entry/ode-coastal-risk-index-624318/' },
      { year: 2025, body: 'Awwwards', level: 'Honorable Mention', category: '', project: 'Surf & Turf', client: 'Sound Future', src: 'https://www.awwwards.com/ode/' },
      { year: 2024, body: 'Webby Awards', level: 'Webby Winner', category: 'Sustainability & Environment', project: 'Oceans Futures', client: 'WWF', src: 'https://winners.webbyawards.com/2024/websites-and-mobile-sites/general-desktop-mobile-sites/sustainability-environment/287895/oceans-futures-wwf' },
      { year: 2024, body: 'Webby Awards', level: 'People’s Voice', category: 'Sustainability & Environment', project: 'Oceans Futures', client: 'WWF', src: 'https://winners.webbyawards.com/2024/websites-and-mobile-sites/general-desktop-mobile-sites/sustainability-environment/287895/oceans-futures-wwf' },
      { year: 2024, body: 'Anthem Awards', level: 'Silver', category: 'Best Use of AI', project: 'Clay, AI for Earth', client: 'Clay', src: 'https://www.anthemawards.com/winners/list/entry/ode-clay-ai-for-earth-527182/' },
      { year: 2024, body: 'Awwwards', level: 'Honorable Mention', category: '', project: 'Climate TRACE', client: 'Climate TRACE', src: 'https://www.awwwards.com/ode/' },
      { year: 2024, body: 'Awwwards', level: 'Honorable Mention', category: '', project: 'Oceans Futures', client: 'WWF', src: 'https://www.awwwards.com/sites/wwf-oceans-futures' },
    ],
    lineage: [
      { year: 2025, body: 'Webby Awards', level: 'Webby Winner, plus Honoree (Activism)', project: 'Elders Project', client: 'Baldwin for the Arts / Columbia Incite', src: 'https://winners.webbyawards.com/2025/websites-and-mobile-sites/general-desktop-mobile-sites/diversity-equity-inclusion-belonging/323697/elders-project' },
      { year: 2020, body: 'Webby Awards', level: 'Webby Winner, Cultural Institution', project: 'Harvard Film Archive', client: 'Harvard Film Archive', src: 'https://en.wikipedia.org/wiki/2020_Webby_Awards (secondary)' },
      { year: 2015, body: 'Awwwards', level: 'Site of the Day', project: 'Huncwot studio site', client: 'Huncwot', src: 'https://www.awwwards.com/sites/huncwot' },
    ],
    lineageTbd: '[TBD: verify Huncwot’s reported Cannes Lions Gold, European Design Awards, Lovies and FWAs (self-reported)]',
    individuals: [
      { person: 'Dan Hammer', award: 'Pritzker Emerging Environmental Genius Award, inaugural winner', year: 2017, src: 'https://www.ioes.ucla.edu/article/dan-hammer-wins-inaugural-pritzker-award/' },
      { person: 'Dan Hammer', award: 'Mark Bingham Award, UC Berkeley young alumni', year: 2019, src: 'https://awards.berkeley.edu/achievement-awards/mark-bingham/recipients' },
      { person: 'Dan Hammer', award: 'Presidential Innovation Fellow, assigned to NASA', year: 2014, src: 'https://presidentialinnovationfellows.gov/fellows/dan-hammer' },
      { person: 'Dan Hammer', award: 'Thomas J. Watson Fellowship', year: 2007, src: 'https://swarthmore.edu/node/105129' },
      { person: 'Arek Romański and Łukasz Knasiecki', award: 'Webby Winner, Elders Project (Huncwot); now co-lead Ode Europe', year: 2025, src: 'https://winners.webbyawards.com/2025/websites-and-mobile-sites/general-desktop-mobile-sites/diversity-equity-inclusion-belonging/323697/elders-project' },
      { person: 'Mason Grimshaw', award: 'MIT Solve finalist, Indigenous Communities Fellowship', year: 2021, src: 'https://solve.mit.edu/solutions/36679' },
    ],
  },

  /* 2.9 Team. C1: headcount 22 per Dan (CIM, Dec 2026); the dossier said 9 full-time + 15+ senior contractors (Oct 2026).
     C3: Stephen = Managing Director (CIM); Dan = Cofounder, per Dan (December 2026). Headshots in assets/team are engraved portraits made from photos (Stephen: ode.partners/en/team; Dan: danham.me/r/headshots/profile_color.jpg). */
  headcount: 22,
  headcountTbd: '[TBD: confirm split of employees vs contractors]',
  titlesTbd: '[TBD: Dan to confirm titles]',
  /* creds: leadership and pedigree, not responsibilities. "brief" = the CIM source brief; other entries are public
     sources found December 2026 (src). "medium" = seen only in a search snippet or self-reported; confirm before sharing. */
  /* Team attributes for the team slide. Supplied by Dan (December 2026) unless a src is given; not yet checked
     against public sources. Logos in assets/logos come from Wikimedia Commons; they are trademarks of their owners. */
  teamProfile: {
    expertise: ['Product strategy', 'Design and art direction', 'Data visualization', 'AI and data science', 'Geospatial and Earth observation',
      'Software engineering', 'Climate and development economics', 'Management consulting'],
    // h = display height in px for square or compact marks, so all logos read at a similar weight
    // Earlier roles in which team members led technical and art direction (highest-profile subset of Dan's list)
    directed: [
      { name: 'LEGO', logo: 'lego.svg', h: 36, work: 'LEGO Clikits website' },
      { name: 'Bloomberg', logo: 'bloomberg.svg', work: 'Bloomberg.com corporate website' },
      { name: 'Smithsonian', logo: 'smithsonian.svg', h: 34, work: 'National Museum of Natural History' },
      { name: 'PepsiCo', logo: 'pepsico.svg', h: 28 },
      { name: 'NFL', logo: 'nfl.svg', h: 40 },
      { name: 'Bank of America', logo: 'bofa.svg', h: 26 },
      { name: 'MTV', logo: 'mtv.svg', h: 32, work: 'Viacom: The N, MTV Networks' },
      { name: 'The Atlantic', logo: 'atlantic.svg', work: 'Atlantic Media: The Atlantic, National Journal' },
    ],
    // not shown: team awards before Ode, kept for reference (the recognition slide lists Ode's own awards)
    priorAwards: [
      { body: 'Cannes Lions', level: 'Gold Lion' },
      { body: 'Malofiej', level: 'Gold, infographics' },
      { body: 'Emmy-winning game', level: 'ABC’s Celebrity Mole, 2004' },
    ],
    alumni: [
      { name: 'The White House', logo: 'whitehouse.svg', h: 36 },
      { name: 'McKinsey & Company', logo: 'mckinsey.svg' },
      { name: 'UC Berkeley', logo: 'berkeley.svg', h: 30 },
      { name: 'World Resources Institute', logo: 'wri.svg', h: 32 },
      { name: 'National Geographic', logo: 'natgeo.svg', h: 30 },
      { name: 'NASA', logo: 'nasa.svg', h: 34 },
      { name: 'Google X' },
      { name: 'MIT', logo: 'mit.svg', h: 26 },
    ],
    /* Retention, per Dan (December 2026): one person has left each year since 2024, to graduate school or a dream job
       (head of analysis for the Orlando Magic); Ode still contracts with them. */
    retention: { departuresPerYear: 1, since: 2024, example: 'head of analysis, Orlando Magic' },
  },
  team: [
    { name: 'Stephen Downs', role: 'Cofounder, Managing Director', founder: true, photo: 'stephen.png', creds: [
      ['25+ years in creative communications, data storytelling and digital product', 'brief'],
      ['Led digital product teams for Pepsi, J&J, Citigroup and the NFL', 'https://ode.partners/en/team'],
      ['Directed digital strategy for DHS, CFR and the University of California', 'https://ode.partners/en/team'] ] },
    { name: 'Dr. Dan Hammer', role: 'Cofounder', founder: true, photo: 'dan.png', creds: [
      ['Senior Policy Advisor to the US CTO, Obama White House', 'https://www.ioes.ucla.edu/article/dan-hammer-wins-inaugural-pritzker-award/'],
      ['Inaugural Pritzker Emerging Environmental Genius Award, 2017', 'https://news.berkeley.edu/2017/11/15/doctoral-student-wins-pritzker-emerging-environmental-genius-award'],
      ['PhD, Environmental Economics, UC Berkeley; National Geographic Fellow', 'https://www.ioes.ucla.edu/person/dan-hammer/'] ] },
    { name: 'Avery Cohn', role: 'Senior Partner', creds: [
      ['Founded and led the food and agriculture program, ClimateWorks Foundation', 'https://www.aspendigital.org/person/avery-cohn/'],
      ['Co-lead, Clay: AI for Earth (Renaissance Philanthropy)', 'https://www.aspendigital.org/person/avery-cohn/'],
      ['Former professor, Tufts University', 'https://archives.greenairnews.com/www.climateworks.org/people/avery-cohn/index.html'],
      ['PhD, UC Berkeley; MA, Yale School of Forestry', 'https://archives.greenairnews.com/www.climateworks.org/people/avery-cohn/index.html'] ] },
    { name: 'Shally Venugopal', role: 'Senior Partner', creds: [
      ['Former Partner, McKinsey & Company', 'https://ode.partners/en/team'],
      ['Led Vivid Economics’ North America office', 'https://www.greenbiz.com/shally-venugopal (medium)'],
      ['Led private-sector climate finance, World Resources Institute', 'https://www.greenbiz.com/shally-venugopal (medium)'],
      ['BS Economics, Wharton; began at Morgan Stanley', 'https://theorg.com/org/mckinsey/org-chart/shally-venugopal (medium); https://ode.partners/en/team'] ] },
    { name: 'CC Huang', role: 'Product Strategist', creds: [], tbd: '[TBD: credentials]' },
    { name: 'Mason Grimshaw', role: 'AI and Data Science Lead', creds: [
      ['BS and Master of Business Analytics, MIT', 'https://mitsloan.mit.edu/undergrad/mason-grimshaw-class-2018'],
      ['Cofounder, Lakota AI Code Camp', 'https://www.ioes.ucla.edu/person/mason-grimshaw'],
      ['Vice President, IndigiGenius', 'https://www.ioes.ucla.edu/person/mason-grimshaw'],
      ['Former data science and product, Earth Genome', 'https://macegrim.github.io/experience (medium)'] ] },
    { name: 'Ramya Mahalingam', role: 'Product Lead', creds: [
      ['Former Associate Partner, McKinsey & Company', 'https://fitc.ca/speaker/ramya-mahalingam'],
      ['Led McKinseyIn, McKinsey’s accelerator for underrepresented founders', 'https://theorg.com/org/mckinsey/org-chart/ramya-mahalingam (medium)'],
      ['Former service designer, Fjord (Accenture)', 'https://theorg.com/org/mckinsey/org-chart/ramya-mahalingam (medium)'],
      ['BS Mechanical Engineering, Brown University', 'https://theorg.com/org/mckinsey/org-chart/ramya-mahalingam (medium)'] ] },
    { name: 'Alex Safchuk', role: 'Design Lead', creds: [['Former design lead, Huge', 'brief']], tbd: '[TBD: more credentials]' },
    { name: 'Megan Ahearn', role: 'Head of Operations', creds: [['Former product team lead, Huge', 'brief']], tbd: '[TBD: more credentials]' },
  ],

  /* 2.10 Key considerations and mitigants. */
  considerations: [
    { topic: 'Trademark dispute over “Ode”', why: 'A well-funded party (a 2026 joint venture of Anthropic, Blackstone and Hellman & Friedman) uses the same name', framing: 'A rebrand to a name Ode owns outright is budgeted ($225K), committed in Q1 2027 and launched by end of Q2, before buyer conversations.', tbd: '[TBD: counsel’s summary for disclosure]' },
    { topic: 'Founder dependence', why: 'Founders lead sales', framing: 'Founders roll 49%; a senior partner layer already leads accounts; the plan funds a growth officer.' },
    { topic: 'Services model', why: 'Project revenue is lumpier than software', framing: 'Repeat-client economics, recurring maintenance, Compendium.' },
    { topic: 'Client concentration', why: 'Top clients are a large share', framing: 'Falling: top client 27% of billings in 2025 → 13% in 2026; top five 66% → 48%. Sold-in 2027 work is more concentrated (CDP 25%) but will dilute as new business closes.' },
    { topic: 'Public benefit structure', why: 'Some funds see mission obligations as a constraint', framing: 'A talent and client moat; target impact-oriented funds.', tbd: '[TBD: how PB LLC terms carry through a sale]' },
    { topic: 'Nonprofit and grant-funded clients', why: 'Budgets follow philanthropic and policy cycles', framing: 'The 2025 dip and 2026 recovery show resilience; commercial and multilateral work is growing.' },
    { topic: '2027 margin dip', why: 'Historical margin is 28–31%; the 2027 budget shows 19.9–27.5%', framing: 'Margin is after $1.5M of bonuses, commissions and partner draws and $0.6–1.1M of growth investments; before bonuses, commissions and draws it is 34.8–39.1%.' },
  ],
};
