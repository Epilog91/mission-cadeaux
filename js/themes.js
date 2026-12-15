// Fonds d'écran de Noël (dessinés sur un canevas W x H, vue de dessus).
// Le terrain central reste clair pour bien voir cadeaux, canettes et luges.
import { W, H } from './host.js';

export const THEMES = [
  { id: 'classique', name: 'Noël enneigé', emoji: '🎄' },
  { id: 'japon', name: 'Noël japonais', emoji: '⛩️' },
  { id: 'montagne', name: 'Noël à la montagne', emoji: '🏔️' },
  { id: 'veretz', name: 'Noël à Véretz', emoji: '🏰' },
];

function rng(seed) { return () => ((seed = (seed * 9301 + 49297) % 233280) / 233280); }

// ---------- éléments communs ----------
function sapin(x, tx, ty, s, deco = false, r = Math.random) {
  x.fillStyle = '#6b4226'; x.fillRect(tx - 5 * s, ty + 18 * s, 10 * s, 12 * s);
  x.fillStyle = '#1e7d4a';
  for (let i = 0; i < 3; i++) { x.beginPath(); x.moveTo(tx, ty - 34 * s + i * 14 * s); x.lineTo(tx - (20 + i * 6) * s, ty + (i * 14 - 4) * s); x.lineTo(tx + (20 + i * 6) * s, ty + (i * 14 - 4) * s); x.fill(); }
  x.fillStyle = '#fff'; x.beginPath(); x.moveTo(tx, ty - 34 * s); x.lineTo(tx - 8 * s, ty - 22 * s); x.lineTo(tx + 8 * s, ty - 22 * s); x.fill();
  if (deco) {
    const cs = ['#e63946', '#f5c518', '#3a86ff', '#ff7bd1'];
    for (let i = 0; i < 6; i++) { x.fillStyle = cs[i % 4]; x.beginPath(); x.arc(tx + (r() - 0.5) * 34 * s, ty - 18 * s + r() * 30 * s, 2.6 * s, 0, 7); x.fill(); }
    x.fillStyle = '#f5c518'; star(x, tx, ty - 36 * s, 6 * s);
  }
}
function star(x, cx, cy, R) {
  x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * 0.45 : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill();
}
function neigeSol(x, top, bot, r, col = '#c9dcee', n = 70) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = col; for (let i = 0; i < n; i++) { x.beginPath(); x.ellipse(r() * W, r() * H, 20 + r() * 40, 6 + r() * 8, 0, 0, 7); x.fill(); }
}
function guirlande(x, x1, y1, x2, y2, sag, r) {
  x.strokeStyle = '#2b3a2e'; x.lineWidth = 2; x.beginPath(); x.moveTo(x1, y1); x.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2); x.stroke();
  const cs = ['#ffd84a', '#ff5d5d', '#7fd1ff', '#9dff8a'];
  for (let i = 1; i < 12; i++) {
    const t = i / 12, px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2, py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + sag) + t * t * y2;
    x.fillStyle = cs[i % 4] + '55'; x.beginPath(); x.arc(px, py + 4, 7, 0, 7); x.fill();
    x.fillStyle = cs[i % 4]; x.beginPath(); x.arc(px, py + 4, 3.5, 0, 7); x.fill();
  }
}

// ---------- 1. Noël enneigé (l'original) ----------
function classique(x) {
  const r = rng(7);
  neigeSol(x, '#f4f9ff', '#dceaf7', r);
  for (let i = 0; i < 7; i++) { sapin(x, 30 + i * 100, 26, 0.8); sapin(x, 60 + i * 100, H - 22, 0.8); }
}

