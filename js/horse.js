// Chevaux de profil (vers la droite) et le chien Akino, en SVG semi-réaliste
const OUT = '#2b1d16';
export const HORSES = {
  enelia:   { body: '#ebe3d3', mane: '#f8f4ec', blanket: '#c0392b', blaze: false }, // blanc crème
  mila:     { body: '#a0582a', mane: '#4a2614', blanket: '#e67e22', blaze: true },  // alezan
  irina:    { body: '#5a3a28', mane: '#1d130e', blanket: '#2e5bd8', blaze: true },  // bai brun
  aidan:    { body: '#9a9a9a', mane: '#3a3a3a', blanket: '#27ae60', dapple: true }, // gris pommelé
  severine: { body: '#c9a063', mane: '#f3e6c4', blanket: '#16a085', blaze: true },  // palomino
  elphege:  { body: '#3e3430', mane: '#0d0d0d', blanket: '#8e44ad' },              // noir
  brice:    { body: '#6b3d1f', mane: '#1e120a', blanket: '#d35400', socks: true },  // bai
  akino:    { body: '#efe6d6', mane: '#b9770e', blanket: '#b9770e' },
};
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.max(0, Math.min(255, Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1))));
  return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
}
// jambe : x = haut de la jambe, hind = postérieur (jarret coudé)
function leg(x, y0, c, dark, hind, sock) {
  const k = hind ? -5 : 1; // décalage du jarret / genou
  const d = `M${x - 8},${y0} C${x - 8},${y0 + 12} ${x - 5 + k},${y0 + 18} ${x - 4 + k},${y0 + 24}
    L${x - 3},${y0 + 38} C${x - 4},${y0 + 41} ${x - 4},${y0 + 43} ${x - 3},${y0 + 45}
    L${x + 4},${y0 + 45} C${x + 4},${y0 + 42} ${x + 3},${y0 + 40} ${x + 3},${y0 + 37}
    L${x + 3 + k},${y0 + 24} C${x + 5 + k},${y0 + 16} ${x + 8},${y0 + 10} ${x + 8},${y0} Z`;
  const hoofY = y0 + 45;
  return `<path d="${d}" fill="${c}" stroke="${dark}" stroke-width="1.3"/>
    ${sock ? `<path d="M${x - 3.6},${y0 + 36} L${x + 3.4},${y0 + 36} L${x + 4},${y0 + 45} L${x - 3},${y0 + 45} Z" fill="#f4efe6"/>` : ''}
    <path d="M${x - 4},${hoofY} L${x + 5},${hoofY} L${x + 6},${hoofY + 6} L${x - 5},${hoofY + 6} Z" fill="#3a2c22" stroke="${OUT}" stroke-width="1.2"/>`;
}
export function horseSVG(id) {
  if (id === 'akino') return dogSVG();
  const h = HORSES[id], c = h.body, dk = shade(c, 0.62), lt = shade(c, 1.25), gid = 'hg-' + id;
  const body = `M84,30 C92,26 100,18 108,10 C110,6 114,4 117,6 C122,10 130,18 138,26 C142,30 144,34 141,38
    C138,41 133,41 129,38 C124,35 120,34 117,36 C114,42 111,50 108,58 C106,64 104,68 100,70
    C90,74 70,74 56,72 C48,71 42,70 36,66 C28,62 22,54 22,46 C22,36 30,30 40,30 C54,30 70,32 84,30 Z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 110" width="150" height="110">
  <defs>
    <linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.78)}"/></linearGradient>
    <linearGradient id="${gid}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(h.mane, 1.3)}"/><stop offset="1" stop-color="${shade(h.mane, 0.75)}"/></linearGradient>
  </defs>
  <g transform="translate(3,5) scale(.94)">
  <!-- queue -->
  <path d="M26,40 C12,44 8,62 10,80 C11,88 14,94 18,96 C16,84 18,70 24,60 C26,54 28,48 30,44 Z" fill="url(#${gid}m)" stroke="${shade(h.mane, 0.5)}" stroke-width="1"/>
  <path d="M22,48 C14,58 13,74 15,90 M25,50 C19,62 18,76 19,88" stroke="${shade(h.mane, 1.5)}" stroke-width="1" fill="none" opacity=".7"/>
  <!-- jambes du fond -->
  ${leg(46, 58, shade(c, 0.8), dk, true, h.socks)}${leg(94, 62, shade(c, 0.8), dk, false, false)}
  ${leg(36, 60, c, dk, true, h.socks)}${leg(100, 60, c, dk, false, h.socks)}
  <!-- corps -->
  <path d="${body}" fill="url(#${gid})" stroke="${dk}" stroke-width="1.5"/>
  ${h.dapple ? [[50,44,5],[62,40,4],[74,46,5],[56,56,4],[86,42,3],[40,50,4],[68,58,3]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${shade(c, 1.35)}" opacity=".7"/>`).join('') : ''}
  <!-- muscles -->
  <path d="M100,40 C94,48 94,58 100,68" stroke="${dk}" stroke-width="1.2" fill="none" opacity=".45"/>
  <path d="M44,36 C34,42 32,56 40,66" stroke="${dk}" stroke-width="1.2" fill="none" opacity=".45"/>
  <path d="M60,70 C70,72 84,72 94,70" stroke="${dk}" stroke-width="1" fill="none" opacity=".35"/>
  <!-- tête -->
  ${h.blaze ? '<path d="M126,18 C130,22 136,28 139,34 C137,36 135,36 134,34 C131,28 127,24 124,20 Z" fill="#f4efe6" opacity=".95"/>' : ''}
  <path d="M113,5 L115,-2 L120,6 Z" fill="${c}" stroke="${dk}" stroke-width="1.2"/>
  <ellipse cx="124" cy="17" rx="2.6" ry="2.2" fill="#1a110b"/><circle cx="125" cy="16.2" r=".8" fill="#fff"/>
  <path d="M120,14 Q124,12 128,15" stroke="${dk}" stroke-width=".9" fill="none"/>
  <ellipse cx="138" cy="34" rx="2" ry="1.4" fill="${shade(c, 0.4)}"/>
  <path d="M133,39 Q136,40 139,38" stroke="${dk}" stroke-width="1" fill="none"/>
  <path d="M118,34 C122,30 124,26 124,22" stroke="${dk}" stroke-width="1" fill="none" opacity=".5"/>
  <!-- crinière -->
  <path d="M110,8 C104,14 96,22 86,28 C82,30 78,31 76,32 C84,34 94,32 100,28 C104,34 104,44 106,52 C108,40 110,30 112,22 C114,16 114,10 110,8 Z" fill="url(#${gid}m)" stroke="${shade(h.mane, 0.5)}" stroke-width="1"/>
  <path d="M108,12 C102,20 94,26 84,30 M110,16 C106,26 104,36 105,46" stroke="${shade(h.mane, 1.5)}" stroke-width="1" fill="none" opacity=".7"/>
  <path d="M114,8 C118,10 120,14 119,16 C117,13 115,11 112,10 Z" fill="url(#${gid}m)"/>
  <!-- tapis de selle + bride -->
  <path d="M52,30 C62,28 76,28 84,30 L86,54 C76,58 62,58 50,54 Z" fill="${h.blanket}" stroke="${shade(h.blanket, 0.6)}" stroke-width="1.2"/>
  <path d="M50,50 C62,55 76,55 86,50" stroke="#f5c518" stroke-width="2.4" fill="none"/>
  <circle cx="114" cy="40" r="3.6" fill="#f5c518" stroke="#9a7410" stroke-width="1"/>
  </g>
