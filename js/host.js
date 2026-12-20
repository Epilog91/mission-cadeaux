// Logique de jeu, exécutée uniquement sur le téléphone qui a créé la partie.
import * as C from './config.js';
import { KID_IDS, kidInfo } from './avatars.js';
const kidName = (k) => kidInfo(k).name;
import { saveGame } from './records.js';
import { SONGS } from './songs.js';

const newStats = () => ({ gifts: 0, pts: 0, hits: 0, cans: 0, champ: 0, good: 0, first: 0, traps: 0, emo: 0 });
const pl = (n, w, ws = w + 's') => `${n} ${n > 1 ? ws : w}`;
const THEME_IDS = ['classique', 'japon', 'montagne', 'veretz'];
export const W = 640, H = 1100;
export const SLEIGH = { x: 320, y: 560, r: 105 };
const PR = 32, BALL_R = 40, SPEED = 270, MAX_CARRY = 3;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const rnd = (a, b) => a + Math.random() * (b - a);
const shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export class Host {
  constructor({ code, net, local }) {
    this.code = code; this.net = net; this.local = local; // local(msg) = livraison à l'écran de l'hôte
    this.players = new Map(); // kid -> player
    this.mode = 'versus';
    this.phase = 'lobby';
    this.lastPhaseMsg = null;
    this.usedQ = new Set();
    try { JSON.parse(localStorage.getItem('pinouille-usedQ') || '[]').forEach((q) => { const i = C.QUESTIONS.findIndex((x) => x.q === q); if (i >= 0) this.usedQ.add(i); }); } catch (e) {}
    this.bonus = 0;
  }
  // ----- envoi -----
  toAll(msg, phaseMsg = false) {
    if (phaseMsg) this.lastPhaseMsg = msg;
    this.net.broadcast(msg); this.local(msg);
  }
  toConn(connId, msg) { if (connId === 'local') this.local(msg); else this.net.send(connId, msg); }
  lobbyMsg() {
    return { t: 'lobby', code: this.code, mode: this.mode, phase: this.phase,
      players: [...this.players.values()].map((p) => ({ kid: p.kid, on: p.connected, host: p.connId === 'local' })) };
  }
  sendLobby() { this.toAll(this.lobbyMsg()); }
  connected() { return [...this.players.values()].filter((p) => p.connected); }

  // ----- messages reçus -----
  handle(from, msg) {
    if (!msg || typeof msg !== 'object') return;
    const me = [...this.players.values()].find((p) => p.connId === from && p.connected);
    switch (msg.t) {
      case 'hello':
        this.toConn(from, this.lobbyMsg());
        if (this.phase !== 'lobby' && this.lastPhaseMsg) this.toConn(from, this.lastPhaseMsg);
        break;
      case 'pick': {
        if (!KID_IDS.includes(msg.kid)) return;
        const cur = this.players.get(msg.kid);
        if (cur && cur.connected && cur.connId !== from) { this.toConn(from, { t: 'taken', kid: msg.kid }); return; }
        if (me && me.kid !== msg.kid) {
          if (this.phase === 'lobby') this.players.delete(me.kid); else me.connected = false;
        }
        if (cur) { cur.connId = from; cur.connected = true; }
        else {
          if (this.phase !== 'lobby') { this.toConn(from, { t: 'taken', kid: msg.kid, started: true }); return; }
          this.players.set(msg.kid, this.newPlayer(msg.kid, from));
        }
        this.toConn(from, { t: 'you', kid: msg.kid });
        this.sendLobby();
        if (this.phase !== 'lobby' && this.lastPhaseMsg) this.toConn(from, this.lastPhaseMsg);
        break;
      }
      case 'mode': if (from === 'local' && this.phase === 'lobby') { this.mode = msg.mode === 'coop' ? 'coop' : 'versus'; this.sendLobby(); } break;
      case 'start': if (from === 'local' && this.phase === 'lobby' && this.connected().length) this.run(); break;
      case 'again': if (from === 'local' && this.phase === 'final') this.reset(); break;
      case 'in':
        if (me) { let x = +msg.x || 0, y = +msg.y || 0; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } me.ix = x; me.iy = y; me.tx = null; }
        break;
      case 'to': // suivre le doigt : aller vers ce point du terrain
        if (me && Number.isFinite(+msg.x) && Number.isFinite(+msg.y)) { me.tx = Math.max(85, Math.min(W - 85, +msg.x)); me.ty = Math.max(110, Math.min(H - 100, +msg.y)); }
        break;
      case 'emo': // petite réaction pendant la course (1 toutes les 1,2 s max)
        if (me && this.racing && Date.now() - me.emoAt > 1200) { const e = msg.e | 0; if (e < 0 || e > 5) return; me.emoAt = Date.now(); me.st.emo++; this.emos.push(['emo', me.kid, e]); }
        break;
      case 'ans':
        if (me && this.quiz && msg.n === this.quiz.n && !(me.kid in this.quiz.answers)) {
          const i = msg.i | 0; if (i < 0 || i > 3) return;
          this.quiz.answers[me.kid] = { i, at: Date.now() };
          this.toAll({ t: 'answered', kids: Object.keys(this.quiz.answers) });
          if (this.connected().every((p) => p.kid in this.quiz.answers)) this.quiz.done();
        }
        break;
    }
  }
  leave(connId) {
    for (const p of this.players.values()) if (p.connId === connId) {
      if (this.phase === 'lobby') this.players.delete(p.kid); else { p.connected = false; p.ix = p.iy = 0; }
    }
    this.sendLobby();
    if (this.quiz && this.connected().every((p) => p.kid in this.quiz.answers)) this.quiz.done();
  }
  newPlayer(kid, connId) {
    return { kid, connId, connected: true, ix: 0, iy: 0, x: 0, y: 0, face: 1, carry: [], stun: 0, inv: 0, race: 0, quiz: 0, round: 0, st: newStats(), emoAt: 0 };
  }
  reset() {
    for (const p of this.players.values()) { p.race = p.quiz = 0; }
    for (const [k, p] of this.players) if (!p.connected) this.players.delete(k);
    this.phase = 'lobby'; this.lastPhaseMsg = null; this.bonus = 0; this.stars = [];
    this.sendLobby();
  }

  // ----- déroulement d'une partie -----
  async run() {
    this.phase = 'playing'; this.stars = []; this.bonus = 0;
    for (const p of this.players.values()) p.st = newStats();
    this.sendLobby();
    for (let r = 1; r <= C.ROUNDS; r++) {
      const dur = C.RACE_SECONDS + (this.mode === 'coop' ? this.bonus : 0);
      const target = C.COOP_TARGET_PER_PLAYER * Math.max(1, this.connected().length);
      this.toAll({ t: 'intro', title: `Manche ${r} / ${C.ROUNDS}`,
        sub: (this.mode === 'coop'
          ? `Ensemble, livrez ${target} points de cadeaux au traîneau !` + (this.bonus ? `<br>⏱️ +${this.bonus} s gagnées au quiz !` : '')
          : 'Ramasse un max de cadeaux et rapporte-les au traîneau !<br>Attention aux luges folles 🛷')
          + '<br>🎁 Méfie-toi des cadeaux qui tremblent : ils sont piégés !' + '<br>⚡ Attrape les canettes BOOST pour aller plus vite !<br>🍾 2 bouteilles de champagne par manche = SUPER BOOST !'
          + (this.players.has('akino') ? '<br>🐶 Akino démarre à fond… mais s\'épuise à mi-manche !' : ''),
        ms: 4500, countdown: true }, true);
      await sleep(4500);
      await this.race(r, dur, target);
      this.bonus = 0;
      this.toAll(this.standings(r, target), true);
      await sleep(6000);
      if (r < C.ROUNDS) await (r === C.BLINDTEST_AFTER_ROUND ? this.runBlindTest(r) : this.runQuiz(r));
    }
    this.phase = 'final';
    const fin = this.finalMsg();
    this.toAll(fin, true);
    saveGame(fin);
  }
  scoreList() {
    return [...this.players.values()].map((p) => ({ kid: p.kid, race: p.race, quiz: p.quiz, round: p.round, total: p.race + p.quiz }))
      .sort((a, b) => b.total - a.total);
  }
  standings(r, target) {
    const team = [...this.players.values()].reduce((s, p) => s + p.round, 0);
    const stars = team >= target ? 3 : team >= target * 0.7 ? 2 : team >= target * 0.4 ? 1 : 0;
    if (this.mode === 'coop') this.stars.push(stars);
    return { t: 'standings', mode: this.mode, round: r, rounds: C.ROUNDS, scores: this.scoreList(), team, target, stars, ms: 6000 };
  }
  finalMsg() {
    return { t: 'final', mode: this.mode, scores: this.scoreList(), stars: this.stars, maxStars: 3 * C.ROUNDS, trophies: this.trophies() };
  }
  // trophées rigolos de fin de partie (un par catégorie, seulement si quelqu'un l'a mérité)
  trophies() {
    const ps = [...this.players.values()].filter((p) => p.st);
    const T = [
      ['gifts', '🛷', 'Roi du traîneau', (n) => pl(n, 'cadeau livré', 'cadeaux livrés')],
      ['hits', '💥', 'Aimant à luges', (n) => `percuté ${n} fois par le lutin`],
      ['good', '🧠', 'Cerveau de Noël', (n) => pl(n, 'bonne réponse', 'bonnes réponses') + ' au quiz'],
      ['first', '⚡', 'Buzzer le plus rapide', (n) => `${n} fois le plus rapide au quiz`],
      ['champ', '🍾', 'Pilote de champagne', (n) => `${n} bouteille${n > 1 ? 's' : ''} attrapée${n > 1 ? 's' : ''}`],
      ['cans', '🥫', 'Accro au BOOST', (n) => pl(n, 'canette avalée', 'canettes avalées')],
      ['traps', '🎁', 'Démineur raté', (n) => `${n} cadeau${n > 1 ? 'x' : ''} piégé${n > 1 ? 's' : ''} ouvert${n > 1 ? 's' : ''}`],
      ['emo', '😂', 'Pipelette du Pôle Nord', (n) => pl(n, 'réaction envoyée', 'réactions envoyées')],
    ];
    const out = [];
    for (const [k, emoji, title, desc] of T) {
      const max = Math.max(0, ...ps.map((p) => p.st[k]));
      if (max <= 0) continue;
      const win = ps.filter((p) => p.st[k] === max);
      out.push({ emoji, title, kids: win.map((p) => p.kid), desc: desc(max) });
    }
    return out;
  }

  // ----- course -----
  race(round, dur, target) {
    return new Promise((resolve) => {
      const ps = [...this.players.values()];
      ps.forEach((p, i) => { const a = Math.PI / 4 + (i / ps.length) * Math.PI * 2; p.x = SLEIGH.x + Math.cos(a) * 210; p.y = SLEIGH.y + Math.sin(a) * 360; p.carry = []; p.stun = 0; p.inv = 0; p.round = 0; p.face = p.x < W / 2 ? 1 : -1; p.ix = p.iy = 0; p.tx = null; });
      this.gifts = []; this.balls = []; this.cans = []; this.gid = 0;
      ps.forEach((p) => { p.boost = 0; p.boostMult = 1; });
      // 2 bouteilles de champagne par manche, à des moments au hasard
      const champAt = [rnd(0.2, 0.45), rnd(0.55, 0.8)].map((f) => dur * (1 - f));
      let left = dur, ballT = 2.5, canT = 3, tick = 0, events = [];
      // vitesse : niveau de base x1, canette BOOST x1.7 pendant 5 s ; Akino x2 en début de manche puis x0.5 à partir de la moitié
      const spawnBonus = (ch) => { let x, y; do { x = rnd(60, W - 60); y = rnd(110, H - 80); } while (Math.hypot(x - SLEIGH.x, y - SLEIGH.y) < 170); this.cans.push({ id: ++this.gid, x, y, z: 1, ch }); };
      const speedMult = (p) => (p.kid === 'akino' ? (left > dur / 2 ? 2 : 0.5) : 1) * (p.boost > 0 ? p.boostMult : 1);
      const nGifts = () => 4 + 2 * Math.max(1, this.connected().length);
      const spawnGift = (x, y) => {
        if (x === undefined) { do { x = rnd(50, W - 50); y = rnd(90, H - 60); } while (Math.hypot(x - SLEIGH.x, y - SLEIGH.y) < 170); }
        const gold = Math.random() < 0.12;
        this.gifts.push({ id: ++this.gid, x, y, z: 1, gold, trap: !gold && Math.random() < C.TRAP_CHANCE, c: (Math.random() * 3) | 0 });
      };
      for (let i = 0; i < nGifts(); i++) spawnGift();
      // fond d'écran : un décor différent à chaque manche (ordre au hasard)
      if (round === 1 || !this.themeOrder) this.themeOrder = THEME_IDS.slice().sort(() => Math.random() - 0.5);
      const forced = new URLSearchParams(location.search).get('theme');
      const theme = THEME_IDS.includes(forced) ? forced : this.themeOrder[(round - 1) % this.themeOrder.length];
      this.toAll({ t: 'raceStart', round, rounds: C.ROUNDS, dur, mode: this.mode, target, W, H, theme }, true);
      const DT = 1 / 30;
      this.racing = true; this.emos = [];
      const iv = setInterval(() => {
        left -= DT; tick++;
        // joueurs
        for (const p of ps) {
          if (p.inv > 0) p.inv -= DT;
          if (p.boost > 0) p.boost -= DT;
          if (p.stun > 0) { p.stun -= DT; continue; }
          const sp = SPEED * speedMult(p) * (1 - 0.08 * p.carry.length);
          let stepLen = sp * DT;
          if (p.tx != null) {
            const dx = p.tx - p.x, dy = p.ty - p.y, dist = Math.hypot(dx, dy);
            if (dist < 4) { p.ix = p.iy = 0; } else { p.ix = dx / dist; p.iy = dy / dist; stepLen = Math.min(stepLen, dist); }
          }
          p.x = Math.max(85, Math.min(W - 85, p.x + p.ix * stepLen));
          p.y = Math.max(110, Math.min(H - 100, p.y + p.iy * stepLen));
          if (Math.abs(p.ix) > 0.15) p.face = p.ix > 0 ? 1 : -1;
          // ramasser
          if (p.carry.length < MAX_CARRY) {
            for (let i = this.gifts.length - 1; i >= 0; i--) {
              const g = this.gifts[i];
              if (g.z <= 0 && Math.hypot(g.x - p.x, g.y - p.y) < 60 && p.carry.length < MAX_CARRY) {
                this.gifts.splice(i, 1);
                if (g.trap) { p.stun = C.TRAP_STUN; p.st.traps++; events.push(['trap', p.kid]); break; } // cadeau piégé : il explose !
                p.carry.push(g.gold ? 3 : 1); events.push(['pick', p.kid, g.gold ? 1 : 0]);
              }
            }
          }
          // livrer
          if (p.carry.length && Math.hypot(p.x - SLEIGH.x, p.y - SLEIGH.y) < SLEIGH.r) {
            const v = p.carry.reduce((a, b) => a + b, 0);
            p.race += v; p.round += v; p.st.gifts += p.carry.length; p.st.pts += v; p.carry = []; events.push(['deliver', p.kid, v]);
          }
        }
        for (const g of this.gifts) if (g.z > 0) g.z = Math.max(0, g.z - DT / 0.9);
        // canettes BOOST
        canT -= DT;
        if (canT <= 0) {
          canT = rnd(4, 7);
          if (this.cans.filter((c) => !c.ch).length < 2) spawnBonus(false);
        }
        while (champAt.length && left <= champAt[0]) { champAt.shift(); spawnBonus(true); }
        for (const c of this.cans) if (c.z > 0) c.z = Math.max(0, c.z - DT / 0.9);
        for (const p of ps) {
          if (p.stun > 0) continue;
          for (let i = this.cans.length - 1; i >= 0; i--) {
            const c = this.cans[i];
            if (c.z <= 0 && Math.hypot(c.x - p.x, c.y - p.y) < 60) { p.boost = c.ch ? C.CHAMP_SECONDS : C.BOOST_SECONDS; p.boostMult = c.ch ? C.CHAMP_MULT : C.BOOST_MULT; this.cans.splice(i, 1); p.st[c.ch ? 'champ' : 'cans']++; events.push([c.ch ? 'champ' : 'boost', p.kid]); }
          }
        }
        // luges folles
        ballT -= DT;
        if (ballT <= 0) {
          ballT = this.mode === 'coop' ? rnd(2.2, 3.5) : rnd(1.6, 2.8);
          const fromLeft = Math.random() < 0.5;
          let y; do { y = rnd(90, H - 70); } while (Math.abs(y - SLEIGH.y) < 120);
          this.balls.push({ x: fromLeft ? -40 : W + 40, y, vx: (fromLeft ? 1 : -1) * rnd(200, 320) });
        }
        for (const b of this.balls) {
          b.x += b.vx * DT;
          for (const p of ps) {
            if (p.inv <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < BALL_R + PR) {
              p.stun = 1.1; p.inv = 2.4; b.hit = true; p.st.hits++; events.push(['hit', p.kid]);
              for (const v of p.carry) { const a = Math.random() * 6.28; spawnGift(Math.max(40, Math.min(W - 40, p.x + Math.cos(a) * 90)), Math.max(40, Math.min(H - 40, p.y + Math.sin(a) * 90))); const dg = this.gifts[this.gifts.length - 1]; dg.gold = v === 3; dg.trap = false; dg.z = 0; }
              p.carry = [];
            }
          }
        }
        this.balls = this.balls.filter((b) => !b.hit && b.x > -60 && b.x < W + 60);
        while (this.gifts.length < nGifts()) spawnGift();
        // diffusion à 15 Hz
        if (tick % 2 === 0 || left <= 0) {
          this.toAll({ t: 's', tl: Math.max(0, left),
            p: ps.map((p) => [p.kid, Math.round(p.x), Math.round(p.y), p.face, p.carry.length, p.carry.includes(3) ? 1 : 0, p.stun > 0 ? 1 : p.inv > 0 ? 2 : 0, p.round, p.connected ? 1 : 0, p.boost > 0 ? (p.boostMult > C.BOOST_MULT ? 2 : 1) : 0, p.kid === 'akino' ? (left > dur / 2 ? 2 : 0.5) : 1]),
            c: this.cans.map((c) => [c.id, Math.round(c.x), Math.round(c.y), Math.round(c.z * 100), c.ch ? 1 : 0]),
            g: this.gifts.map((g) => [g.id, Math.round(g.x), Math.round(g.y), g.gold ? 1 : 0, g.c, Math.round(g.z * 100), g.trap ? 1 : 0]),
            b: this.balls.map((b) => [Math.round(b.x), Math.round(b.y), b.vx > 0 ? 1 : -1]),
            e: events.concat(this.emos) });
          events = []; this.emos = [];
        }
        if (left <= 0) { clearInterval(iv); this.racing = false; this.toAll({ t: 'raceEnd' }); resolve(); }
      }, 1000 / 30);
    });
  }

  // une question à 4 réponses (quiz ou blind test) ; answers[0] = la bonne
  async askQuestion({ id, num, total, q, answers, f, secs, extra = {} }) {
    const order = shuffle([0, 1, 2, 3]);
    const correct = order.indexOf(0);
    await new Promise((resolve) => {
      let finished = false;
      this.quiz = { n: id, answers: {}, done: () => { if (!finished) { finished = true; clearTimeout(to); resolve(); } } };
      const to = setTimeout(() => this.quiz.done(), secs * 1000);
      this.toAll({ t: 'quizQ', n: id, num, total, q, a: order.map((k) => answers[k]), ms: secs * 1000, ...extra }, true);
    });
    const ans = this.quiz.answers; this.quiz = null;
    const good = Object.entries(ans).filter(([, v]) => v.i === correct).sort((a, b) => a[1].at - b[1].at).map(([k]) => k);
    for (const k of good) {
      const p = this.players.get(k); if (!p) continue;
      p.st.good++; if (k === good[0]) p.st.first++;
      if (this.mode === 'coop') this.bonus += C.COOP_BONUS_SECONDS; else p.quiz += 5 + (k === good[0] ? 3 : 0);
    }
    this.toAll({ t: 'quizReveal', n: id, c: correct, f, good, first: good[0] || null, bt: !!extra.bt,
      picks: Object.fromEntries(Object.entries(ans).map(([k, v]) => [k, v.i])), bonus: this.bonus, mode: this.mode, ms: 5500 }, true);
    await sleep(5500);
  }

  // ----- blind test -----
  async runBlindTest(r) {
    if (!this.usedSongs) { this.usedSongs = new Set(); try { JSON.parse(localStorage.getItem('pinouille-usedSongs') || '[]').forEach((id) => this.usedSongs.add(id)); } catch (e) {} }
    const hostP = [...this.players.values()].find((p) => p.connId === 'local');
    this.toAll({ t: 'intro', bt: true, title: '🎵 Blind test !', sub: `Écoutez bien le téléphone ${hostP ? 'de <b>' + kidName(hostP.kid) + '</b>' : 'qui a créé la partie'} 🔊<br>Trouvez le morceau le plus vite possible !<br>` + (this.mode === 'coop' ? `Chaque bonne réponse fait gagner ${C.COOP_BONUS_SECONDS} s à l'équipe !` : 'Bonne réponse = 5 points, le plus rapide +3 !'), ms: 4500 }, true);
    await sleep(4500);
    for (let n = 1; n <= C.BLINDTEST_SONGS; n++) {
      let pool = SONGS.filter((s) => !this.usedSongs.has(s.id));
      if (!pool.length) { this.usedSongs.clear(); pool = SONGS.slice(); }
      const S = pool[Math.floor(Math.random() * pool.length)]; this.usedSongs.add(S.id);
      try { localStorage.setItem('pinouille-usedSongs', JSON.stringify([...this.usedSongs])); } catch (e) {}
      const others = shuffle(SONGS.filter((s) => s.c === S.c && s.t !== S.t)).slice(0, 3);
      const lab = (s) => `${s.t} — ${s.a}`;
      await this.askQuestion({ id: `bt${r}-${n}`, num: n, total: C.BLINDTEST_SONGS, q: '🎵 Quel est ce morceau ?', answers: [lab(S), ...others.map(lab)],
        f: `C'était « ${S.t} » — ${S.a} 🎶`, secs: C.BLINDTEST_SECONDS, extra: { bt: true, song: { id: S.id, p: S.p } } });
    }
  }

  // ----- quiz -----
  async runQuiz(r) {
    this.toAll({ t: 'intro', title: '🎓 Quiz express', sub: this.mode === 'coop'
      ? `Chaque bonne réponse fait gagner ${C.COOP_BONUS_SECONDS} secondes à l'équipe pour la prochaine manche !`
      : 'Bonne réponse = 5 points. Le plus rapide gagne 3 points bonus !', ms: 4000 }, true);
    await sleep(4000);
    for (let n = 1; n <= C.QUIZ_QUESTIONS; n++) {
      let pool = C.QUESTIONS.map((q, i) => i).filter((i) => !this.usedQ.has(i));
      if (!pool.length) { this.usedQ.clear(); pool = C.QUESTIONS.map((q, i) => i); }
      const qi = pool[Math.floor(Math.random() * pool.length)]; this.usedQ.add(qi);
      try { localStorage.setItem('pinouille-usedQ', JSON.stringify([...this.usedQ].map((i) => C.QUESTIONS[i].q))); } catch (e) {}
      const Q = C.QUESTIONS[qi];
      await this.askQuestion({ id: `${r}-${n}`, num: n, total: C.QUIZ_QUESTIONS, q: Q.q, answers: Q.a, f: Q.f, secs: C.QUIZ_SECONDS });
    }
  }
}