// ---------- 2. Noël japonais ----------
function japon(x) {
  const r = rng(21);
  neigeSol(x, '#fbf7f4', '#efe6ea', r, '#e6dbe2', 40);
  // gravier ratissé (jardin zen) autour de pierres
  const zen = (cx, cy, rr) => {
    x.strokeStyle = '#d8cdd4'; x.lineWidth = 2.5;
    for (let k = 1; k <= 4; k++) { x.beginPath(); x.ellipse(cx, cy, rr + k * 11, (rr + k * 11) * 0.7, 0, 0, 7); x.stroke(); }
    x.fillStyle = '#8d8a93'; x.beginPath(); x.ellipse(cx, cy, rr, rr * 0.7, 0, 0, 7); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - 3, cy - 4, rr * 0.8, rr * 0.45, 0, 0, 7); x.fill();
  };
  zen(150, 330, 16); zen(500, 820, 18); zen(470, 300, 12); zen(170, 860, 13);
  // bassin gelé avec carpes koï (en bas à gauche)
  x.fillStyle = '#9fc9e0'; x.beginPath(); x.ellipse(70, 1000, 95, 60, 0.2, 0, 7); x.fill();
  x.fillStyle = '#c9e5f2'; x.beginPath(); x.ellipse(60, 990, 70, 40, 0.2, 0, 7); x.fill();
  [[40, 1000, '#ff8c2a'], [95, 985, '#ffffff'], [75, 1020, '#ff5a3c']].forEach(([kx, ky, c]) => {
    x.fillStyle = c; x.globalAlpha = 0.75; x.beginPath(); x.ellipse(kx, ky, 14, 6, 0.4, 0, 7); x.fill();
    x.beginPath(); x.moveTo(kx - 12, ky - 4); x.lineTo(kx - 22, ky - 10); x.lineTo(kx - 20, ky + 2); x.fill(); x.globalAlpha = 1;
  });
  x.strokeStyle = '#ffffffaa'; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 970); x.lineTo(60, 990); x.lineTo(110, 975); x.stroke();
  // pont rouge au-dessus du bassin
  x.fillStyle = '#c8102e'; x.fillRect(120, 990, 60, 12); x.fillStyle = '#fff'; x.fillRect(120, 988, 60, 3);
  // torii rouge en haut au centre
  const torii = (cx, cy, s) => {
    x.fillStyle = '#c8102e';
    x.fillRect(cx - 52 * s, cy - 10 * s, 12 * s, 70 * s); x.fillRect(cx + 40 * s, cy - 10 * s, 12 * s, 70 * s);
    x.fillRect(cx - 62 * s, cy + 4 * s, 124 * s, 8 * s);
    x.fillStyle = '#222'; x.beginPath(); x.moveTo(cx - 80 * s, cy - 22 * s); x.quadraticCurveTo(cx, cy - 12 * s, cx + 80 * s, cy - 22 * s); x.lineTo(cx + 74 * s, cy - 10 * s); x.quadraticCurveTo(cx, cy - 2 * s, cx - 74 * s, cy - 10 * s); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - 80 * s, cy - 22 * s); x.quadraticCurveTo(cx, cy - 12 * s, cx + 80 * s, cy - 22 * s); x.lineTo(cx + 78 * s, cy - 26 * s); x.quadraticCurveTo(cx, cy - 18 * s, cx - 78 * s, cy - 26 * s); x.fill();
  };
  // lanternes de pierre (tōrō) coiffées de neige
  const toro = (cx, cy, s) => {
    x.fillStyle = '#7d7a82'; x.fillRect(cx - 4 * s, cy, 8 * s, 22 * s); x.fillRect(cx - 12 * s, cy + 20 * s, 24 * s, 6 * s);
    x.fillStyle = '#9a96a0'; x.fillRect(cx - 10 * s, cy - 14 * s, 20 * s, 14 * s);
    x.fillStyle = '#ffcf5a'; x.fillRect(cx - 5 * s, cy - 11 * s, 10 * s, 8 * s);
    x.fillStyle = '#6e6a74'; x.beginPath(); x.moveTo(cx - 18 * s, cy - 14 * s); x.lineTo(cx, cy - 28 * s); x.lineTo(cx + 18 * s, cy - 14 * s); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - 14 * s, cy - 16 * s); x.lineTo(cx, cy - 30 * s); x.lineTo(cx + 14 * s, cy - 16 * s); x.quadraticCurveTo(cx, cy - 20 * s, cx - 14 * s, cy - 16 * s); x.fill();
  };
  // pruniers en fleurs (ume) : branches sombres + fleurs roses
  const ume = (cx, cy, s) => {
    x.strokeStyle = '#4a2f2a'; x.lineCap = 'round';
    const br = (bx, by, a, len, w, d) => {
      if (d > 4) return; const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
      x.lineWidth = w; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke();
      if (d > 1) { x.fillStyle = r() < 0.5 ? '#ff9ec7' : '#ffc4dd'; x.beginPath(); x.arc(ex, ey, 5 * s, 0, 7); x.fill(); x.fillStyle = '#fff'; x.fillRect(ex - 1, ey - 1, 2, 2); }
      br(ex, ey, a - 0.5 + r() * 0.3, len * 0.72, w * 0.65, d + 1); br(ex, ey, a + 0.4 + r() * 0.3, len * 0.7, w * 0.65, d + 1);
    };
    br(cx, cy, -Math.PI / 2 + (r() - 0.5) * 0.5, 34 * s, 7 * s, 0);
  };
  // sapins enneigés taillés (pins japonais) + lanternes en bordure
  for (let i = 0; i < 4; i++) { toro(20, 200 + i * 230, 1); toro(W - 20, 160 + i * 230, 1); }
  ume(560, 1060, 1.2); ume(600, 990, 0.9); ume(40, 150, 0.9); ume(600, 120, 1);
  torii(320, 40, 0.9);
  sapin(x, 200, 40, 0.75, true, r); sapin(x, 440, 40, 0.75, true, r);
  // lampions (chōchin) sur un fil en bas
  x.strokeStyle = '#333'; x.lineWidth = 2; x.beginPath(); x.moveTo(190, H - 50); x.quadraticCurveTo(360, H - 20, 520, H - 50); x.stroke();
  for (let i = 0; i < 6; i++) {
    const t = (i + 0.5) / 6, px = 190 + t * 330, py = H - 50 + 4 * t * (1 - t) * 15 + 12;
    x.fillStyle = 'rgba(255,90,60,.25)'; x.beginPath(); x.arc(px, py, 16, 0, 7); x.fill();
    x.fillStyle = i % 2 ? '#e63946' : '#fff3e0'; x.beginPath(); x.ellipse(px, py, 9, 12, 0, 0, 7); x.fill();
    x.fillStyle = '#222'; x.fillRect(px - 6, py - 13, 12, 3); x.fillRect(px - 6, py + 10, 12, 3);
  }
  x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillStyle = '#c8102e99'; x.fillText('メリークリスマス', 320, 165);
}

