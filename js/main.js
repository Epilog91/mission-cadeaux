import { avatarSVG, KID_IDS, kidInfo } from './avatars.js';
import { horseSVG } from './horse.js';
import * as C from './config.js';
import { makeCode, createHost, joinHost } from './net.js';
import { Host, W, H, SLEIGH } from './host.js';
import { THEMES, drawTheme } from './themes.js';
import * as REC from './records.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
let role = null, host = null, net = null, conn = null, code = null;
let myKid = null, lobby = { players: [], mode: 'versus' }, currentScreen = 'home';

// ---------------- utilitaires ----------------
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  currentScreen = id;
  if (id !== 'race') stopRace();
}
function toast(t, ms = 2500) { const e = $('toast'); e.textContent = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => (e.style.display = 'none'), ms); }
const name = (k) => kidInfo(k).name;
const col = (k) => kidInfo(k).color;
const svgCache = {};
const av = (k) => (svgCache[k] ||= avatarSVG(k));
function chip(k, extra = '') { return `<div class="chip ${extra}" style="--c:${col(k)}"><div class="av">${av(k)}</div>${name(k)}</div>`; }
function mini(k) { return `<span class="mini" style="--c:${col(k)}">${av(k)}</span>`; }
function send(msg) { if (role === 'host') host.handle('local', msg); else if (conn) conn.send(msg); }

// ---------------- sons ----------------
let actx = null;
function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (actx && actx.state === 'suspended') actx.resume(); }
function beep(freq, dur = 0.12, type = 'sine', vol = 0.15, delay = 0) {
  if (!actx) return; const t = actx.currentTime + delay;
  const o = actx.createOscillator(), g = actx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur);
}
let noiseBuf = null;
function noise(sparse = 0) { // buffer de bruit (sparse > 0 : crépitements de bulles)
  const len = actx.sampleRate * 2, b = actx.createBuffer(1, len, actx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = sparse ? (Math.random() < sparse ? (Math.random() * 2 - 1) : 0) : Math.random() * 2 - 1;
  return b;
}
function noiseSrc(sparse = 0) { const s = actx.createBufferSource(); s.buffer = sparse ? noise(sparse) : (noiseBuf || (noiseBuf = noise())); return s; }
// hennissement de cheval (synthèse : voix aiguë qui tremble et descend, puis ébrouement)
function neigh() {
  if (!actx) return; const t = actx.currentTime, D = 1.15;
  const out = actx.createGain(); out.gain.value = 1.1; out.connect(actx.destination);
  const env = actx.createGain(); env.gain.setValueAtTime(0.0001, t); env.gain.exponentialRampToValueAtTime(0.5, t + 0.06); env.gain.setValueAtTime(0.5, t + 0.55); env.gain.exponentialRampToValueAtTime(0.0001, t + D);
  const f1 = actx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 1400; f1.Q.value = 1.2;
  const f2 = actx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2600; f2.gain.value = 8;
  const trem = actx.createGain(); trem.gain.value = 1;
  f1.connect(f2).connect(trem).connect(env).connect(out);
  const lfo = actx.createOscillator(); lfo.frequency.setValueAtTime(15, t); lfo.frequency.linearRampToValueAtTime(9, t + D);
  const vib = actx.createGain(); vib.gain.setValueAtTime(60, t); vib.gain.linearRampToValueAtTime(420, t + 0.5); vib.gain.linearRampToValueAtTime(260, t + D);
  const tg = actx.createGain(); tg.gain.value = 0.45; lfo.connect(tg).connect(trem.gain);
  lfo.connect(vib);
  [0, 9].forEach((det, i) => {
    const o = actx.createOscillator(); o.type = i ? 'square' : 'sawtooth'; o.detune.value = det;
    o.frequency.setValueAtTime(620, t); o.frequency.exponentialRampToValueAtTime(1150, t + 0.09); o.frequency.exponentialRampToValueAtTime(820, t + 0.45); o.frequency.exponentialRampToValueAtTime(430, t + D);
    vib.connect(o.detune); const g = actx.createGain(); g.gain.value = i ? 0.25 : 0.5; o.connect(g).connect(f1); o.start(t); o.stop(t + D);
  });
  const br = noiseSrc(), bf = actx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = 3200; bf.Q.value = 0.8;
  const bg = actx.createGain(); bg.gain.value = 0.12; br.connect(bf).connect(bg).connect(env); br.start(t); br.stop(t + D);
  lfo.start(t); lfo.stop(t + D);
  // ébrouement final (lèvres qui vibrent)
  const s = noiseSrc(), sf = actx.createBiquadFilter(); sf.type = 'lowpass'; sf.frequency.value = 700;
  const sg = actx.createGain(), am = actx.createOscillator(), amg = actx.createGain(); am.frequency.value = 28; amg.gain.value = 0.35;
  sg.gain.setValueAtTime(0.0001, t + D - 0.05); sg.gain.linearRampToValueAtTime(0.4, t + D + 0.02); sg.gain.exponentialRampToValueAtTime(0.001, t + D + 0.35);
  am.connect(amg).connect(sg.gain); s.connect(sf).connect(sg).connect(out); s.start(t + D - 0.05); s.stop(t + D + 0.4); am.start(t + D - 0.05); am.stop(t + D + 0.4);
}
// « Wouf wouf » pour Akino
function bark() {
  if (!actx) return;
  [0, 0.22].forEach((dl) => {
    const t = actx.currentTime + dl, o = actx.createOscillator(), f = actx.createBiquadFilter(), g = actx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(190, t + 0.14);
    f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 1.5;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.6, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    o.connect(f).connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.17);
    const n = noiseSrc(), nf = actx.createBiquadFilter(), ng = actx.createGain(); nf.type = 'bandpass'; nf.frequency.value = 1500; ng.gain.setValueAtTime(0.25, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    n.connect(nf).connect(ng).connect(actx.destination); n.start(t); n.stop(t + 0.09);
  });
}
// bouchon de champagne qui saute + pétillement
function champagne() {
  if (!actx) return; const t = actx.currentTime;
  const n = noiseSrc(), nf = actx.createBiquadFilter(), ng = actx.createGain(); nf.type = 'bandpass'; nf.frequency.value = 1700; nf.Q.value = 0.9;
  ng.gain.setValueAtTime(0.6, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.07); n.connect(nf).connect(ng).connect(actx.destination); n.start(t); n.stop(t + 0.08);
  const o = actx.createOscillator(), og = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(520, t); o.frequency.exponentialRampToValueAtTime(70, t + 0.07);
  og.gain.setValueAtTime(0.5, t); og.gain.exponentialRampToValueAtTime(0.001, t + 0.09); o.connect(og).connect(actx.destination); o.start(t); o.stop(t + 0.1);
  const z = noiseSrc(0.02), zf = actx.createBiquadFilter(), zg = actx.createGain(); zf.type = 'highpass'; zf.frequency.value = 4000;
  zg.gain.setValueAtTime(0.0001, t + 0.05); zg.gain.linearRampToValueAtTime(0.9, t + 0.15); zg.gain.exponentialRampToValueAtTime(0.001, t + 1.8);
  z.connect(zf).connect(zg).connect(actx.destination); z.start(t + 0.05); z.stop(t + 1.9);
  const h = noiseSrc(), hf = actx.createBiquadFilter(), hg = actx.createGain(); hf.type = 'highpass'; hf.frequency.value = 6000;
  hg.gain.setValueAtTime(0.0001, t + 0.04); hg.gain.linearRampToValueAtTime(0.12, t + 0.12); hg.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
  h.connect(hf).connect(hg).connect(actx.destination); h.start(t + 0.04); h.stop(t + 1.3);
}
// vrais enregistrements (chargés au premier toucher) ; sinon on garde les sons de synthèse
const samples = {};
function loadSamples() {
  if (!actx || loadSamples.done) return; loadSamples.done = true;
  for (const n of ['hennissement', 'wouf', 'champagne']) fetch(`audio/${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => new Promise((ok, ko) => actx.decodeAudioData(b, ok, ko))).then((buf) => (samples[n] = buf)).catch(() => {});
}
function playSample(n, vol = 0.9) {
  if (!actx || !samples[n]) return false;
  const s = actx.createBufferSource(), g = actx.createGain(); s.buffer = samples[n]; g.gain.value = vol; s.connect(g).connect(actx.destination); s.start(); return true;
}
function champagneLess() { // petit « pof » de cadeau qui explose
  if (!actx) return; const t = actx.currentTime, n = noiseSrc(), f = actx.createBiquadFilter(), g = actx.createGain();
  f.type = 'lowpass'; f.frequency.value = 1200; g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
  n.connect(f).connect(g).connect(actx.destination); n.start(t); n.stop(t + 0.2);
}
const sfx = {
  pick: () => beep(880, 0.08, 'triangle'),
  gold: () => { beep(988, 0.1, 'triangle'); beep(1319, 0.15, 'triangle', 0.15, 0.08); },
  deliver: () => [523, 659, 784, 1047].forEach((f, i) => beep(f, 0.15, 'triangle', 0.12, i * 0.07)),
  hit: () => { beep(140, 0.3, 'sawtooth', 0.12); if (navigator.vibrate) navigator.vibrate(150); },
  champ: () => { if (!playSample('champagne', 1)) champagne(); [523, 784, 1047, 1568, 2093].forEach((f, i) => beep(f, 0.12, 'triangle', 0.04, 0.3 + i * 0.05)); },
  boost: (dog) => { if (!playSample(dog ? 'wouf' : 'hennissement')) (dog ? bark : neigh)(); },
  trap: () => { champagneLess(); [600, 450, 300, 180].forEach((f, i) => beep(f, 0.12, 'square', 0.07, 0.08 + i * 0.09)); if (navigator.vibrate) navigator.vibrate([60, 40, 60]); },
  tick: () => beep(660, 0.1, 'square', 0.06),
  go: () => beep(990, 0.35, 'square', 0.08),
  good: () => [659, 880].forEach((f, i) => beep(f, 0.18, 'triangle', 0.15, i * 0.1)),
  bad: () => beep(200, 0.3, 'sawtooth', 0.08),
  fanfare: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => beep(f, 0.22, 'triangle', 0.12, i * 0.13)),
};
document.addEventListener('pointerdown', () => { audio(); loadSamples(); }, { passive: true });
// musique du jeu (démarre au premier toucher, bouton pour couper, choix mémorisé)
const music = $('music'); music.volume = 0.45;
let musicOn = true; try { musicOn = localStorage.getItem('pinouille-music') !== 'off'; } catch (e) {}
let btMode = false; // pendant le blind test, la musique du jeu se tait
const musicWanted = () => musicOn && !btMode;
function syncMusic() { $('bMusic').textContent = musicOn ? '🔊' : '🔇'; if (musicWanted()) music.play().catch(() => {}); else music.pause(); }
// extrait du blind test (joué seulement sur le téléphone qui a créé la partie)
const btAudio = new Audio(); btAudio.preload = 'auto';
let btUnlocked = false;
function unlockBt() { // iOS : il faut un premier play() pendant un toucher pour pouvoir jouer plus tard
  if (btUnlocked) return; btUnlocked = true;
  btAudio.src = 'audio/wouf.mp3'; btAudio.muted = true;
  btAudio.play().then(() => { btAudio.pause(); btAudio.muted = false; }).catch(() => { btAudio.muted = false; btUnlocked = false; });
}
function itunesLookup(id) { // adresse d'extrait à jour (JSONP, l'API iTunes n'accepte pas fetch)
  return new Promise((ok) => {
    const cb = 'itcb' + Date.now() + Math.floor(Math.random() * 1000), sc = document.createElement('script');
    const end = (v) => { delete window[cb]; sc.remove(); ok(v); };
    window[cb] = (d) => end(d && d.results && d.results[0] && d.results[0].previewUrl);
    sc.onerror = () => end(null); setTimeout(() => end(null), 4000);
    sc.src = `https://itunes.apple.com/lookup?id=${id}&country=FR&callback=${cb}`; document.head.appendChild(sc);
  });
}
function playSong(song) {
  btAudio.onerror = null; btAudio.pause();
  let retried = false;
  btAudio.onerror = async () => { if (retried) return; retried = true; const u = await itunesLookup(song.id); if (u) { btAudio.src = u; btAudio.play().catch(() => {}); } };
  btAudio.src = song.p; btAudio.currentTime = 0; btAudio.volume = 1; btAudio.play().catch(() => {});
}
function setBtMode(on) {
  if (on === btMode) return; btMode = on;
  if (!on) btAudio.pause();
  syncMusic();
}
$('bMusic').textContent = musicOn ? '🔊' : '🔇';
$('bMusic').addEventListener('click', (e) => { e.stopPropagation(); musicOn = !musicOn; try { localStorage.setItem('pinouille-music', musicOn ? 'on' : 'off'); } catch (er) {} syncMusic(); });
document.addEventListener('pointerdown', () => { if (musicWanted() && music.paused) music.play().catch(() => {}); }, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) { music.pause(); btAudio.pause(); } else if (musicWanted()) music.play().catch(() => {}); });

