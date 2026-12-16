/* =====================================================================
   BUILD IT FOR THEM  —  Game Engine
   A 30-minute classroom product development game
   ASU Technological Entrepreneurship and Management (TEM)

   Single source of truth for all game content and math. Loaded by
   index.html (student phones), host.html (teacher screen) and
   simulate.js (balance testing in Node), so they can never drift apart.

   THE LESSON THE MATH IS BUILT AROUND
   Every team builds the same product (a smart wearable band) from the
   same feature menu, for one of three customers. Through rounds 1-4 the
   class leaderboard shows INVESTOR BUZZ, which rewards flashy features,
   premium prices and demos. On launch day it switches to CUSTOMER
   ADOPTION, which rewards fitting the customer's real needs at a price
   they will pay. Teams that listened usually jump ahead of the teams
   that stuffed their band, and the room sees it happen.
   ===================================================================== */

(function (root) {
  'use strict';

  // ---------------------------------------------------------------
  // TUNING
  // ---------------------------------------------------------------
  const CONFIG = {
    BUILD_POINTS: 12,          // feature budget in round 3
    TEST_POINTS: 10,           // budget after testing with the customer (a week spent testing)
    EXTRA_POINTS: 14,          // budget after "keep building"
    PRICES: [49, 99, 179, 299],
    UNIT_BASE: 25,             // $ fixed cost per band
    UNIT_PER_POINT: 9,         // $ per build point of features
    PRICE_FACTOR: [1, 0.55, 0.25, 0.1],   // by tiers above what the customer will pay
    LOSS_FACTOR: 0.6,          // selling below unit cost
    BUZZ_SCALE: 10,            // buzz points shown x10 so it looks like a score
    DEMO_BUZZ: 25,
    PRICE_BUZZ: 5,             // investors like premium pricing: per price tier
    BONUS: { goodQuestion: 40, strongProblem: 60, tested: 80 },
    BUZZ_IN_ADOPTION: 1        // each buzz point (unscaled) adds this many adoption points
  };

  // ---------------------------------------------------------------
  // FEATURE MENU (shared by every team)
  // ---------------------------------------------------------------
  const FEATURES = [
    { id: 'touch',    name: 'Color touchscreen',          cost: 3, buzz: 9, flashy: true },
    { id: 'camera',   name: 'Built-in camera',            cost: 3, buzz: 8, flashy: true },
    { id: 'voice',    name: 'Voice assistant',            cost: 3, buzz: 8, flashy: true },
    { id: 'gps',      name: 'GPS maps',                   cost: 3, buzz: 7, flashy: true },
    { id: 'social',   name: 'Social sharing',             cost: 2, buzz: 6, flashy: true },
    { id: 'games',    name: 'Games and custom faces',     cost: 2, buzz: 6, flashy: true },
    { id: 'titanium', name: 'Premium titanium case',      cost: 2, buzz: 6, flashy: true },
    { id: 'fitness',  name: 'Fitness and step tracking',  cost: 2, buzz: 5 },
    { id: 'cell',     name: 'Works without a phone',      cost: 2, buzz: 4 },
    { id: 'heat',     name: 'Heat and hydration alerts',  cost: 2, buzz: 3 },
    { id: 'call',     name: 'One-touch family call',      cost: 2, buzz: 3 },
    { id: 'battery',  name: 'Week-long battery',          cost: 2, buzz: 2 },
    { id: 'style',    name: 'Colors and style options',   cost: 1, buzz: 3 },
    { id: 'breaks',   name: 'Water and break reminders',  cost: 1, buzz: 2 },
    { id: 'button',   name: 'Big glove-friendly button',  cost: 1, buzz: 1 },
    { id: 'meds',     name: 'Medication reminders',       cost: 1, buzz: 1 },
    { id: 'bigtext',  name: 'Extra-large text',           cost: 1, buzz: 1 },
    { id: 'rugged',   name: 'Drop-proof rugged case',     cost: 1, buzz: 1 },
    { id: 'sealed',   name: 'Sealed, wipe-clean design',  cost: 1, buzz: 1 }
  ];
  const F = {};
  FEATURES.forEach(f => { F[f.id] = f; });

  // ---------------------------------------------------------------
  // CUSTOMERS
  //   fit: points each feature earns with this customer (missing = 0)
  //   wtp: the most this customer (or whoever pays) will spend
  //   react: one line per feature for the launch-day reaction
  // ---------------------------------------------------------------
  const CUSTOMERS = {
    maya: {
      id: 'maya', name: 'Maya', age: 34, emoji: '🩺',
      role: 'ER night-shift nurse',
      blurb: 'Works 12-hour night shifts in a busy Phoenix emergency room. Wears gloves most of the shift and washes her hands dozens of times.',
      says: '"Something to help me get through 12-hour shifts."',
      wtp: 179, payer: 'Her hospital wellness program pays up to $179.',
      fit: { button: 3, sealed: 3, breaks: 3, battery: 2, heat: 1, rugged: 1, bigtext: 1,
             touch: -2, camera: -3, voice: -1, games: -1, social: -1 },
      react: {
        button: 'A button I can press with gloves on. Finally.',
        sealed: 'I can wipe it down between patients. That matters.',
        breaks: 'It reminded me to drink water at 3 a.m. I needed that.',
        battery: 'It lasts my whole shift and then some.',
        touch: 'The touchscreen does not work with gloves on.',
        camera: 'A camera? Those are not allowed near patients.',
        voice: 'Talking to my wrist in a trauma bay? No.',
        games: 'I do not have time for games at work.',
        social: 'Why would I post from the ER?'
      }
    },
    ray: {
      id: 'ray', name: 'Ray', age: 78, emoji: '🧓',
      role: 'Retired, lives alone in Mesa',
      blurb: 'A retired machinist who lives on his own. His daughter worries about him, especially in the summer heat.',
      says: '"I don\'t need anything. I\'m fine."',
      wtp: 179, payer: 'His daughter will pay up to $179.',
      fit: { meds: 3, call: 3, bigtext: 3, battery: 3, style: 1, button: 1, heat: 1, cell: 1,
             touch: -2, gps: -1, voice: -1, fitness: -1, social: -1, games: -1, camera: -1 },
      react: {
        meds: 'It reminds me about my pills. My daughter stopped nagging.',
        call: 'One button and I am talking to my daughter. That is all I wanted.',
        bigtext: 'I can read it without my glasses.',
        battery: 'I charge it on Sundays. That is it.',
        style: 'It looks like a regular watch, not a hospital bracelet.',
        touch: 'Too many swipes. I keep ending up in the wrong menu.',
        gps: 'Why does it need a map? I know where I live.',
        voice: 'It keeps talking back to me when I talk to the TV.',
        social: 'Share what, with whom?',
        games: 'Games? I am 78.'
      }
    },
    jordan: {
      id: 'jordan', name: 'Jordan', age: 13, emoji: '⚽',
      role: 'Club soccer player in Phoenix',
      blurb: 'Plays club soccer year-round, including summer practices in 110-degree heat. Phones are not allowed on the field.',
      says: '"Make it look sick."',
      wtp: 99, payer: 'Jordan\'s parents will pay up to $99.',
      fit: { heat: 3, rugged: 3, cell: 2, style: 2, fitness: 1, battery: 1, call: 1, breaks: 1,
             titanium: -2, camera: -1, voice: -1, bigtext: -1 },
      react: {
        heat: 'It buzzed when I was overheating at practice. Coach saw it too.',
        rugged: 'I dropped it on the field three times. Still works.',
        cell: 'Works on the field without my phone. That is huge.',
        style: 'It actually looks cool. My teammates want one.',
        fitness: 'I like seeing my sprint count.',
        titanium: 'My parents said it costs too much for something I will lose.',
        camera: 'Cameras are banned at school, so it stays in my bag.',
        voice: 'Nobody talks to their watch at practice.',
        bigtext: 'The giant text looks like my grandpa\'s phone.'
      }
    }
  };
  const CUSTOMER_IDS = ['maya', 'ray', 'jordan'];

  // ---------------------------------------------------------------
  // ROUND 1: INTERVIEW QUESTIONS (pick 3 of 6)
  //   good questions ask about real past behavior; they reveal needs.
  //   leading questions get a polite yes that points the wrong way.
  // ---------------------------------------------------------------
  const QUESTIONS = [
    { id: 'day',   good: true,  text: 'Walk me through a typical day.' },
    { id: 'want',  good: false, text: 'What features do you want in a smart band?' },
    { id: 'last',  good: true,  text: 'Tell me about the last time something went wrong.' },
    { id: 'buy',   good: false, text: 'Would you buy a band with GPS and a camera?' },
    { id: 'tried', good: true,  text: 'What have you tried already, and why didn\'t it work?' },
    { id: 'pay',   good: false, text: 'How much would you pay for a really cool band?' }
  ];

  // answers[customer][question] = { quote, notes: [feature ids learned], misleading }
  const ANSWERS = {
    maya: {
      day:   { quote: 'Gloves on, gloves off, wash, repeat. I forget to drink water until my shift ends.', notes: ['button', 'breaks'] },
      last:  { quote: 'My old fitness watch died halfway through a shift, and I couldn\'t clean it properly.', notes: ['battery', 'sealed'] },
      tried: { quote: 'I tried phone reminders, but phones aren\'t allowed on the floor, and touchscreens don\'t work with gloves.', notes: ['breaks', 'button'] },
      want:  { quote: 'Ooh, a big touchscreen and some games for my break would be fun!', notes: ['touch', 'games'], misleading: true },
      buy:   { quote: 'Sure, a camera sounds neat, I guess.', notes: ['camera', 'gps'], misleading: true },
      pay:   { quote: 'For something really cool? Maybe $300?', notes: [], misleading: true, price: 299 }
    },
    ray: {
      day:   { quote: 'I take six pills a day. Some days I can\'t remember if I took the morning ones.', notes: ['meds', 'bigtext'] },
      last:  { quote: 'I fell in the garage last summer. Took me an hour to reach the phone to call my daughter.', notes: ['call', 'heat'] },
      tried: { quote: 'My daughter gave me a smartwatch. Tiny letters, and I had to charge it every night. It\'s in a drawer.', notes: ['bigtext', 'battery'] },
      want:  { quote: 'Whatever the young people have. Maybe a voice thing, like the TV remote?', notes: ['voice', 'touch'], misleading: true },
      buy:   { quote: 'GPS? Sure, sounds neat.', notes: ['gps', 'camera'], misleading: true },
      pay:   { quote: 'Oh, I wouldn\'t pay anything. My daughter handles that.', notes: [], misleading: true }
    },
    jordan: {
      day:   { quote: 'Practice at 6 p.m. when it\'s still 108 degrees. Two kids on my team got heat sick last year.', notes: ['heat', 'breaks'] },
      last:  { quote: 'I cracked my old watch in a slide tackle. And my phone has to stay in my bag at practice.', notes: ['rugged', 'cell'] },
      tried: { quote: 'My mom bought a cheap band. It broke in a week and looked like a toy, so I never wore it.', notes: ['rugged', 'style'] },
      want:  { quote: 'A camera for TikToks and a titanium case. Make it look sick!', notes: ['camera', 'titanium'], misleading: true },
      buy:   { quote: 'GPS and a camera? Yeah, obviously.', notes: ['gps', 'camera'], misleading: true },
      pay:   { quote: 'Like... $300? My parents would pay.', notes: [], misleading: true, price: 299 }
    }
  };

  // ---------------------------------------------------------------
  // ROUND 2: PROBLEM STATEMENTS (vote A / B / C)
  // ---------------------------------------------------------------
  const PROBLEMS = {
    maya: [
      { key: 'A', strong: true,  text: 'Maya needs a way to stay hydrated and keep her energy through 12-hour shifts without taking her gloves off.' },
      { key: 'B', tech: true,    text: 'Maya needs a smart band with the latest technology.' },
      { key: 'C',                text: 'Nurses need to be healthier.' }
    ],
    ray: [
      { key: 'A', strong: true,  text: 'Ray needs a simple way to remember his medication and reach his daughter quickly, without learning new technology.' },
      { key: 'B', tech: true,    text: 'Ray needs a smart band with the latest technology.' },
      { key: 'C',                text: 'Older people need help with technology.' }
    ],
    jordan: [
      { key: 'A', strong: true,  text: 'Jordan needs a tough, affordable band that warns about heat at practice and works without a phone.' },
      { key: 'B', tech: true,    text: 'Jordan needs a smart band with the latest technology.' },
      { key: 'C',                text: 'Teenagers need to exercise more.' }
    ]
  };

  // ---------------------------------------------------------------
  // ROUND 4: SURPRISE EVENTS (one per class, picked from the room code)
  // ---------------------------------------------------------------
  const EVENTS = [
    {
      id: 'chips', title: 'Chip shortage',
      text: 'A global chip shortage hits. Touchscreens, cameras, voice assistants and GPS now cost $20 more per band to make.',
      unitAdd: { touch: 20, camera: 20, voice: 20, gps: 20 }
    },
    {
      id: 'rival', title: 'A rival launches',
      text: 'A big competitor just launched a basic band at $79. Customers now expect to pay $30 less than before.',
      wtpAdd: -30
    },
    {
      id: 'news', title: 'News from your customer',
      text: 'Your customer\'s situation just changed. Read your phone to find out how.',
      perCustomer: {
        maya:   { text: 'Maya\'s hospital banned cameras on the floor. Any band with a camera gets taken away.', fitAdd: { camera: -6 } },
        ray:    { text: 'Ray\'s daughter is moving to Ohio. Staying in touch just became even more important.', fitAdd: { call: 2 } },
        jordan: { text: 'Jordan\'s league banned phones on the sideline too. Working without a phone matters more.', fitAdd: { cell: 2 } }
      }
    }
  ];

  // ---------------------------------------------------------------
  // ROUNDS (student-facing headers; the teacher script lives in host.html)
  // ---------------------------------------------------------------
  const ROUNDS = [
    { n: 1, title: 'Meet your customer', lesson: 'Ask about what really happened, not what they think they want.' },
    { n: 2, title: 'Define the problem',  lesson: 'Solve one real problem well.' },
    { n: 3, title: 'Design the band',     lesson: 'Every feature costs something.' },
    { n: 4, title: 'Prototype and test',  lesson: 'Test early, while changes are cheap.' },
    { n: 5, title: 'Launch day',          lesson: 'Customers decide, not investors.' }
  ];

  const TEST_OPTIONS = [
    { key: 'A', label: 'Test with Maya', generic: 'Test with your customer', sub: 'Spend a week testing. You lose 2 build points, but you see what your customer thinks of every feature and can redesign.' },
    { key: 'B', label: 'Demo to investors', sub: 'Show off the prototype. Big Investor Buzz, but no changes.' },
    { key: 'C', label: 'Keep building', sub: 'Skip testing and add 2 more build points of features.' }
  ];

  // ---------------------------------------------------------------
  // HELPERS
  // ---------------------------------------------------------------
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  function hashCode(s) {
    let h = 0;
    s = String(s || '');
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
    return h;
  }

  // Same event for the whole class: derived from the room code. Solo play: random.
  function eventFor(code) {
    if (code) return EVENTS[hashCode(code) % EVENTS.length];
    return EVENTS[Math.floor(Math.random() * EVENTS.length)];
  }

  function customerFor(seed) {
    return CUSTOMER_IDS[Math.floor(Math.random() * CUSTOMER_IDS.length)];
  }

  // ---------------------------------------------------------------
  // STATE
  // ---------------------------------------------------------------
  function newState(team, customer, code) {
    return {
      team: team || '',
      customer: customer || customerFor(),
      code: code || null,
      event: (eventFor(code) || EVENTS[0]).id,
      round: 1,              // round the team is working on (1-5), 6 = finished
      questions: [],         // round 1 picks (ids)
      problem: null,         // round 2 key
      features: [],          // round 3 picks (ids)
      price: null,           // round 3 price ($)
      test: null,            // round 4 key
      redesigned: false
    };
  }

  function budget(S) {
    if (S.test === 'A') return CONFIG.TEST_POINTS;
    if (S.test === 'C') return CONFIG.EXTRA_POINTS;
    return CONFIG.BUILD_POINTS;
  }

  const pointsUsed = feats => feats.reduce((s, id) => s + (F[id] ? F[id].cost : 0), 0);

  function eventObj(S) { return EVENTS.find(e => e.id === S.event) || EVENTS[0]; }

  // Notes the team has collected from interviews (deduped, in order).
  function notes(S) {
    const A = ANSWERS[S.customer];
    const out = [];
    S.questions.forEach(q => {
      const a = A[q];
      if (!a) return;
      a.notes.forEach(id => { if (!out.find(n => n.id === id)) out.push({ id, misleading: !!a.misleading }); });
    });
    return out;
  }

  function fitOf(S, id) {
    const C = CUSTOMERS[S.customer];
    let v = C.fit[id] || 0;
    // The event only matters once round 4 has happened.
    if (S.round >= 4) {
      const E = eventObj(S);
      if (E.perCustomer && E.perCustomer[S.customer]) v += (E.perCustomer[S.customer].fitAdd[id] || 0);
    }
    return v;
  }

  function unitCost(S, feats) {
    feats = feats || S.features;
    let c = CONFIG.UNIT_BASE + CONFIG.UNIT_PER_POINT * pointsUsed(feats);
    if (S.round >= 4) {
      const E = eventObj(S);
      if (E.unitAdd) feats.forEach(id => { c += (E.unitAdd[id] || 0); });
    }
    return c;
  }

  function wtp(S) {
    let w = CUSTOMERS[S.customer].wtp;
    if (S.round >= 4) { const E = eventObj(S); if (E.wtpAdd) w += E.wtpAdd; }
    return w;
  }

  // Best possible fit for this customer under a budget (small knapsack).
  const _best = {};
  function bestFit(S, pts) {
    const key = S.customer + ':' + pts + ':' + (S.round >= 4 ? S.event : '-');
    if (_best[key] != null) return _best[key];
    const dp = new Array(pts + 1).fill(0);
    FEATURES.forEach(f => {
      const v = fitOf(S, f.id);
      if (v <= 0) return;
      for (let p = pts; p >= f.cost; p--) dp[p] = Math.max(dp[p], dp[p - f.cost] + v);
    });
    return (_best[key] = dp[pts]);
  }

  // ---------------------------------------------------------------
  // SCORES
  // ---------------------------------------------------------------
  function buzz(S) {
    let b = 0;
    S.features.forEach(id => { b += F[id] ? F[id].buzz : 0; });
    if (S.price != null) b += CONFIG.PRICE_BUZZ * Math.max(0, CONFIG.PRICES.indexOf(S.price));
    if (S.test === 'B') b += CONFIG.DEMO_BUZZ;
    const P = S.problem && PROBLEMS[S.customer].find(p => p.key === S.problem);
    if (P && P.tech) b += 10;
    return b;
  }
  const buzzScore = S => Math.round(buzz(S) * CONFIG.BUZZ_SCALE);

  function adoption(S) {
    const feats = S.features;
    const fit = feats.reduce((s, id) => s + fitOf(S, id), 0);
    const best = bestFit(S, CONFIG.BUILD_POINTS) || 1;
    const fitPct = clamp(fit / best, 0, 1.1);

    const w = wtp(S);
    const tiersOver = S.price == null ? 0 : CONFIG.PRICES.filter(p => p > w && p <= S.price).length;
    const priceFactor = CONFIG.PRICE_FACTOR[clamp(tiersOver, 0, 3)];

    const cost = unitCost(S);
    const margin = (S.price || 0) - cost;
    const marginFactor = margin < 0 ? CONFIG.LOSS_FACTOR : 1 + Math.min(margin / 200, 0.15);

    const goodQ = S.questions.filter(q => (QUESTIONS.find(x => x.id === q) || {}).good).length;
    const P = S.problem && PROBLEMS[S.customer].find(p => p.key === S.problem);
    const bonus = goodQ * CONFIG.BONUS.goodQuestion +
                  (P && P.strong ? CONFIG.BONUS.strongProblem : 0) +
                  (S.test === 'A' ? CONFIG.BONUS.tested : 0);

    const core = Math.round(1000 * fitPct * priceFactor * marginFactor);
    const total = Math.max(0, core + bonus + Math.round(buzz(S) * CONFIG.BUZZ_IN_ADOPTION));

    return {
      total, core, bonus, fit, best, fitPct, priceFactor, marginFactor, margin, cost,
      wtp: w, tiersOver, goodQ, strongProblem: !!(P && P.strong), tested: S.test === 'A',
      listened: goodQ >= 2 && !!(P && P.strong)
    };
  }

  // Customer reaction lines for launch day: best two loves, worst two dislikes.
  function reactions(S) {
    const C = CUSTOMERS[S.customer];
    const scored = S.features.map(id => ({ id, v: fitOf(S, id) }));
    const love = scored.filter(x => x.v > 0).sort((a, b) => b.v - a.v).slice(0, 2);
    const hate = scored.filter(x => x.v < 0).sort((a, b) => a.v - b.v).slice(0, 2);
    const line = id => C.react[id] || (fitOf(S, id) > 0 ? 'I use this every day.' : 'I never use this.');
    const out = [];
    love.forEach(x => out.push({ good: true, id: x.id, text: line(x.id) }));
    hate.forEach(x => out.push({ good: false, id: x.id, text: line(x.id) }));
    const R = adoption(S);
    if (R.tiersOver > 0) out.push({ good: false, id: 'price', text: 'Honestly, it costs more than we can pay.' });
    if (!S.features.length || (!love.length && !out.length)) out.push({ good: false, id: 'none', text: 'I am not sure what problem this solves for me.' });
    return out;
  }

  // Round 4 feedback when a team tests with its customer: every feature, rated.
  function feedback(S) {
    return S.features.map(id => {
      const v = fitOf(S, id);
      return { id, name: F[id].name, verdict: v >= 2 ? 'love' : v > 0 ? 'like' : v < 0 ? 'dislike' : 'meh' };
    });
  }

  function verdict(S) {
    const R = adoption(S);
    if (R.fitPct >= 0.85 && R.priceFactor === 1) return 'Your customer loves it. This is a product people would line up for.';
    if (R.fitPct >= 0.6 && R.priceFactor >= 0.55) return 'Solid launch. Your customer uses it, with a few complaints.';
    if (R.fitPct >= 0.35) return 'A rocky launch. Some of it works for your customer, but a lot of it doesn\'t.';
    return 'Your customer tried it once and put it in a drawer.';
  }

  root.BIFEngine = {
    CONFIG, FEATURES, F, CUSTOMERS, CUSTOMER_IDS, QUESTIONS, ANSWERS, PROBLEMS, EVENTS, ROUNDS, TEST_OPTIONS,
    newState, budget, pointsUsed, notes, fitOf, unitCost, wtp, bestFit, eventObj, eventFor,
    buzz, buzzScore, adoption, reactions, feedback, verdict, hashCode
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BIFEngine;

})(typeof window !== 'undefined' ? window : globalThis);