// ---------- 3. Noël à la montagne ----------
function montagne(x) {
  const r = rng(33);
  neigeSol(x, '#ffffff', '#e3eef8', r, '#d6e4f1', 50);
  // sommets en haut
  x.fillStyle = '#a9c2db'; x.beginPath(); x.moveTo(0, 95);
  [[60, 20], [130, 70], [210, 5], [290, 65], [360, 25], [440, 80], [520, 10], [600, 60], [640, 35]].forEach(([px, py]) => x.lineTo(px, py)); x.lineTo(640, 95); x.fill();
  x.fillStyle = '#fff'; [[60, 20], [210, 5], [360, 25], [520, 10]].forEach(([px, py]) => { x.beginPath(); x.moveTo(px - 22, py + 26); x.lineTo(px, py); x.lineTo(px + 24, py + 28); x.lineTo(px + 8, py + 20); x.lineTo(px - 6, py + 30); x.fill(); });
  // traces de ski
  x.strokeStyle = '#cfdcea'; x.lineWidth = 3;
  for (const [sx, k] of [[120, 1], [470, -1]]) for (const off of [0, 9]) {
    x.beginPath(); x.moveTo(sx + off, 110); for (let y = 110; y < H - 80; y += 20) x.lineTo(sx + off + Math.sin(y / 70) * 45 * k, y); x.stroke();
  }
  // lac gelé avec patineurs (traces)
  x.fillStyle = '#bfe0f2'; x.beginPath(); x.ellipse(540, 960, 80, 52, -0.2, 0, 7); x.fill();
  x.strokeStyle = '#ffffffcc'; x.lineWidth = 2; for (let k = 0; k < 3; k++) { x.beginPath(); x.ellipse(540, 960, 30 + k * 14, 18 + k * 9, r(), 0, 5); x.stroke(); }
  // chalets enneigés avec fenêtres allumées
  const chalet = (cx, cy, s) => {
    x.fillStyle = '#7a4a2a'; x.fillRect(cx - 34 * s, cy - 10 * s, 68 * s, 44 * s);
    x.strokeStyle = '#5b351c'; x.lineWidth = 2; for (let k = 0; k < 5; k++) { x.beginPath(); x.moveTo(cx - 34 * s, cy - 2 * s + k * 9 * s); x.lineTo(cx + 34 * s, cy - 2 * s + k * 9 * s); x.stroke(); }
    x.fillStyle = '#ffd46b'; x.fillRect(cx - 24 * s, cy + 4 * s, 13 * s, 12 * s); x.fillRect(cx + 11 * s, cy + 4 * s, 13 * s, 12 * s);
    x.fillStyle = '#4a2c18'; x.fillRect(cx - 6 * s, cy + 12 * s, 12 * s, 22 * s);
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(cx - 46 * s, cy - 6 * s); x.lineTo(cx, cy - 38 * s); x.lineTo(cx + 46 * s, cy - 6 * s); x.lineTo(cx + 40 * s, cy); x.lineTo(cx, cy - 28 * s); x.lineTo(cx - 40 * s, cy); x.fill();
    x.fillStyle = '#ffffffaa'; x.fillRect(cx + 18 * s, cy - 40 * s, 8 * s, 18 * s);
    // fumée
    x.fillStyle = '#e8eef4aa'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + 22 * s + k * 5 * s, cy - 48 * s - k * 10 * s, (5 + k * 2) * s, 0, 7); x.fill(); }
  };
  chalet(70, 1040, 1); chalet(190, 1060, 0.8); chalet(590, 150, 0.8);
  // forêt d'épicéas sur les côtés
  for (let i = 0; i < 9; i++) { sapin(x, 18 + (i % 2) * 10, 160 + i * 95, 0.6 + r() * 0.2); sapin(x, W - 18 - (i % 2) * 10, 250 + i * 85, 0.6 + r() * 0.2); }
  // bonhomme de neige
  x.fillStyle = '#fff'; x.strokeStyle = '#c8d6e5'; x.lineWidth = 2;
  [[430, 1050, 20], [430, 1022, 14]].forEach(([bx, by, br]) => { x.beginPath(); x.arc(bx, by, br, 0, 7); x.fill(); x.stroke(); });
  x.fillStyle = '#222'; x.fillRect(420, 1000, 20, 6); x.fillRect(424, 988, 12, 12); x.fillStyle = '#ff8c2a'; x.beginPath(); x.moveTo(430, 1022); x.lineTo(444, 1025); x.lineTo(430, 1027); x.fill();
  x.fillStyle = '#e63946'; x.fillRect(418, 1032, 24, 5);
  // télésiège (câble + sièges) juste sous les sommets
  x.strokeStyle = '#555'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 125); x.lineTo(640, 100); x.stroke();
  for (let k = 0; k < 5; k++) { const px = 60 + k * 130, py = 125 - (px / 640) * 25; x.strokeStyle = '#555'; x.beginPath(); x.moveTo(px, py); x.lineTo(px, py + 14); x.stroke(); x.fillStyle = ['#e63946', '#3a86ff', '#f5c518'][k % 3]; x.fillRect(px - 9, py + 14, 18, 7); }
}