let wakeLock = null;
async function keepAwake() { try { if ('wakeLock' in navigator && !wakeLock) { wakeLock = await navigator.wakeLock.request('screen'); wakeLock.addEventListener('release', () => (wakeLock = null)); } } catch (e) {} }
document.addEventListener('visibilitychange', () => { if (!document.hidden && role) keepAwake(); });

// ---------------- neige de fond ----------------
(function snowBg() {
  const c = $('snowbg'), x = c.getContext('2d'); let fl = [];
  function rs() { c.width = innerWidth; c.height = innerHeight; fl = Array.from({ length: 50 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: 1 + Math.random() * 3, s: 20 + Math.random() * 40 })); }
  rs(); addEventListener('resize', rs);
  let last = performance.now();
  (function f(t) {
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    if (currentScreen !== 'race') {
      x.clearRect(0, 0, c.width, c.height); x.fillStyle = '#ffffffaa';
      for (const p of fl) { p.y += p.s * dt; p.x += Math.sin(t / 1000 + p.r) * 10 * dt; if (p.y > c.height) { p.y = -5; p.x = Math.random() * c.width; } x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); }
    }
    requestAnimationFrame(f);
  })(last);
})();

// ---------------- accueil ----------------
$('homeMsg').innerHTML = C.MESSAGE;
$('bJoinShow').onclick = () => { $('joinBox').style.display = 'flex'; $('codeIn').focus(); };
$('codeIn').oninput = (e) => { e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, ''); };
$('codeIn').onkeydown = (e) => { if (e.key === 'Enter') $('bJoin').click(); };
if (params.get('code')) { $('joinBox').style.display = 'flex'; $('codeIn').value = params.get('code').toUpperCase().slice(0, 4); }