</svg>`;
}
function dogSVG() {
  const c = '#f3e9d8', dk = '#b79f80', tan = '#d4a46a';
  const leg = (x, y0, f) => `<path d="M${x - 7},${y0} C${x - 7},${y0 + 12} ${x - 5},${y0 + 20} ${x - 5},${y0 + 28} L${x + 5},${y0 + 28} C${x + 5},${y0 + 20} ${x + 7},${y0 + 12} ${x + 7},${y0} Z" fill="${f}" stroke="${dk}" stroke-width="1.2"/>
    <path d="M${x - 7},${y0 + 27} C${x - 8},${y0 + 32} ${x + 9},${y0 + 32} ${x + 8},${y0 + 27} Z" fill="${f}" stroke="${dk}" stroke-width="1.2"/>
    <path d="M${x - 2},${y0 + 29} L${x - 2},${y0 + 31} M${x + 2},${y0 + 29} L${x + 2},${y0 + 31}" stroke="${dk}" stroke-width=".8"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 110" width="150" height="110">
  <defs><linearGradient id="dg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf6ee"/><stop offset="1" stop-color="#e2d3bb"/></linearGradient></defs>
  <path d="M34,50 C26,46 24,38 28,32 C30,38 34,42 38,44 Z" fill="${c}" stroke="${dk}" stroke-width="1.2"/>
  ${leg(46, 66, '#e6d9c4')}${leg(92, 66, '#e6d9c4')}${leg(54, 68, c)}${leg(100, 68, c)}
  <path d="M36,48 C36,38 50,34 66,34 C82,34 100,34 110,42 C116,48 116,62 110,70 C100,78 82,80 66,80 C52,80 40,76 36,68 C34,62 34,54 36,48 Z" fill="url(#dg)" stroke="${dk}" stroke-width="1.4"/>
  <path d="M56,36 C64,34 72,36 76,40 C70,42 62,42 56,36 Z" fill="${tan}" opacity=".8"/>
  <!-- pull de lutin -->
  <path d="M50,36 C66,32 92,32 106,40 C112,48 112,64 106,72 C92,78 66,78 50,74 C46,62 46,48 50,36 Z" fill="#c62828" stroke="#8e1b1b" stroke-width="1.2"/>
  <path d="M48,48 C66,46 90,46 110,50 M47,60 C66,58 90,58 111,62" stroke="#fff" stroke-width="4" fill="none"/>
  <!-- tête -->
  <path d="M100,40 C98,26 108,16 122,16 C136,16 146,26 146,40 C146,50 142,58 134,62 C124,66 110,64 104,58 C100,54 100,46 100,40 Z" fill="url(#dg)" stroke="${dk}" stroke-width="1.4"/>
  <path d="M112,18 C120,16 130,18 134,26 C128,30 118,30 112,26 Z" fill="${tan}"/>
  <path d="M104,24 C96,20 92,30 96,38 C100,36 104,32 106,28 Z" fill="#a8743e" stroke="${dk}" stroke-width="1"/>
  <path d="M132,40 C140,38 148,42 148,50 C148,56 142,60 136,58 C130,56 128,46 132,40 Z" fill="#f7efe2" stroke="${dk}" stroke-width="1.2"/>
  <ellipse cx="144" cy="43" rx="4.6" ry="3.6" fill="#2b1d16"/><circle cx="143" cy="42" r="1" fill="#777"/>
  <path d="M136,52 C138,60 144,62 146,56" fill="#e57373" stroke="#b04848" stroke-width="1"/>
  <path d="M130,44 C134,48 140,50 146,48" stroke="${dk}" stroke-width="1" fill="none"/>
  <ellipse cx="126" cy="32" rx="2.8" ry="2.6" fill="#3a2214"/><circle cx="127" cy="31" r=".9" fill="#fff"/>
  <path d="M121,28 Q126,26 130,29" stroke="${dk}" stroke-width="1" fill="none"/>
  <!-- col de lutin -->
  <path d="M100,46 L106,60 L112,52 L116,64 L104,66 L96,56 Z" fill="#1e8449" stroke="#145a32" stroke-width="1"/>
  <circle cx="106" cy="61" r="3" fill="#f5c518" stroke="#9a7410" stroke-width=".8"/><circle cx="116" cy="64" r="3" fill="#f5c518" stroke="#9a7410" stroke-width=".8"/>
</svg>`;
}