// ---------- 4. Noël à Véretz (Indre-et-Loire, au bord du Cher) ----------
function veretz(x) {
  const r = rng(37);
  neigeSol(x, '#f7f5ef', '#e9e6dc', r, '#e2ddd0', 45);
  // le Cher sur la droite, avec glaçons et une toue cabanée
  const rv = x.createLinearGradient(585, 0, 640, 0); rv.addColorStop(0, '#7fb0c9'); rv.addColorStop(1, '#4f86a6');
  x.fillStyle = rv; x.beginPath(); x.moveTo(640, 100); x.lineTo(598, 100);
  for (let y = 100; y <= H; y += 40) x.lineTo(596 + Math.sin(y / 90) * 8, y); x.lineTo(640, H); x.fill();
  x.fillStyle = '#e8f3f8'; for (let i = 0; i < 10; i++) { x.beginPath(); x.ellipse(612 + r() * 22, 150 + r() * 900, 6 + r() * 6, 3 + r() * 3, r(), 0, 7); x.fill(); }
  // toue (bateau traditionnel de Loire)
  x.save(); x.translate(620, 760); x.rotate(Math.PI / 2);
  x.fillStyle = '#5b3a24'; x.beginPath(); x.moveTo(-50, 0); x.lineTo(40, 0); x.lineTo(54, -8); x.lineTo(40, 9); x.lineTo(-50, 9); x.fill();
  x.fillStyle = '#7a5434'; x.fillRect(-36, -12, 34, 12); x.fillStyle = '#fff'; x.fillRect(-38, -15, 38, 4); x.restore();
  // quai planté de platanes
  x.fillStyle = '#d9d2c0'; x.fillRect(578, 100, 10, H - 100);
  // silhouette du village en haut : maisons en tuffeau, toits d'ardoise
  x.fillStyle = '#efe6cf'; x.fillRect(0, 0, W, 92);
  const maison = (mx, w, h, toit) => {
    x.fillStyle = '#ece0bf'; x.fillRect(mx, 92 - h, w, h);
    x.fillStyle = '#4f5966'; x.beginPath(); x.moveTo(mx - 4, 94 - h); x.lineTo(mx + w / 2, 94 - h - toit); x.lineTo(mx + w + 4, 94 - h); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(mx + 2, 92 - h); x.lineTo(mx + w / 2, 92 - h - toit + 6); x.lineTo(mx + w - 2, 92 - h); x.lineTo(mx + w / 2, 96 - h - toit + 10); x.fill();
    x.fillStyle = '#ffd46b'; for (let k = 0; k < Math.floor(w / 22); k++) x.fillRect(mx + 7 + k * 22, 92 - h + 10, 9, 12);
  };
  // château de Véretz (corps de logis + tours) à gauche
  x.fillStyle = '#e9dcb6'; x.fillRect(20, 36, 150, 56);
  x.fillStyle = '#4f5966'; x.beginPath(); x.moveTo(16, 38); x.lineTo(40, 20); x.lineTo(150, 20); x.lineTo(174, 38); x.fill();
  [[22, 20], [150, 20]].forEach(([tx]) => {
    x.fillStyle = '#e3d4a8'; x.fillRect(tx - 4, 34, 26, 58);
    x.fillStyle = '#3f4854'; x.beginPath(); x.moveTo(tx - 8, 36); x.lineTo(tx + 9, 4); x.lineTo(tx + 26, 36); x.fill();
    x.fillStyle = '#fff'; x.beginPath(); x.moveTo(tx - 2, 34); x.lineTo(tx + 9, 12); x.lineTo(tx + 20, 34); x.lineTo(tx + 9, 24); x.fill();
  });
  x.fillStyle = '#ffd46b'; for (let k = 0; k < 5; k++) { x.fillRect(48 + k * 20, 48, 8, 13); x.fillRect(48 + k * 20, 68, 8, 13); }
  x.fillStyle = '#d6c79c'; x.fillRect(10, 88, 175, 6); // terrasse
  // église Notre-Dame et son clocher au milieu
  x.fillStyle = '#e6d9b4'; x.fillRect(300, 50, 70, 42); x.fillRect(278, 36, 26, 56);
  x.fillStyle = '#4f5966'; x.beginPath(); x.moveTo(274, 38); x.lineTo(291, 8); x.lineTo(308, 38); x.fill(); x.fillRect(296, 44, 78, 8);
  x.fillStyle = '#f5c518'; x.fillRect(289, -2, 4, 11); x.fillRect(285, 2, 12, 3);
  x.fillStyle = '#ffd46b'; x.beginPath(); x.arc(291, 60, 6, Math.PI, 0); x.fill(); x.fillRect(285, 60, 12, 10);
  maison(195, 70, 44, 26); maison(384, 60, 40, 22); maison(452, 66, 46, 26); maison(526, 60, 38, 22);
  guirlande(x, 0, 96, 300, 96, 22, r); guirlande(x, 300, 96, 640, 96, 22, r);
  // panneau d'entrée de ville (blanc à bord rouge, comme en France)
  const px = 118, py = 150;
  x.fillStyle = '#8a8f96'; x.fillRect(px - 44, py + 10, 6, 36); x.fillRect(px + 38, py + 10, 6, 36);
  x.fillStyle = 'rgba(0,0,0,.15)'; x.beginPath(); x.ellipse(px, py + 48, 60, 7, 0, 0, 7); x.fill();
  x.fillStyle = '#c8102e'; x.beginPath(); x.roundRect(px - 68, py - 26, 136, 52, 7); x.fill();
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(px - 62, py - 20, 124, 40, 4); x.fill();
  x.fillStyle = '#111'; x.font = 'bold 26px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('VÉRETZ', px, py + 1); x.textBaseline = 'alphabetic';
  x.fillStyle = '#fff'; x.beginPath(); x.roundRect(px - 70, py - 30, 140, 7, 3); x.fill(); // neige sur le panneau
  // vignes de Touraine sous la neige (en bas à gauche)
  for (let row = 0; row < 4; row++) {
    x.strokeStyle = '#7a5a3a'; x.lineWidth = 2; x.beginPath(); x.moveTo(20, 930 + row * 22); x.lineTo(170, 915 + row * 22); x.stroke();
    for (let k = 0; k < 7; k++) { const px = 28 + k * 22, py = 929 + row * 22 - k * 2.2; x.fillStyle = '#5b3f28'; x.fillRect(px - 2, py - 10, 4, 12); x.fillStyle = '#fff'; x.fillRect(px - 4, py - 12, 8, 3); }
  }
  // marché de Noël (chalets de bois) en bas
  const stand = (sx, c) => {
    x.fillStyle = '#9a6a3f'; x.fillRect(sx, H - 62, 70, 44);
    x.fillStyle = c; for (let k = 0; k < 5; k++) { x.fillStyle = k % 2 ? '#fff' : c; x.fillRect(sx - 4 + k * 15.6, H - 70, 15.6, 12); }
    x.fillStyle = '#fff'; x.fillRect(sx - 6, H - 76, 82, 7);
    x.fillStyle = '#ffd46b'; x.fillRect(sx + 8, H - 52, 54, 18);
    x.fillStyle = '#c0392b'; x.beginPath(); x.arc(sx + 20, H - 40, 4, 0, 7); x.fill(); x.fillStyle = '#2e7d32'; x.beginPath(); x.arc(sx + 35, H - 40, 4, 0, 7); x.fill(); x.fillStyle = '#8d5524'; x.beginPath(); x.arc(sx + 50, H - 40, 4, 0, 7); x.fill();
  };
  stand(210, '#c0392b'); stand(300, '#2e7d32'); stand(390, '#c0392b');
  sapin(x, 495, H - 40, 0.9, true, r); sapin(x, 190, H - 40, 0.6, true, r);
  // quelques platanes nus le long du quai
  for (let i = 0; i < 5; i++) { const py = 220 + i * 170; x.fillStyle = '#9b8f7d'; x.beginPath(); x.arc(568, py, 13, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(565, py - 3, 8, 0, 7); x.fill(); }
  // lampadaires le long de la gauche
  for (let i = 0; i < 4; i++) { const py = 240 + i * 180; x.fillStyle = '#333'; x.fillRect(16, py, 4, 26); x.fillStyle = 'rgba(255,210,90,.35)'; x.beginPath(); x.arc(18, py, 16, 0, 7); x.fill(); x.fillStyle = '#ffd46b'; x.beginPath(); x.arc(18, py, 6, 0, 7); x.fill(); }
}

const DRAW = { classique, japon, montagne, veretz };
export function drawTheme(x, id) { (DRAW[id] || classique)(x); }