function renderMe() {
  $('meBox').innerHTML = myKid ? `${chip(myKid)}<button class="ghost" id="bChange">Changer de personnage</button>` : '';
  if ($('bChange')) $('bChange').onclick = () => showPick();
}
try { const k = localStorage.getItem('pinouille-kid'); if (KID_IDS.includes(k)) myKid = k; } catch (e) {}
setTimeout(() => { if (myKid) renderMe(); else showPick(); }, 0);
$('bCreate').onclick = () => { unlockBt(); startHost(); };
// ---------------- classement du mois ----------------
let monthBack = 'home';
async function showMonth() {
  monthBack = currentScreen === 'month' ? monthBack : currentScreen;
  $('monthSub').textContent = 'Chargement…'; $('monthList').innerHTML = ''; show('month');
  try {
    const { rows, games } = await REC.monthTable();
    $('monthSub').textContent = games ? `${games} partie${games > 1 ? 's' : ''} sur les ${C.RESULTS_KEEP_DAYS} derniers jours` : `Aucune partie terminée ces ${C.RESULTS_KEEP_DAYS} derniers jours`;
    $('monthList').innerHTML = rows.map((r, i) => `<div class="line" style="background:${col(r.kid)}55"><span class="rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${mini(r.kid)}<span class="name">${name(r.kid)}${r.kid === myKid ? ' (toi)' : ''}</span><span class="pts">${r.wins} 🏆<small>${r.points} pts · ${r.games} partie${r.games > 1 ? 's' : ''} · record ${r.best} · ${r.trophies} 🏅</small></span></div>`).join('');
  } catch (e) { $('monthSub').textContent = 'Impossible de charger le classement (pas de connexion ?)'; }
}
$('bMonth').onclick = showMonth;
$('bMonthBack').onclick = () => show(monthBack === 'month' ? 'home' : monthBack);
if (REC.enabled()) $('bMonth').style.display = '';
function startHost(tries = 0) {
  audio(); keepAwake();
  $('homeErr').textContent = 'Création de la partie…';
  code = makeCode(); role = 'host';
  host = new Host({ code, net: null, local: onMsg });
  net = createHost(code, {
    onMessage: (f, m) => host.handle(f, m),
    onLeave: (f) => host.leave(f),
    onReady: () => { $('homeErr').textContent = ''; host.handle('local', { t: 'hello' }); if (myKid) send({ t: 'pick', kid: myKid }); else showPick(); },
    onError: (e) => {
      if (e && e.type === 'unavailable-id' && tries < 3) { net.close(); startHost(tries + 1); return; }
      if (currentScreen === 'home') $('homeErr').textContent = 'Impossible de créer la partie. Vérifie la connexion internet et réessaie.';
    },
  });
  host.net = net;
}

$('bJoin').onclick = () => {
  const c = $('codeIn').value.trim().toUpperCase();
  if (c.length !== 4) { $('homeErr').textContent = 'Le code fait 4 lettres'; return; }
  audio(); keepAwake();
  code = c; role = 'guest'; $('homeErr').textContent = 'Connexion…';
  connect(false);
};
let reconnecting = false;
function connect(isRetry) {
  if (conn) try { conn.close(); } catch (e) {}
  conn = joinHost(code, {
    onMessage: onMsg,
    onOpen: () => {
      reconnecting = false; $('homeErr').textContent = '';
      send({ t: 'hello' });
      if (myKid) send({ t: 'pick', kid: myKid }); else showPick();
      if (isRetry) toast('Reconnecté ! 🎉', 1500);
    },
    onClose: () => retry(),
    onError: () => {
      if (isRetry) { retry(); return; }
      $('homeErr').textContent = 'Partie introuvable. Vérifie le code (et que la partie est bien créée).';
      role = null;
    },
  });
}
function retry() {
  if (reconnecting || role !== 'guest') return;
  reconnecting = true; toast('Connexion perdue… on réessaie', 3000);
  setTimeout(() => { reconnecting = false; connect(true); }, 2000);
}

// ---------------- choix du personnage ----------------
function showPick() {
  const taken = new Set(lobby.players.filter((p) => p.on && p.kid !== myKid).map((p) => p.kid));
  $('pickGrid').innerHTML = KID_IDS.map((k) => `<div class="card ${taken.has(k) ? 'taken' : ''}" data-kid="${k}" style="--c:${col(k)}">${av(k)}${name(k)}${taken.has(k) ? '<div class="sub">déjà pris</div>' : ''}</div>`).join('');
  $('pickGrid').querySelectorAll('.card').forEach((el) => (el.onclick = () => {
    $('pickErr').textContent = '';
    if (!role) { myKid = el.dataset.kid; try { localStorage.setItem('pinouille-kid', myKid); } catch (e) {} renderMe(); show('home'); return; }
    send({ t: 'pick', kid: el.dataset.kid });
  }));
  show('pick');
}

// ---------------- salon ----------------
document.querySelectorAll('.seg button').forEach((b) => (b.onclick = () => send({ t: 'mode', mode: b.dataset.mode })));
$('bStart').onclick = () => send({ t: 'start' });
$('bShare').onclick = async () => {
  const url = location.origin + location.pathname + '?code=' + code + (params.has('local') ? '&local=1' : '');
  try { if (navigator.share) await navigator.share({ title: 'Pinouille Cadeaux Run', text: `Rejoins ma partie ! Code : ${code}`, url }); else { await navigator.clipboard.writeText(url); toast('Lien copié !'); } } catch (e) {}
};
function renderLobby() {
  $('lobbyCode').textContent = lobby.code || code;
  $('lobbyPlayers').innerHTML = lobby.players.map((p) => chip(p.kid, p.on ? '' : 'off')).join('') || '<div class="hint">Personne pour l\'instant</div>';
  const isHost = role === 'host';
  $('hostBox').style.display = isHost ? 'flex' : 'none';
  document.querySelectorAll('.seg button').forEach((b) => b.classList.toggle('sel', b.dataset.mode === lobby.mode));
  $('modeHint').textContent = lobby.mode === 'coop' ? 'Tout le monde dans la même équipe pour remplir le traîneau !' : 'Chacun ramasse ses cadeaux, le meilleur gagne !';
  const hostP = lobby.players.find((p) => p.host);
  $('guestBox').innerHTML = isHost ? '' : `Mode : <b>${lobby.mode === 'coop' ? '🤝 Coopératif' : '🏆 Chacun pour soi'}</b><br><br>⏳ On attend que ${hostP ? name(hostP.kid) : "l'hôte"} lance la partie…`;
  $('bStart').disabled = !lobby.players.some((p) => p.on);
}

// ---------------- messages ----------------
function onMsg(m) {
  switch (m.t) {
    case 'lobby':
      lobby = m;
      if (m.phase === 'lobby' && ['lobby', 'final', 'stand', 'month'].includes(currentScreen)) { if (myKid) { renderLobby(); show('lobby'); } }
      else if (currentScreen === 'lobby') renderLobby();
      else if (currentScreen === 'pick') showPick();
      break;
    case 'you': myKid = m.kid; try { localStorage.setItem('pinouille-kid', myKid); } catch (e) {} renderLobby(); if (lobby.phase === 'lobby' || currentScreen === 'pick' || currentScreen === 'home') show('lobby'); break;
    case 'taken': if (currentScreen !== 'pick') showPick(); $('pickErr').textContent = m.started ? 'La partie a déjà commencé sans ce personnage' : 'Ce personnage est déjà pris !'; break;
    case 'intro': setBtMode(!!m.bt); showIntro(m); break;
    case 'raceStart': setBtMode(false); startRace(m); break;
    case 's': raceState(m); break;
    case 'raceEnd': raceDone = true; break;
    case 'standings': setBtMode(false); showStandings(m); break;
    case 'quizQ': setBtMode(!!m.bt); if (m.bt && role === 'host' && m.song) playSong(m.song); showQuestion(m); break;
    case 'answered': quizAnswered(m.kids); break;
    case 'quizReveal': quizReveal(m); break;
    case 'final': setBtMode(false); showFinal(m); break;
  }
}

