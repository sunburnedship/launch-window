/* Balance test: node simulate.js
   Plays thousands of teams with different strategies and checks the lesson holds:
   stuffers lead on Investor Buzz, listeners usually win Customer Adoption. */
const E = require('./engine.js');

const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

function fill(S, ids, pts) {
  const out = [];
  let used = 0;
  ids.forEach(id => { const c = E.F[id].cost; if (!out.includes(id) && used + c <= pts) { out.push(id); used += c; } });
  return out;
}
function priceFor(S, maxPay) {
  const cost = E.unitCost(S);
  const ok = E.CONFIG.PRICES.filter(p => p <= maxPay && p >= cost);
  return ok.length ? ok[ok.length - 1] : E.CONFIG.PRICES.filter(p => p <= maxPay).pop() || 49;
}

const STRATS = {
  listener(S) {
    S.questions = ['day', 'last', 'tried']; S.round = 2;
    S.problem = 'A'; S.round = 3;
    const learned = E.notes(S).filter(n => !n.misleading).map(n => n.id);
    S.features = fill(S, learned, E.CONFIG.BUILD_POINTS);
    S.price = priceFor(S, E.CUSTOMERS[S.customer].wtp);
    S.round = 4; S.test = 'A';
    const fb = E.feedback(S);
    const keep = fb.filter(x => x.verdict === 'love' || x.verdict === 'like').map(x => x.id);
    S.features = fill(S, keep.concat(learned), E.budget(S));
    S.price = priceFor(S, E.wtp(S));
    S.round = 5;
  },
  stuffer(S) {
    S.questions = ['want', 'buy', 'pay']; S.round = 2;
    S.problem = 'B'; S.round = 3;
    const flashy = E.FEATURES.slice().sort((a, b) => b.buzz / b.cost - a.buzz / a.cost || b.buzz - a.buzz).map(f => f.id);
    S.features = fill(S, flashy, E.CONFIG.BUILD_POINTS);
    S.price = 299;
    S.round = 4; S.test = 'B'; S.round = 5;
  },
  builder(S) {   // listens a bit, then skips testing to add features
    S.questions = shuffle(['day', 'last', 'tried', 'want']).slice(0, 3); S.round = 2;
    S.problem = rnd(['A', 'A', 'B']); S.round = 3;
    const learned = E.notes(S).map(n => n.id);
    S.features = fill(S, learned.concat(shuffle(E.FEATURES.map(f => f.id))), E.CONFIG.BUILD_POINTS);
    S.price = rnd([99, 179]);
    S.round = 4; S.test = 'C';
    S.features = fill(S, S.features.concat(shuffle(E.FEATURES.map(f => f.id))), E.budget(S));
    S.round = 5;
  },
  random(S) {
    S.questions = shuffle(E.QUESTIONS.map(q => q.id)).slice(0, 3); S.round = 2;
    S.problem = rnd(['A', 'B', 'C']); S.round = 3;
    S.features = fill(S, shuffle(E.FEATURES.map(f => f.id)), E.CONFIG.BUILD_POINTS);
    S.price = rnd(E.CONFIG.PRICES);
    S.round = 4; S.test = rnd(['A', 'B', 'C']);
    if (S.test !== 'B') S.features = fill(S, S.test === 'A' ? S.features.filter(id => E.fitOf(S, id) > 0) : S.features.concat(shuffle(E.FEATURES.map(f => f.id))), E.budget(S));
    S.round = 5;
  }
};

const N = 3000;
const res = {};
const codes = ['ABCD', 'QRST', 'ZX99', 'MN42', 'PLKH', 'WWWW'];
for (const name of Object.keys(STRATS)) {
  res[name] = {};
  for (const c of E.CUSTOMER_IDS) {
    let b = 0, a = 0, lo = 1e9, hi = 0;
    for (let i = 0; i < N; i++) {
      const S = E.newState('T', c, rnd(codes));
      STRATS[name](S);
      const ad = E.adoption(S).total, bz = E.buzzScore(S);
      b += bz; a += ad; lo = Math.min(lo, ad); hi = Math.max(hi, ad);
    }
    res[name][c] = { buzz: Math.round(b / N), adoption: Math.round(a / N), min: lo, max: hi };
  }
}
console.log('Average Investor Buzz / Customer Adoption (min-max) by strategy and customer');
for (const name of Object.keys(res)) {
  console.log(name.padEnd(9), E.CUSTOMER_IDS.map(c => `${c}: ${res[name][c].buzz} / ${res[name][c].adoption} (${res[name][c].min}-${res[name][c].max})`).join('   '));
}

// Classroom simulation: 10 teams, mixed strategies. How often does the buzz leader lose on adoption,
// and how often does a listener team win?
let flips = 0, listenerWins = 0, rooms = 2000;
for (let r = 0; r < rooms; r++) {
  const code = rnd(codes);
  const teams = [];
  for (let i = 0; i < 10; i++) {
    const name = rnd(['listener', 'stuffer', 'stuffer', 'builder', 'builder', 'random', 'random']);
    const S = E.newState('T' + i, rnd(E.CUSTOMER_IDS), code);
    STRATS[name](S);
    teams.push({ name, buzz: E.buzzScore(S), ad: E.adoption(S).total });
  }
  const byBuzz = teams.slice().sort((p, q) => q.buzz - p.buzz);
  const byAd = teams.slice().sort((p, q) => q.ad - p.ad);
  if (byBuzz[0] !== byAd[0]) flips++;
  if (byAd[0].name === 'listener') listenerWins++;
}
console.log(`\nIn ${rooms} simulated classes of 10 teams: buzz leader is NOT the adoption winner in ${Math.round(100 * flips / rooms)}%; a listener team wins in ${Math.round(100 * listenerWins / rooms)}% (listeners are ~1/7 of teams).`);
