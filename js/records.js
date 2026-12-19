// Classement du mois : résultats partagés en ligne (Firebase Realtime Database, API REST).
// Chaque partie terminée est enregistrée par le téléphone qui l'a créée ; les parties
// de plus de KEEP_DAYS jours sont effacées automatiquement.
import * as C from './config.js';

const DAY = 86400000;
const testDb = () => { const q = new URLSearchParams(location.search); return q.get('local') === '1' ? q.get('dburl') : null; };
const base = () => (testDb() || C.RESULTS_DB_URL || '').replace(/\/+$/, '');
export const enabled = () => !!base();
const url = (p) => `${base()}/pinouille/${p}.json`;

export async function saveGame(final) {
  if (!enabled()) return;
  const q = new URLSearchParams(location.search);
  if (q.get('local') === '1' && q.get('db') !== '1') return; // pas d'enregistrement pendant les tests
  const troph = {};
  for (const t of final.trophies || []) for (const k of t.kids) troph[k] = (troph[k] || 0) + 1;
  const rec = {
    at: Date.now(), mode: final.mode,
    stars: final.mode === 'coop' ? final.stars.reduce((a, b) => a + b, 0) : null,
    players: final.scores.map((s, i) => ({ kid: s.kid, total: s.total, rank: i + 1, trophies: troph[s.kid] || 0 })),
  };
  try { await fetch(url('games'), { method: 'POST', body: JSON.stringify(rec) }); } catch (e) { /* hors ligne : tant pis */ }
  purge();
}

async function fetchGames() {
  const r = await fetch(url('games'));
  if (!r.ok) throw new Error('db ' + r.status);
  return (await r.json()) || {};
}

// efface les parties trop anciennes (un seul appel)
export async function purge() {
  try {
    const games = await fetchGames(), lim = Date.now() - C.RESULTS_KEEP_DAYS * DAY, del = {};
    for (const [k, g] of Object.entries(games)) if (!g || !(g.at >= lim)) del[k] = null;
    if (Object.keys(del).length) await fetch(url('games'), { method: 'PATCH', body: JSON.stringify(del) });
  } catch (e) {}
}

// cumul par joueur sur les KEEP_DAYS derniers jours
export async function monthTable() {
  const games = Object.values(await fetchGames()), lim = Date.now() - C.RESULTS_KEEP_DAYS * DAY;
  const by = {};
  let n = 0;
  for (const g of games) {
    if (!g || !(g.at >= lim) || !Array.isArray(g.players)) continue;
    n++;
    for (const p of g.players) {
      const s = (by[p.kid] ||= { kid: p.kid, games: 0, wins: 0, points: 0, best: 0, trophies: 0 });
      s.games++; s.points += p.total | 0; s.best = Math.max(s.best, p.total | 0); s.trophies += p.trophies | 0;
      if (g.mode === 'versus' && p.rank === 1 && g.players.length > 1) s.wins++;
    }
  }
  const rows = Object.values(by).sort((a, b) => b.wins - a.wins || b.points - a.points);
  return { rows, games: n };
}