// ---------------- intro ----------------
let introTimer = null;
function showIntro(m) {
  $('introTitle').textContent = m.title; $('introSub').innerHTML = m.sub; $('introCount').textContent = '';
  show('intro'); clearInterval(introTimer);
  if (m.countdown) {
    const end = Date.now() + m.ms; let lastN = null;
    introTimer = setInterval(() => {
      const n = Math.ceil((end - Date.now()) / 1000);
      if (n <= 3 && n >= 1 && n !== lastN) { $('introCount').textContent = n; sfx.tick(); lastN = n; }
      if (n <= 0) { $('introCount').textContent = 'Partez ! 🐴'; sfx.go(); clearInterval(introTimer); }
    }, 100);
  }
}

// ---------------- course : images ----------------
function loadImg(svg) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); }); }
function loadUrl(u) { return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = u; }); }
const sprites = {};
async function buildSprites() {
  for (const k of KID_IDS) {
    if (sprites[k]) continue;
    const photo = kidInfo(k).photo;
    const [a, h] = await Promise.all([photo ? loadUrl(photo) : loadImg(avatarSVG(k, 200)), loadImg(horseSVG(k))]);
    const c = document.createElement('canvas'); c.width = 300; c.height = 330; const x = c.getContext('2d');
    if (h) x.drawImage(h, 0, 110, 300, 220);
    if (a && photo) { // portrait rond avec bordure de couleur
      x.save(); x.beginPath(); x.arc(144, 84, 84, 0, 7); x.closePath(); x.fillStyle = col(k); x.fill();
      x.beginPath(); x.arc(144, 84, 75, 0, 7); x.clip(); x.drawImage(a, 69, 9, 150, 150); x.restore();
    } else if (a) x.drawImage(a, 144 - 75, 0, 150, 165);
    sprites[k] = c;
  }
}
const giftCols = [['#d62828', '#f5c518'], ['#2e86de', '#ffffff'], ['#27ae60', '#d62828']];
const giftSpr = {};
function giftSprite(c, gold) {
  const key = gold ? 'g' : c; if (giftSpr[key]) return giftSpr[key];
  const cv = document.createElement('canvas'); cv.width = cv.height = 80; const x = cv.getContext('2d');
  const [box, rib] = gold ? ['#f5c518', '#d62828'] : giftCols[c];
  if (gold) { x.fillStyle = '#fff6a8'; x.globalAlpha = .5; x.beginPath(); x.arc(40, 44, 38, 0, 7); x.fill(); x.globalAlpha = 1; }
  x.lineWidth = 4; x.strokeStyle = '#2b1d16';
  x.fillStyle = box; x.fillRect(14, 30, 52, 42); x.strokeRect(14, 30, 52, 42);
  x.fillRect(10, 22, 60, 14); x.strokeRect(10, 22, 60, 14);
  x.fillStyle = rib; x.fillRect(34, 22, 12, 50);
  x.beginPath(); x.ellipse(30, 16, 10, 7, -0.5, 0, 7); x.ellipse(50, 16, 10, 7, 0.5, 0, 7); x.fill(); x.stroke();
  return (giftSpr[key] = cv);
}
let sledSpr = null;
function sledSprite() { // luge rouge avec un lutin maléfique dedans, vue de côté, tournée vers la droite
  if (sledSpr) return sledSpr;
  const c = document.createElement('canvas'); c.width = 180; c.height = 150; const x = c.getContext('2d');
  const Y = 62; // décalage vertical de la luge
  x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = '#c0392b'; x.globalAlpha = 0.5; x.lineWidth = 7;
  [[22, Y + 30, 0], [14, Y + 50, 10]].forEach(([x0, y0, l]) => { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 - 18 - l, y0); x.stroke(); });
  x.globalAlpha = 1;
  // lutin (derrière la caisse) : corps vert, bras levés, tête, bonnet pointu
  x.strokeStyle = '#2b1d16'; x.lineWidth = 3;
  x.fillStyle = '#2f4f2f'; x.beginPath(); x.ellipse(92, Y + 12, 22, 20, 0, 0, 7); x.fill(); x.stroke();
  x.strokeStyle = '#2f4f2f'; x.lineWidth = 9;
  x.beginPath(); x.moveTo(76, Y + 4); x.lineTo(62, Y - 18); x.moveTo(108, Y + 4); x.lineTo(122, Y - 18); x.stroke();
  x.fillStyle = '#f2c9a8'; x.strokeStyle = '#2b1d16'; x.lineWidth = 2.5;
  [[60, Y - 22], [124, Y - 22]].forEach(([hx, hy]) => { x.beginPath(); x.arc(hx, hy, 6, 0, 7); x.fill(); x.stroke(); });
  x.beginPath(); x.arc(94, Y - 16, 17, 0, 7); x.fill(); x.stroke();
  x.beginPath(); x.moveTo(79, Y - 18); x.lineTo(72, Y - 26); x.lineTo(81, Y - 24); x.closePath(); x.fill(); x.stroke(); // oreille pointue
  // visage de lutin maléfique : sourcils en V, yeux rouges, sourire plein de dents
  x.fillStyle = '#ff2a2a'; x.beginPath(); x.ellipse(99, Y - 18, 3.2, 2.2, 0.3, 0, 7); x.ellipse(108, Y - 18, 3.2, 2.2, -0.3, 0, 7); x.fill();
  x.fillStyle = '#2b1d16'; x.beginPath(); x.arc(99.5, Y - 18, 1.2, 0, 7); x.arc(108.5, Y - 18, 1.2, 0, 7); x.fill();
  x.strokeStyle = '#2b1d16'; x.lineWidth = 3; x.beginPath(); x.moveTo(94, Y - 26); x.lineTo(102, Y - 21); x.moveTo(113, Y - 26); x.lineTo(105, Y - 21); x.stroke();
  x.fillStyle = '#5a1010'; x.beginPath(); x.moveTo(95, Y - 10); x.quadraticCurveTo(104, Y - 2, 112, Y - 12); x.quadraticCurveTo(104, Y - 8, 95, Y - 10); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < 4; i++) { const tx = 98 + i * 3.6; x.moveTo(tx, Y - 9.5 + (i === 0 || i === 3 ? -0.5 : 0)); x.lineTo(tx + 1.6, Y - 6.5); } x.stroke();
  x.fillStyle = '#4a2370'; x.strokeStyle = '#2a103f'; x.lineWidth = 2.5;
  x.beginPath(); x.moveTo(76, Y - 26); x.quadraticCurveTo(80, Y - 50, 54, Y - 58); x.quadraticCurveTo(88, Y - 52, 112, Y - 28); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#d62828'; x.fillRect(76, Y - 31, 37, 7);
  x.fillStyle = '#f5c518'; x.beginPath(); x.arc(54, Y - 58, 5, 0, 7); x.fill();
  // patins + caisse rouge
  x.strokeStyle = '#8a6d1d'; x.lineWidth = 8; x.beginPath(); x.moveTo(30, Y + 76); x.lineTo(145, Y + 76); x.quadraticCurveTo(172, Y + 76, 166, Y + 50); x.stroke();
  x.lineWidth = 7; x.beginPath(); x.moveTo(55, Y + 62); x.lineTo(55, Y + 76); x.moveTo(125, Y + 62); x.lineTo(125, Y + 76); x.stroke();
  x.fillStyle = '#d62828'; x.strokeStyle = '#6e1a14'; x.lineWidth = 5;
  x.beginPath(); x.moveTo(30, Y + 22); x.lineTo(160, Y + 22); x.lineTo(150, Y + 64); x.lineTo(40, Y + 64); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f5c518'; x.fillRect(42, Y + 38, 104, 6);
  return (sledSpr = c);
}
let champSpr = null;
function champSprite() { // bouteille de champagne
  if (champSpr) return champSpr;
  const c = document.createElement('canvas'); c.width = 60; c.height = 120; const x = c.getContext('2d');
  x.lineJoin = 'round'; x.strokeStyle = '#0d2b18'; x.lineWidth = 3;
  const g = x.createLinearGradient(10, 0, 50, 0); g.addColorStop(0, '#0f4d2a'); g.addColorStop(0.4, '#2f8a55'); g.addColorStop(1, '#0b3a20');
  x.fillStyle = g; x.beginPath(); x.moveTo(23, 24); x.lineTo(37, 24); x.lineTo(37, 44); x.quadraticCurveTo(52, 52, 52, 68); x.lineTo(52, 112); x.lineTo(8, 112); x.lineTo(8, 68); x.quadraticCurveTo(8, 52, 23, 44); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f5c518'; x.strokeStyle = '#9a7410'; x.beginPath(); x.moveTo(21, 6); x.lineTo(39, 6); x.lineTo(39, 40); x.lineTo(21, 40); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = '#f7f1dc'; x.fillRect(11, 72, 38, 26); x.strokeStyle = '#c9a227'; x.strokeRect(11, 72, 38, 26);
  x.fillStyle = '#9a7410'; x.font = 'bold 9px Arial'; x.textAlign = 'center'; x.fillText('MÉGA', 30, 84); x.fillText('BOOST', 30, 94);
  x.fillStyle = '#ffffff88'; x.fillRect(14, 58, 4, 50);
  return (champSpr = c);
}
let canSpr = null;
function canSprite() {
  if (canSpr) return canSpr;
  const cv2 = document.createElement('canvas'); cv2.width = 60; cv2.height = 90; const x = cv2.getContext('2d');
  const g = x.createLinearGradient(8, 0, 52, 0); g.addColorStop(0, '#1b3fa0'); g.addColorStop(0.45, '#4f7cf0'); g.addColorStop(1, '#13307a');
  x.fillStyle = '#c9ced6'; x.fillRect(12, 6, 36, 8); x.fillRect(12, 76, 36, 8);
  x.fillStyle = g; x.fillRect(10, 12, 40, 66);
  x.strokeStyle = '#2b1d16'; x.lineWidth = 3; x.strokeRect(10, 6, 40, 78);
  x.fillStyle = '#c0c4cc'; x.fillRect(10, 30, 40, 26);
  x.fillStyle = '#f5c518'; x.beginPath(); x.moveTo(34, 31); x.lineTo(22, 45); x.lineTo(30, 45); x.lineTo(25, 56); x.lineTo(39, 40); x.lineTo(31, 40); x.closePath(); x.fill();
  x.fillStyle = '#fff'; x.font = 'bold 11px Arial'; x.textAlign = 'center'; x.fillText('BOOST', 30, 72);
  return (canSpr = cv2);
}
const bgCache = {};
let bgCanvas = null;
function buildBg(theme = 'classique') {
  if (bgCache[theme]) return (bgCanvas = bgCache[theme]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  drawTheme(x, theme);
  // zone de livraison
  x.save(); x.setLineDash([18, 12]); x.lineWidth = 6; x.strokeStyle = '#f5c518'; x.beginPath(); x.arc(SLEIGH.x, SLEIGH.y, SLEIGH.r, 0, 7); x.stroke(); x.restore();
  x.fillStyle = '#f5c51833'; x.beginPath(); x.arc(SLEIGH.x, SLEIGH.y, SLEIGH.r, 0, 7); x.fill();
  // traîneau
  x.save(); x.translate(SLEIGH.x, SLEIGH.y + 10); x.lineWidth = 5; x.strokeStyle = '#2b1d16';
  x.strokeStyle = '#8a6d1d'; x.lineWidth = 7; x.beginPath(); x.moveTo(-80, 42); x.lineTo(70, 42); x.quadraticCurveTo(95, 42, 92, 22); x.stroke();
  x.strokeStyle = '#2b1d16'; x.lineWidth = 5;
  x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(-75, -30); x.lineTo(60, -10); x.quadraticCurveTo(75, 30, 50, 32); x.lineTo(-70, 32); x.quadraticCurveTo(-90, 0, -75, -30); x.fill(); x.stroke();
  x.strokeStyle = '#f5c518'; x.lineWidth = 4; x.beginPath(); x.moveTo(-70, 20); x.lineTo(48, 20); x.stroke();
  x.restore();
  x.font = 'bold 26px Trebuchet MS, sans-serif'; x.textAlign = 'center'; x.fillStyle = '#b3202a'; x.fillText('TRAÎNEAU', SLEIGH.x, SLEIGH.y + 95);
  return (bgCanvas = bgCache[theme] = c);
}

// ---------------- course : boucle ----------------
let race = null, raceDone = false, raf = 0;
const cv = $('cv'), ctx = cv.getContext('2d');
async function startRace(m) {
  await buildSprites(); buildBg(m.theme);
  race = { m, prev: null, cur: null, curAt: 0, pops: [], bubbles: {}, parts: [], flakes: Array.from({ length: 40 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 3 })), bob: {}, lastPos: {}, team: 0 };
  raceDone = false;
  $('teamBar').style.display = m.mode === 'coop' ? 'block' : 'none';
  $('scores').style.display = m.mode === 'coop' ? 'none' : 'flex';
  $('raceHelp').style.opacity = 1; setTimeout(() => ($('raceHelp').style.opacity = 0), 6000);
  show('race'); resize();
  cancelAnimationFrame(raf); raf = requestAnimationFrame(draw);
}
const EMOS = ['😂', '👋', '😡', '❤️', '🎉', '😱'];
function burst(x, y) {
  const cs = ['#e63946', '#f5c518', '#3a86ff', '#2ecc71', '#ff7bd1', '#fff'];
  for (let i = 0; i < 36; i++) { const a = Math.random() * 6.28, v = 250 + Math.random() * 450; race.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 350, c: cs[i % 6], t: 0, r: Math.random() * 6 }); }
}
// barre de réactions
$('emoBar').innerHTML = EMOS.map((e, i) => `<button data-e="${i}">${e}</button>`).join('');
let emoLast = 0;
$('emoBar').addEventListener('pointerdown', (ev) => {
  const b = ev.target.closest('button'); if (!b) return; ev.preventDefault();
  if (Date.now() - emoLast < 1200) return; emoLast = Date.now();
  send({ t: 'emo', e: +b.dataset.e }); b.classList.add('pop'); setTimeout(() => b.classList.remove('pop'), 250);
});
function stopRace() { cancelAnimationFrame(raf); raf = 0; dragging = false; target = null; }
function resize() { const d = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; }
addEventListener('resize', () => { if (currentScreen === 'race') resize(); });

function raceState(m) {
  if (!race) return;
  if (currentScreen !== 'race' && !raceDone) { show('race'); resize(); raf = requestAnimationFrame(draw); }
  race.prev = race.cur; race.cur = m; race.curAt = performance.now();
  for (const [ev, kid, v] of m.e) {
    const mine = kid === myKid;
    if (ev === 'pick' && mine) (v ? sfx.gold : sfx.pick)();
    if (ev === 'deliver') { if (mine || race.m.mode === 'coop') sfx.deliver(); race.pops.push({ x: SLEIGH.x, y: SLEIGH.y - 60, t: 0, txt: `+${v}`, c: col(kid) }); }
    if (ev === 'champ') { sfx.champ(); const p = m.p.find((q) => q[0] === kid); if (p) race.pops.push({ x: p[1], y: p[2] - 130, t: 0, txt: 'MÉGA BOOST 🍾', c: '#c9a227' }); }
    if (ev === 'boost') { if (mine) sfx.boost(kid === 'akino'); const p = m.p.find((q) => q[0] === kid); if (p) race.pops.push({ x: p[1], y: p[2] - 120, t: 0, txt: 'BOOST ⚡', c: '#2e5bd8' }); }
    if (ev === 'trap') { if (mine) sfx.trap(); const p = m.p.find((q) => q[0] === kid); if (p) { race.pops.push({ x: p[1], y: p[2] - 120, t: 0, txt: 'Piégé ! 💥', c: '#8e44ad' }); burst(p[1], p[2] - 40); } }
    if (ev === 'emo') { race.bubbles[kid] = { e: EMOS[v] || '🙂', t: performance.now() }; if (!mine) sfx.pick(); }
    if (ev === 'hit') { if (mine) sfx.hit(); const p = m.p.find((q) => q[0] === kid); if (p) race.pops.push({ x: p[1], y: p[2] - 120, t: 0, txt: 'Boum ! 🛷', c: '#c0392b' }); }
  }
  const dog = m.p.find((q) => q[0] === 'akino');
  if (dog && race.dogState !== dog[10]) { if (race.dogState === 2 && dog[10] === 0.5) toast('🐶 Akino est épuisé ! 🐢', 2000); race.dogState = dog[10]; }
  // HUD
  const tl = Math.ceil(m.tl); $('timer').textContent = tl; $('timer').style.color = tl <= 10 ? '#d62828' : '#b3202a';
  if (race.m.mode === 'coop') {
    const team = m.p.reduce((s, p) => s + p[7], 0);
    $('teamFill').style.width = Math.min(100, (100 * team) / race.m.target) + '%';
    $('teamTxt').textContent = `🎁 ${team} / ${race.m.target}`;
  } else {
    $('scores').innerHTML = m.p.slice().sort((a, b) => b[7] - a[7]).map((p) => `<span class="sc ${p[0] === myKid ? 'me' : ''}" style="--c:${col(p[0])}">${av(p[0])}${p[7]}</span>`).join('');
  }
}
function draw(t) {
  raf = requestAnimationFrame(draw);
  if (!race || !race.cur) return;
  const cw = cv.width, ch = cv.height, d = cw / cv.clientWidth;
  const hudH = $('hud').offsetHeight * d;
  const s = Math.min(cw / W, (ch - hudH) / H);
  const ox = (cw - W * s) / 2, oy = hudH + (ch - hudH - H * s) / 2;
  xform = { s, ox, oy, d };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0f3b2e'; ctx.fillRect(0, 0, cw, ch);
  ctx.setTransform(s, 0, 0, s, ox, oy);
  ctx.drawImage(bgCanvas, 0, 0);
  const a = Math.min(1, (performance.now() - race.curAt) / 66);
  const cur = race.cur, prev = race.prev;
  // cadeaux
  for (const [gid, gx, gy, gold, c, z, trap] of cur.g) {
    const sp = giftSprite(c, gold);
    if (trap && z <= 0) { // cadeau piégé : il tremble !
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(gx, gy + 24, 32, 10, 0, 0, 7); ctx.fill();
      const ph = t / 35 + gid, jig = Math.sin(t / 900 + gid) > -0.3 ? 1 : 0.25;
      ctx.save(); ctx.translate(gx + Math.sin(ph * 1.7) * 3 * jig, gy - 4 + Math.abs(Math.sin(ph)) * -4 * jig); ctx.rotate(Math.sin(ph) * 0.2 * jig);
      ctx.drawImage(sp, -36, -36, 72, 72); ctx.restore();
      continue;
    }
    if (z > 0) { // ombre qui grossit + cadeau qui tombe
      const k = 1 - z / 100;
      ctx.fillStyle = `rgba(0,0,0,${0.08 + 0.15 * k})`; ctx.beginPath(); ctx.ellipse(gx, gy + 22, 12 + 20 * k, 5 + 6 * k, 0, 0, 7); ctx.fill();
      ctx.drawImage(sp, gx - 36, gy - 40 - z * 7, 72, 72);
    } else {
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(gx, gy + 24, 32, 10, 0, 0, 7); ctx.fill();
      const bounce = gold ? Math.sin(t / 150) * 4 : 0;
      ctx.drawImage(sp, gx - 36, gy - 40 + bounce, 72, 72);
    }
  }
  // canettes BOOST
  for (const [, cx, cy, z, ch] of cur.c || []) {
    if (ch) { // bouteille de champagne : halo doré + étincelles
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, cy + 40, 22, 7, 0, 0, 7); ctx.fill();
      ctx.globalAlpha = 0.4 + 0.3 * Math.sin(t / 120); ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.arc(cx, cy - z * 7, 58, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      for (let k = 0; k < 4; k++) { const a2 = t / 300 + k * 1.57; ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('✨', cx + Math.cos(a2) * 50, cy - 10 + Math.sin(a2) * 50); }
      ctx.drawImage(champSprite(), cx - 25, cy - 70 - z * 7 + Math.sin(t / 180) * 3, 50, 100);
      continue;
    }
    ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, cy + 26, 20, 7, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t / 150); ctx.fillStyle = '#7fb2ff'; ctx.beginPath(); ctx.arc(cx, cy - z * 7, 46, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
    ctx.drawImage(canSprite(), cx - 28, cy - 44 - z * 7 + Math.sin(t / 200) * 3, 56, 84);
  }
  // luges folles
  cur.b.forEach(([bx, by, dir], i) => {
    if (prev && prev.b.length === cur.b.length) { bx = prev.b[i][0] + (bx - prev.b[i][0]) * a; }
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(bx, by + 30, 70, 11, 0, 0, 7); ctx.fill();
    ctx.save(); ctx.translate(bx, by); if (dir < 0) ctx.scale(-1, 1);
    ctx.drawImage(sledSprite(), -90, -112, 180, 150);
    ctx.restore();
  });
  // joueurs (triés par y pour la profondeur)
  const ps = cur.p.map((p) => {
    let [kid, x, y] = p;
    const q = prev && prev.p.find((pp) => pp[0] === kid);
    if (q) { x = q[1] + (x - q[1]) * a; y = q[2] + (y - q[2]) * a; }
    return { kid, x, y, face: p[3], carry: p[4], gold: p[5], st: p[6], on: p[8], boost: p[9], dog: p[10] };
  }).sort((u, v) => u.y - v.y);
  for (const p of ps) {
    const lp = race.lastPos[p.kid]; const moving = lp && Math.hypot(lp[0] - p.x, lp[1] - p.y) > 0.5; race.lastPos[p.kid] = [p.x, p.y];
    const bob = moving ? Math.abs(Math.sin(t / 90)) * 7 : 0;
    const me = p.kid === myKid;
    ctx.fillStyle = me ? col(p.kid) + '88' : 'rgba(0,0,0,.18)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 52, 62, 16, 0, 0, 7); ctx.fill();
    if (p.boost) { // traînée de vitesse
      ctx.strokeStyle = p.boost === 2 ? '#f5c518' : '#4f7cf0'; ctx.lineWidth = p.boost === 2 ? 9 : 6; ctx.globalAlpha = 0.7;
      for (let i = 0; i < 3; i++) { const yy = p.y - 40 + i * 28 - bob, xx = p.x - p.face * 90; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - p.face * (40 + 20 * Math.sin(t / 60 + i)), yy); ctx.stroke(); }
      ctx.globalAlpha = 1;
    }
    if (p.st === 2 && Math.floor(t / 100) % 2) ctx.globalAlpha = 0.4;
    if (!p.on) ctx.globalAlpha = 0.35;
    // cadeaux portés (derrière le cavalier)
    for (let i = 0; i < p.carry; i++) ctx.drawImage(giftSprite(i % 3, p.gold && i === p.carry - 1), p.x - p.face * 60 - 22, p.y - 40 - i * 30 - bob, 44, 44);
    ctx.save(); ctx.translate(p.x, p.y - bob); if (p.face < 0) ctx.scale(-1, 1);
    ctx.drawImage(sprites[p.kid], -88, -122, 180, 198);
    ctx.restore();
    ctx.globalAlpha = 1;
    if (p.boost || (p.dog && p.dog !== 1)) { ctx.font = '30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(p.boost === 2 ? '🍾' : p.boost ? '⚡' : p.dog > 1 ? '🚀' : '🐢', p.x + 70, p.y - 100 - bob); }
    if (p.st === 1) { ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('💫', p.x + Math.sin(t / 80) * 20, p.y - 120); }
    // étiquette du prénom
    ctx.font = 'bold 26px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
    const label = me ? `${name(p.kid)} (toi)` : name(p.kid), lw = ctx.measureText(label).width + 20;
    ctx.fillStyle = col(p.kid); roundRect(p.x - lw / 2, p.y + 70, lw, 34, 17); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(label, p.x, p.y + 96);
    const bu = race.bubbles[p.kid];
    if (bu && performance.now() - bu.t < 2200) { // bulle de réaction
      const age = (performance.now() - bu.t) / 2200, sc = Math.min(1, age * 8), by = p.y - 205 - bob - age * 20;
      ctx.globalAlpha = age > 0.8 ? (1 - age) * 5 : 1;
      ctx.fillStyle = '#fff'; ctx.strokeStyle = col(p.kid); ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(p.x + 40, by, 38 * sc, 0, 7); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.x + 22, by + 30 * sc); ctx.lineTo(p.x + 12, by + 52 * sc); ctx.lineTo(p.x + 40, by + 36 * sc); ctx.fill();
      ctx.font = `${Math.round(44 * sc)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#000'; ctx.fillText(bu.e, p.x + 40, by + 2); ctx.textBaseline = 'alphabetic';
      ctx.globalAlpha = 1;
    }
    if (me) { ctx.fillStyle = col(p.kid); ctx.beginPath(); ctx.moveTo(p.x - 14, p.y - 150 - bob); ctx.lineTo(p.x + 14, p.y - 150 - bob); ctx.lineTo(p.x, p.y - 130 - bob); ctx.fill(); }
  }
  // repère du doigt
  if (target && dragging) { ctx.strokeStyle = col(myKid) || '#fff'; ctx.lineWidth = 5; ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(target[0], target[1], 26 + Math.sin(t / 120) * 4, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
  // confettis des cadeaux piégés
  for (const q of race.parts) { q.x += q.vx / 60; q.y += q.vy / 60; q.vy += 900 / 60; q.t += 1 / 60; ctx.globalAlpha = Math.max(0, 1 - q.t / 1.1); ctx.fillStyle = q.c; ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.t * 8 + q.r); ctx.fillRect(-7, -4, 14, 8); ctx.restore(); }
  ctx.globalAlpha = 1; race.parts = race.parts.filter((q) => q.t < 1.1);
  // textes flottants
  ctx.font = 'bold 40px Trebuchet MS, sans-serif'; ctx.textAlign = 'center';
  for (const pp of race.pops) { pp.t += 1 / 60; ctx.globalAlpha = Math.max(0, 1 - pp.t); ctx.fillStyle = pp.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.strokeText(pp.txt, pp.x, pp.y - pp.t * 80); ctx.fillText(pp.txt, pp.x, pp.y - pp.t * 80); }
  ctx.globalAlpha = 1; race.pops = race.pops.filter((pp) => pp.t < 1);
  // flocons
  ctx.fillStyle = '#ffffffcc';
  for (const f of race.flakes) { f.y += f.r * 0.6; if (f.y > H) f.y = 0; ctx.beginPath(); ctx.arc(f.x + Math.sin(t / 900 + f.r) * 20, f.y, f.r, 0, 7); ctx.fill(); }
}
function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

// ---------------- commandes ----------------
let joyO = null, inVec = [0, 0], lastSent = 0, sentVec = '0,0';
function setJoy(o) { joyO = o; $('joy').style.display = o ? 'block' : 'none'; if (!o) { inVec = [0, 0]; pushInput(true); } else { $('joy').style.left = o[0] + 'px'; $('joy').style.top = o[1] + 'px'; $('joyK').style.transform = ''; } }
function moveJoy(x, y) {
  if (!joyO) return; let dx = x - joyO[0], dy = y - joyO[1]; const l = Math.hypot(dx, dy), R = 55;
  if (l > R) { dx = (dx / l) * R; dy = (dy / l) * R; }
  $('joyK').style.transform = `translate(${dx}px,${dy}px)`;
  inVec = l < 6 ? [0, 0] : [dx / R, dy / R]; pushInput();
}
function pushInput(force) {
  const key = inVec.map((v) => v.toFixed(2)).join(',');
  const now = performance.now();
  if (key === sentVec || (!force && now - lastSent < 45)) { if (key !== sentVec) setTimeout(() => pushInput(true), 50); return; }
  sentVec = key; lastSent = now; send({ t: 'in', x: +inVec[0].toFixed(2), y: +inVec[1].toFixed(2) });
}
// suivre le doigt : on envoie le point visé sur le terrain
let xform = null, target = null, lastTo = 0, toTimer = 0;
function aim(e) {
  if (!xform) return;
  const fx = (e.clientX * xform.d - xform.ox) / xform.s, fy = (e.clientY * xform.d - xform.oy) / xform.s;
  target = [fx, fy];
  const now = performance.now(); clearTimeout(toTimer);
  const go = () => { lastTo = performance.now(); send({ t: 'to', x: Math.round(target[0]), y: Math.round(target[1]) }); };
  if (now - lastTo > 50) go(); else toTimer = setTimeout(go, 50);
}
let dragging = false;
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); cv.setPointerCapture(e.pointerId); dragging = true; aim(e); });
cv.addEventListener('pointermove', (e) => { e.preventDefault(); if (dragging) aim(e); });
cv.addEventListener('pointerup', () => { dragging = false; });
cv.addEventListener('pointercancel', () => { dragging = false; });
const keys = new Set();
addEventListener('keydown', (e) => { if (currentScreen !== 'race') return; keys.add(e.key); keyVec(); });
addEventListener('keyup', (e) => { keys.delete(e.key); if (currentScreen === 'race') keyVec(); });
function keyVec() {
  const x = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0), y = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
  const l = Math.hypot(x, y) || 1; inVec = [x / l, y / l]; pushInput(true);
}

// ---------------- quiz ----------------
let quizN = null, myAns = null;
function showQuestion(m) {
  quizN = m.n; myAns = null;
  $('qNum').textContent = `${m.bt ? '🎵 Morceau' : 'Question'} ${m.num} / ${m.total}`;
  $('quiz').classList.toggle('bt', !!m.bt);
  $('qText').textContent = m.q; $('qFact').textContent = m.bt ? (role === 'host' ? '🔊 Monte le son, c\'est ton téléphone qui joue la musique !' : '🔊 Écoute le téléphone de celui qui a créé la partie') : ''; $('qWho').innerHTML = '';
  $('qAns').innerHTML = '';
  m.a.forEach((txt, i) => {
    const b = document.createElement('button'); b.className = 'c' + i;
    b.innerHTML = `<span class="l">${'ABCD'[i]}</span><span></span>`; b.lastChild.textContent = txt;
    b.onclick = () => {
      if (myAns !== null) return; myAns = i; send({ t: 'ans', n: quizN, i });
      [...$('qAns').children].forEach((x, j) => x.classList.add(j === i ? 'mine' : 'dim'));
      $('qFact').textContent = 'Réponse envoyée ! On attend les autres…';
    };
    $('qAns').appendChild(b);
  });
  const f = $('qFill'); f.style.transition = 'none'; f.style.width = '100%';
  requestAnimationFrame(() => requestAnimationFrame(() => { f.style.transition = `width ${m.ms / 1000}s linear`; f.style.width = '0%'; }));
  show('quiz');
}
function quizAnswered(kids) { $('qWho').innerHTML = kids.length ? `<div class="hint">Ont répondu :</div>${kids.map(mini).join('')}` : ''; }
function quizReveal(m) {
  if (currentScreen !== 'quiz' || quizN !== m.n) { $('qNum').textContent = ''; $('qText').textContent = ''; $('qAns').innerHTML = ''; show('quiz'); }
  const f = $('qFill'); f.style.transition = 'none'; f.style.width = '0%';
  [...$('qAns').children].forEach((b, j) => { b.classList.remove('dim'); b.classList.add(j === m.c ? 'good' : 'bad'); b.onclick = null; if (j === myAns) b.classList.add('mine'); });
  if (myAns !== null || m.picks[myKid] !== undefined) (m.good.includes(myKid) ? sfx.good : sfx.bad)();
  $('qFact').textContent = (m.bt ? '' : '💡 ') + m.f;
  let who = m.good.length ? `<div class="hint">Bonne réponse :</div>${m.good.map(mini).join('')}` : '<div class="hint">Personne n\'a trouvé ! 😅</div>';
  if (m.mode === 'coop') who += `<div class="hint" style="margin-top:8px">⏱️ Bonus pour la prochaine manche : <b>+${m.bonus} s</b></div>`;
  else if (m.first) who += `<div class="hint" style="margin-top:8px">⚡ ${name(m.first)} a été le plus rapide (+3)</div>`;
  $('qWho').innerHTML = who;
}

// ---------------- classements ----------------
function showStandings(m) {
  stopRace();
  let h;
  if (m.mode === 'coop') {
    h = `<h2>Fin de la manche ${m.round} !</h2><div class="msg">L'équipe a livré <b>${m.team}</b> points de cadeaux sur ${m.target}</div>
      <div class="stars">${'⭐'.repeat(m.stars)}${'☆'.repeat(3 - m.stars)}</div>
      <div class="row">${m.scores.map((s) => chip(s.kid) .replace('</div>' + name(s.kid), `</div>${name(s.kid)}<br>🎁 ${s.round}`)).join('')}</div>
      <div class="hint">${m.stars === 3 ? 'Mission accomplie, le Père Noël est fier de vous ! 🎅' : m.round < m.rounds ? 'Le quiz peut vous faire gagner du temps pour la suite !' : ''}</div>`;
    if (m.stars) sfx.fanfare();
  } else {
    h = `<h2>Classement après la manche ${m.round}</h2><div class="list">${m.scores.map((s, i) => `<div class="line" style="background:${col(s.kid)}55"><span class="rank">${['🥇', '🥈', '🥉'][i] || i + 1}</span>${mini(s.kid)}<span class="name">${name(s.kid)}${s.kid === myKid ? ' (toi)' : ''}</span><span class="pts">${s.total} <span class="plus">(+${s.round})</span></span></div>`).join('')}</div>`;
    sfx.fanfare();
  }
  $('stand').innerHTML = h; show('stand');
}
function showFinal(m) {
  stopRace();
  let h;
  if (m.mode === 'coop') {
    const tot = m.stars.reduce((a, b) => a + b, 0);
    h = `<div style="font-size:60px">🎅🛷🎁</div><h1>Bravo l'équipe !</h1>
      <div class="stars">⭐ ${tot} / ${m.maxStars}</div>
      <div class="msg">${tot >= m.maxStars - 1 ? 'Tous les cadeaux sont livrés, Noël est sauvé !' : tot >= m.maxStars / 2 ? 'Beau travail ! Encore une partie pour décrocher toutes les étoiles ?' : 'Le Père Noël compte sur vous pour une revanche !'}</div>
      <div class="row">${m.scores.map((s) => chip(s.kid)).join('')}</div>`;
  } else {
    const top = m.scores.slice(0, 3), order = [1, 0, 2].filter((i) => top[i]);
    const hgt = [130, 95, 70];
    h = `<h1>🏆 Champion${m.scores[0] && kidInfo(m.scores[0].kid).fem ? 'ne' : ''} de Noël !</h1>
      <div class="podium">${order.map((i) => `<div class="pl" style="--c:${col(top[i].kid)}"><div class="av">${av(top[i].kid)}</div>${name(top[i].kid)}<br>${top[i].total} pts<div class="blk" style="height:${hgt[i]}px">${i + 1}</div></div>`).join('')}</div>
      <div class="list">${m.scores.slice(3).map((s, i) => `<div class="line"><span class="rank">${i + 4}</span>${mini(s.kid)}<span class="name">${name(s.kid)}</span><span class="pts">${s.total}</span></div>`).join('')}</div>
      <div class="hint">Course + quiz additionnés</div>`;
  }
  if (m.trophies && m.trophies.length) {
    h += `<h2 style="margin:18px 0 6px">🏅 Les trophées</h2><div class="trophies">${m.trophies.map((tr, i) => `<div class="tro" style="animation-delay:${0.3 + i * 0.25}s"><span class="te">${tr.emoji}</span><div class="tt"><b>${tr.title}</b><br>${tr.kids.map((k) => `${mini(k)} ${name(k)}`).join(' & ')}<div class="td">${tr.desc}</div></div></div>`).join('')}</div>`;
  }
  if (REC.enabled()) h += `<button class="ghost" id="bMonthF">🏆 Classement du mois</button>`;
  h += role === 'host' ? `<button class="green" id="bAgain">Rejouer 🔁</button>` : `<div class="hint" style="margin-top:16px">⏳ ${'L\'hôte'} peut relancer une partie</div>`;
  h += `<button class="ghost" id="bHome">🏠 Menu principal</button>`;
  $('final').innerHTML = h; show('final');
  if ($('bAgain')) $('bAgain').onclick = () => send({ t: 'again' });
  $('bHome').onclick = goHome;
  if ($('bMonthF')) $('bMonthF').onclick = () => setTimeout(showMonth, 600); // laisse le temps à l'hôte d'enregistrer
  sfx.fanfare(); confetti();
}
// retour à l'accueil : on quitte la partie proprement en rechargeant la page (sans le code de salon)
function goHome() {
  const q = new URLSearchParams(location.search); q.delete('code');
  const qs = q.toString(); location.href = location.pathname + (qs ? '?' + qs : '');
}
function confetti() {
  const cs = ['#d62828', '#f5c518', '#27ae60', '#2e86de', '#fff'];
  for (let i = 0; i < 80; i++) {
    const e = document.createElement('div'); e.className = 'confetti';
    e.style.left = Math.random() * 100 + 'vw'; e.style.background = cs[i % 5]; e.style.animationDuration = 2 + Math.random() * 3 + 's'; e.style.animationDelay = Math.random() * 1.5 + 's';
    document.body.appendChild(e); setTimeout(() => e.remove(), 7000);
  }
}
