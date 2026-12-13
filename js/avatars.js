// Personnages semi-réalistes des 7 joueurs, en SVG pur (aucune photo embarquée).
const OUT = '#3a2a20';
function shade(hex, f) { // f<1 assombrit, f>1 éclaircit
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const m = (c) => Math.max(0, Math.min(255, Math.round(f < 1 ? c * f : c + (255 - c) * (f - 1))));
  return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1);
}
const FACE = 'M58,92 C56,52 76,36 100,36 C124,36 144,52 142,92 C142,118 136,136 124,148 C116,156 108,161 100,161 C92,161 84,156 76,148 C64,136 58,118 58,92 Z';
const FACE_CHILD = 'M60,92 C58,54 78,38 100,38 C122,38 142,54 140,92 C140,118 134,136 122,147 C114,154 107,157 100,157 C93,157 86,154 78,147 C66,136 60,118 60,92 Z';
const FACE_MALE = 'M58,92 C56,52 76,36 100,36 C124,36 144,52 142,92 C142,120 138,138 128,150 C120,158 110,162 100,162 C90,162 80,158 72,150 C62,138 58,120 58,92 Z';

const faceP = (k) => (k.child ? FACE_CHILD : k.male ? FACE_MALE : FACE);
function defs(k) {
  const id = k.id, s = k.skin;
  return `<defs>
    <radialGradient id="${id}-sk" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="${shade(s, 1.08)}"/><stop offset=".7" stop-color="${s}"/><stop offset="1" stop-color="${shade(s, 0.82)}"/></radialGradient>
    <linearGradient id="${id}-nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(s, 0.72)}"/><stop offset=".5" stop-color="${shade(s, 0.9)}"/></linearGradient>
    <linearGradient id="${id}-hr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${shade(k.hair, 1.25)}"/><stop offset=".5" stop-color="${k.hair}"/><stop offset="1" stop-color="${shade(k.hair, 0.7)}"/></linearGradient>
    <linearGradient id="${id}-cl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(k.cloth, 1.12)}"/><stop offset="1" stop-color="${shade(k.cloth, 0.85)}"/></linearGradient>
    <clipPath id="${id}-eL"><path d="M69,101 Q82,90 96,100 Q83,109 69,101 Z"/></clipPath>
    <clipPath id="${id}-eR"><path d="M104,100 Q118,90 131,101 Q117,109 104,100 Z"/></clipPath>
    <clipPath id="${id}-fc"><path d="${faceP(k)}"/></clipPath>
  </defs>`;
}
const hr = (k) => `url(#${k.id}-hr)`;
function body(k, extra = '') {
  return `<path d="M84,128 L116,128 L117,172 L83,172 Z" fill="url(#${k.id}-nk)"/>
  <path d="M14,220 C18,188 50,172 82,166 Q100,178 118,166 C150,172 182,188 186,220 Z" fill="url(#${k.id}-cl)" stroke="${shade(k.cloth, 0.6)}" stroke-width="1.5"/>${extra}`;
}
function head(k) {
  const s = k.skin, d = shade(s, 0.78);
  return `<path d="M60,96 C50,92 48,108 52,116 C55,124 60,124 62,120 Z" fill="${s}" stroke="${d}" stroke-width="1.2"/>
  <path d="M140,96 C150,92 152,108 148,116 C145,124 140,124 138,120 Z" fill="${s}" stroke="${d}" stroke-width="1.2"/>
  <path d="${faceP(k)}" fill="url(#${k.id}-sk)" stroke="${d}" stroke-width="1.4"/>`;
}
function face(k) {
  const d = shade(k.skin, 0.72), brow = k.brow || shade(k.hair, 0.8);
  const eye = (cx, clip, L) => `
    <path d="${L ? 'M69,101 Q82,90 96,100 Q83,109 69,101 Z' : 'M104,100 Q118,90 131,101 Q117,109 104,100 Z'}" fill="#fbf8f4"/>
    <g clip-path="url(#${k.id}-${clip})"><circle cx="${cx}" cy="99.5" r="6.3" fill="${k.iris}"/><circle cx="${cx}" cy="99.5" r="6.3" fill="none" stroke="${shade(k.iris, 0.6)}" stroke-width="1"/><circle cx="${cx}" cy="99.5" r="2.5" fill="#120a06"/><circle cx="${cx + 1.8}" cy="97.6" r="1.3" fill="#fff"/></g>
    <path d="${L ? 'M69,101 Q82,91 96,100' : 'M104,100 Q118,91 131,101'}" stroke="${OUT}" stroke-width="${k.fem ? 2.4 : 1.8}" fill="none" stroke-linecap="round"/>
    ${k.fem ? `<path d="${L ? 'M70,100 L66,97' : 'M130,100 L134,97'}" stroke="${OUT}" stroke-width="1.8" stroke-linecap="round"/>` : ''}
    <path d="${L ? 'M72,104 Q83,108 94,102' : 'M106,102 Q117,108 128,104'}" stroke="${d}" stroke-width=".9" fill="none" opacity=".6"/>
    <path d="${L ? 'M71,96 Q82,88 95,95' : 'M105,95 Q118,88 129,96'}" stroke="${d}" stroke-width="1" fill="none" opacity=".35"/>`;
  const bw = k.fem ? 2.6 : 3.8;
  const brows = k.cool
    ? `<path d="M68,88 Q80,84 95,87" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/><path d="M105,87 Q120,84 132,88" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`
    : `<path d="M68,89 Q80,81 95,86" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/><path d="M105,86 Q120,81 132,89" stroke="${brow}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const nose = `<path d="M100,104 C99,112 96,118 95,122 Q99,126 104,124" stroke="${d}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    <path d="M93,122 Q95,125 97,124 M103,124 Q105,125 107,122" stroke="${d}" stroke-width="1.2" fill="none"/>
    <path d="M100,104 C101,112 104,118 105,121" stroke="${shade(k.skin, 1.12)}" stroke-width="2" fill="none" opacity=".6"/>`;
  const lip = k.lip || (k.fem ? '#cf7f78' : shade(k.skin, 0.8));
  let mouth;
  if (k.smile === 'teeth') mouth = `<path d="M86,135 Q100,131 114,135 Q108,146 100,146 Q92,146 86,135 Z" fill="#6b2a2a"/>
    <path d="M88,135.5 Q100,132.5 112,135.5 L111,138.5 Q100,136.5 89,138.5 Z" fill="#fbf8f4"/>
    <path d="M86,135 Q93,131 100,133 Q107,131 114,135" stroke="${lip}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M87,137 Q100,150 113,137" stroke="${lip}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  else mouth = `<path d="M88,135 Q94,131.5 100,133 Q106,131.5 112,135 Q100,137 88,135 Z" fill="${shade(lip, 0.9)}"/>
    <path d="M88,135 Q100,${k.smile === 'neutral' ? 143 : 145} 112,135 Q100,138 88,135 Z" fill="${lip}"/>
    <path d="M87,134.5 Q100,${k.smile === 'neutral' ? 137 : 139} 113,134.5" stroke="${shade(lip, 0.6)}" stroke-width="1.2" fill="none" stroke-linecap="round"/>
    ${k.smile === 'neutral' ? '' : `<path d="M85,133 Q86,136 88,136.5 M115,133 Q114,136 112,136.5" stroke="${d}" stroke-width="1" fill="none"/>`}`;
  const blush = `<ellipse cx="74" cy="120" rx="10" ry="6" fill="#e8837a" opacity="${k.fem ? .22 : .12}"/><ellipse cx="126" cy="120" rx="10" ry="6" fill="#e8837a" opacity="${k.fem ? .22 : .12}"/>`;
  if (k.child) {
    const sc = (cx, cy, f, g) => `<g transform="translate(${cx},${cy}) scale(${f}) translate(${-cx},${-cy})">${g}</g>`;
    return blush.replace(/opacity="[^"]+"/g, 'opacity=".24"') + `<g transform="translate(0,-2)">${sc(100, 92, 1.08, brows)}</g>` + `<g transform="translate(-3,1)">${sc(82.5, 100, 1.14, eye(82.5, 'eL', true))}</g>` + `<g transform="translate(3,1)">${sc(117.5, 100, 1.14, eye(117.5, 'eR', false))}</g>` + sc(100, 112, 0.72, nose) + sc(100, 134, 0.85, mouth);
  }
  return blush + brows + eye(82.5, 'eL', true) + eye(117.5, 'eR', false) + nose + mouth;
}

// ---------- cheveux ----------
function backLong(k) { return `<path d="M54,78 C38,140 34,192 40,218 L160,218 C166,192 162,140 146,78 Z" fill="${hr(k)}"/><path d="M56,120 C50,160 50,190 54,216 M146,120 C152,160 152,190 148,216" stroke="${shade(k.hair, 0.6)}" stroke-width="1.5" fill="none" opacity=".6"/>`; }
function strands(k) {
  return `<path d="M60,66 C48,108 48,160 42,206 C54,214 66,208 70,198 C64,160 62,120 66,92 Z" fill="${hr(k)}"/>
  <path d="M140,66 C152,108 152,160 158,206 C146,214 134,208 130,198 C136,160 138,120 134,92 Z" fill="${hr(k)}"/>
  <path d="M58,100 C54,140 54,170 50,200 M142,100 C146,140 146,170 150,200" stroke="${shade(k.hair, 1.35)}" stroke-width="1" fill="none" opacity=".5"/>
`;
}
function capPart(k) {
  return `<path d="M54,112 C44,46 76,24 100,26 C124,24 156,46 146,112 C142,86 132,62 102,50 L100,44 L98,50 C68,62 58,86 54,112 Z" fill="${hr(k)}"/>
  <path d="M98,34 C80,40 66,56 60,86 M92,38 C76,48 68,62 64,80 M102,34 C120,40 134,56 140,86 M108,38 C124,48 132,62 136,80" stroke="${shade(k.hair, 1.35)}" stroke-width="1.3" fill="none" opacity=".75"/>
  <path d="M100,30 L100,50" stroke="${shade(k.hair, 0.55)}" stroke-width="1.5"/>`;
}
function capSide(k) {
  return `<path d="M56,112 C46,46 74,24 96,26 C124,24 156,46 146,112 C142,84 130,60 92,50 L90,44 L88,52 C70,64 60,86 56,112 Z" fill="${hr(k)}"/>
  <path d="M92,34 C114,40 132,56 140,88 M100,36 C118,46 130,60 136,80 M88,34 C76,42 66,58 60,86" stroke="${shade(k.hair, 1.35)}" stroke-width="1.3" fill="none" opacity=".75"/>
  <path d="M90,30 L90,50" stroke="${shade(k.hair, 0.55)}" stroke-width="1.5"/>`;
}
function goldAntlers() {
  const a = (t) => `<g transform="${t}"><path d="M0,0 C-2,-14 -2,-26 0,-40 M-1,-18 C-10,-22 -14,-28 -14,-36 M-1,-28 C6,-32 10,-38 10,-46" stroke="#a8842c" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M0,0 C-2,-14 -2,-26 0,-40 M-1,-18 C-10,-22 -14,-28 -14,-36 M-1,-28 C6,-32 10,-38 10,-46" stroke="#e6c76a" stroke-width="5.5" fill="none" stroke-linecap="round"/></g>`;
  return `<path d="M54,74 C60,34 140,34 146,74" stroke="#7a5a30" stroke-width="4" fill="none"/>
  ${a('translate(76,44) rotate(-12) scale(.8)')}${a('translate(124,44) scale(-1,1) rotate(-12) scale(.8)')}
  <circle cx="54" cy="62" r="12" fill="#fff" opacity=".95"/><circle cx="146" cy="62" r="12" fill="#fff" opacity=".95"/>
  <ellipse cx="52" cy="60" rx="12" ry="7" transform="rotate(-30 52 60)" fill="#8a6a3a" stroke="#5e4520" stroke-width="1.2"/>
  <ellipse cx="148" cy="60" rx="12" ry="7" transform="rotate(30 148 60)" fill="#8a6a3a" stroke="#5e4520" stroke-width="1.2"/>
  <circle cx="94" cy="44" r="3" fill="#1e8449"/><circle cx="106" cy="44" r="3" fill="#c0392b"/><circle cx="100" cy="42" r="3" fill="#1e8449"/>`;
}
function capBangs(k) {
  return `<path d="M54,112 C40,10 160,10 146,112 C144,98 143,90 142,82 Q132,88 124,80 Q114,90 104,80 Q94,90 84,80 Q72,88 62,80 C60,90 58,98 54,112 Z" fill="${hr(k)}"/>
  <path d="M70,44 C66,60 64,72 66,82 M84,40 C82,56 82,70 84,80 M100,38 C100,54 102,70 104,80 M116,40 C118,56 120,70 124,80 M130,46 C134,60 136,72 138,82" stroke="${shade(k.hair, 1.35)}" stroke-width="1.2" fill="none" opacity=".7"/>`;
}
function capBack(k) {
  return `<path d="M56,100 C48,40 76,26 100,26 C124,26 152,40 144,100 C140,72 126,58 100,56 C74,58 60,72 56,100 Z" fill="${hr(k)}"/>
  <path d="M64,80 C70,56 86,44 104,40 M74,64 C86,50 104,46 124,48 M130,58 C122,46 108,40 96,38" stroke="${shade(k.hair, 1.35)}" stroke-width="1.3" fill="none" opacity=".75"/>`;
}
function ponytail(k) { return `<path d="M138,62 C178,72 182,140 166,200 C154,170 152,138 142,108 Z" fill="${hr(k)}"/><path d="M152,90 C162,120 162,160 160,186 M146,96 C152,130 154,160 152,180" stroke="${shade(k.hair, 1.35)}" stroke-width="1.2" fill="none" opacity=".7"/>`; }
function bun(k) { return `<ellipse cx="104" cy="26" rx="22" ry="17" fill="${hr(k)}"/><path d="M88,22 C96,14 110,14 120,24 M92,30 C100,24 112,24 118,32" stroke="${shade(k.hair, 1.35)}" stroke-width="1.3" fill="none" opacity=".7"/>
  <path d="M86,14 C80,4 72,6 68,12 M122,12 C130,2 138,6 140,14 M110,8 C112,0 120,-2 124,2" stroke="${k.hair}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`; }
function loose(k) { return `<path d="M58,86 C52,104 54,120 58,132 M142,86 C148,104 146,120 142,132 M62,84 C58,98 60,110 62,118" stroke="${k.hair}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`; }
function shortHair(k) {
  return `<path d="M56,96 C50,52 64,32 78,30 L80,20 L90,28 L96,14 L104,26 L114,14 L118,28 L130,20 L130,34 C146,42 150,62 144,96 C142,78 138,68 132,62 C114,58 86,58 68,62 C62,68 58,78 56,96 Z" fill="${hr(k)}"/>
  <path d="M58,96 L58,112 L62,112 L62,92 Z M142,96 L142,112 L138,112 L138,92 Z" fill="${k.hair}"/>
  <path d="M80,30 L84,48 M96,18 L96,40 M114,18 L110,40 M128,24 L122,46" stroke="${shade(k.hair, 1.4)}" stroke-width="1.3" fill="none" opacity=".7"/>`;
}
function curls(k) {
  const pts = [[62,58,15],[78,42,16],[100,34,17],[122,42,16],[138,58,15],[52,80,13],[148,80,13],[68,28,12],[132,28,12],[90,22,13],[112,22,13],[50,98,10],[150,98,10],[100,50,13],[80,56,12],[120,56,12],[64,70,10],[136,70,10]];
  const c = pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${hr(k)}"/>`).join('');
  const sw = pts.map(([x, y, r], i) => `<path d="M${x - r / 2},${y + 1} a${r / 2.2},${r / 2.2} 0 1 1 ${r / 2},${r / 2}" stroke="${i % 2 ? shade(k.hair, 1.5) : shade(k.hair, 0.55)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('');
  return `<path d="M54,92 C50,40 150,40 146,92 L136,70 L64,70 Z" fill="${k.hair}"/>${c}${sw}`;
}
function stubble(k, full) {
  const c = shade(k.hair, 0.9);
  return `<g clip-path="url(#${k.id}-fc)">${full ? `<path d="M56,112 C60,142 80,164 100,164 C120,164 140,142 144,112 C138,134 122,144 100,144 C78,144 62,134 56,112 Z" fill="${c}" opacity=".42"/>
    <path d="M92,146 Q100,158 108,146 Q100,150 92,146 Z" fill="${c}" opacity=".5"/>` : ''}
    <path d="M86,131 Q93,126 100,128 Q107,126 114,131 Q107,129 100,130 Q93,129 86,131 Z" fill="${c}" opacity="${full ? .7 : .35}" stroke="${c}" stroke-width="${full ? 2.5 : 1.5}" stroke-opacity="${full ? .5 : .3}"/></g>`;
}
function freckles() { return [[70,114],[76,111],[73,118],[80,116],[124,111],[130,114],[127,118],[120,116],[96,112],[104,112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" fill="#a0603c" opacity=".5"/>`).join(''); }
function earrings() { return `<circle cx="53" cy="121" r="2.8" fill="#e6b422" stroke="#9a7410" stroke-width=".8"/><circle cx="147" cy="121" r="2.8" fill="#e6b422" stroke="#9a7410" stroke-width=".8"/>`; }
function necklace(p) { return `<path d="M86,166 Q100,186 114,166" stroke="#d4a017" stroke-width="1.4" fill="none"/>${p ? '<path d="M98,181 L102,181 L100,190 Z" fill="#d4a017"/>' : '<circle cx="94" cy="179" r="1.6" fill="#d4a017"/><circle cx="100" cy="181.5" r="1.6" fill="#d4a017"/><circle cx="106" cy="179" r="1.6" fill="#d4a017"/>'}`; }

// ---------- accessoires de Noël ----------
function antlers() {
  const a = (t) => `<g transform="${t}"><path d="M0,0 C-4,-18 -6,-30 -2,-44 M-3,-22 C-12,-28 -16,-34 -16,-42 M-4,-34 C2,-40 6,-46 6,-54" stroke="#7a5230" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M0,0 C-4,-18 -6,-30 -2,-44 M-3,-22 C-12,-28 -16,-34 -16,-42 M-4,-34 C2,-40 6,-46 6,-54" stroke="#c8995f" stroke-width="5.5" fill="none" stroke-linecap="round"/>
    <circle cx="-16" cy="-42" r="3" fill="#d62828"/><circle cx="6" cy="-54" r="3" fill="#d62828"/><circle cx="-2" cy="-44" r="2.6" fill="#d62828"/></g>`;
  return `<path d="M54,74 C60,34 140,34 146,74" stroke="#c0392b" stroke-width="4" fill="none"/>
  ${a('translate(74,46) rotate(-18) scale(.78)')}${a('translate(126,46) scale(-1,1) rotate(-18) scale(.78)')}
  <ellipse cx="56" cy="58" rx="13" ry="7" transform="rotate(-35 56 58)" fill="#b88a55" stroke="#7a5230" stroke-width="1.5"/>
  <ellipse cx="144" cy="58" rx="13" ry="7" transform="rotate(35 144 58)" fill="#b88a55" stroke="#7a5230" stroke-width="1.5"/>`;
}
function santaHat() {
  return `<path d="M54,66 C62,22 112,4 152,28 C162,34 168,46 166,56 C152,42 138,40 130,42 L150,70 Z" fill="#c62828" stroke="#8e1b1b" stroke-width="1.5"/>
  <path d="M70,40 C90,24 120,20 140,30" stroke="#e05050" stroke-width="3" fill="none" opacity=".7"/>
  <path d="M48,72 C72,52 128,50 152,68 L150,82 C126,66 74,66 50,86 Z" fill="#f7f7f7" stroke="#c9c9c9" stroke-width="1.5"/>
  <circle cx="166" cy="58" r="9" fill="#f7f7f7" stroke="#c9c9c9" stroke-width="1.5"/>`;
}
function elfHat() {
  return `<path d="M52,68 C60,30 92,10 130,2 C124,20 140,40 150,68 Z" fill="#1e8449" stroke="#145a32" stroke-width="1.5"/>
  <path d="M70,52 C80,30 100,16 124,8" stroke="#27ae60" stroke-width="3" fill="none" opacity=".8"/>
  <path d="M48,72 C72,56 128,56 152,72 L150,84 C126,70 74,70 50,86 Z" fill="#c0392b" stroke="#8e1b1b" stroke-width="1.5"/>
  <circle cx="130" cy="4" r="7" fill="#f5c518" stroke="#b7950b" stroke-width="1.5"/>`;
}
function hairClip() { return `<g transform="translate(128,64) rotate(20)"><circle r="7" fill="#fff" stroke="#ccc"/><circle r="2.6" fill="#f5c518"/></g>`; }

const KIDS = {
  enelia: { name: 'Enelia', fem: true, photo: 'img/enelia.jpg', color: '#c0392b', skin: '#f3d2bc', hair: '#9a7148', iris: '#5b3a1e', cloth: '#f4f1ec', smile: 'teeth',
    build: (k) => [backLong(k), body(k, `<path d="M100,206 C92,196 84,198 86,190 C88,184 96,184 100,190 C104,184 112,184 114,190 C116,198 108,196 100,206 Z" fill="#c62828"/><path d="M30,206 C40,196 52,192 62,194 M138,194 C150,192 162,198 170,208" stroke="#dcd6cb" stroke-width="3" fill="none"/>`), head(k), face(k), capPart(k), strands(k), antlers()] },
  mila: { name: 'Mila', fem: true, photo: 'img/mila.jpg', child: true, color: '#e67e22', skin: '#f3d3be', hair: '#5a3f2c', iris: '#1e140e', brow: '#5a4030', cloth: '#c62828', smile: 'soft',
    build: (k) => [backLong(k), body(k, `<path d="M100,176 L84,198 L92,198 L80,212 L120,212 L108,198 L116,198 Z" fill="#1e8449" stroke="#145a32" stroke-width="1.2"/><rect x="96" y="212" width="8" height="6" fill="#6b4226"/><path d="M100,169 l2,4.5 4.8,.4 -3.7,3 1.2,4.7 -4.3,-2.6 -4.3,2.6 1.2,-4.7 -3.7,-3 4.8,-.4z" fill="#f5c518"/><circle cx="94" cy="194" r="2" fill="#f5c518"/><circle cx="106" cy="190" r="2" fill="#e74c3c"/><circle cx="100" cy="204" r="2" fill="#3498db"/><circle cx="88" cy="208" r="2" fill="#e74c3c"/><circle cx="112" cy="206" r="2" fill="#f5c518"/>${[[50,200],[148,196],[66,186],[136,184],[40,214],[160,214],[72,206],[128,206]].map(([x,y])=>`<path d="M${x},${y+4} l-4,-4 a2.2,2.2 0 0 1 4,-2 a2.2,2.2 0 0 1 4,2 z" fill="#fff"/>`).join('')}`), head(k), face(k), capSide(k), strands(k), goldAntlers()] },
  irina: { name: 'Irina', fem: true, photo: 'img/irina.jpg', color: '#2e5bd8', skin: '#d6a07c', hair: '#3b2a1e', iris: '#2c1a10', cloth: '#2e5bd8', smile: 'soft',
    build: (k) => [backLong(k), `<path d="M56,176 C58,152 142,152 144,176" fill="#244bb8"/>`, body(k, `<path d="M100,170 L100,220" stroke="#1f3f9e" stroke-width="2.5"/><path d="M90,170 L88,198 M110,170 L112,198" stroke="#f2f2f2" stroke-width="2.2" stroke-linecap="round"/><circle cx="88" cy="200" r="2.2" fill="#f2f2f2"/><circle cx="112" cy="200" r="2.2" fill="#f2f2f2"/>`), head(k), face(k), capPart(k), strands(k), santaHat()] },
  aidan: { name: 'Aidan', photo: 'img/aidan.jpg', color: '#27ae60', male: true, cool: true, skin: '#c48a62', hair: '#2b1d14', iris: '#2a180e', cloth: '#e9e0cf', smile: 'neutral',
    build: (k) => [body(k, `<path d="M58,198 L142,198 L138,208 L62,208 Z" fill="#e0562d" opacity=".9"/><text x="100" y="193" font-family="Arial Black,Arial" font-weight="900" font-size="14" text-anchor="middle" fill="#333">NOËL</text>
      <path d="M53,118 C48,150 64,172 74,220 M147,118 C152,150 136,172 126,220" stroke="#555" stroke-width="1.6" fill="none"/>`), head(k), `<circle cx="54" cy="116" r="3.5" fill="#333"/><circle cx="146" cy="116" r="3.5" fill="#333"/>`, face(k), stubble(k, false), curls(k)] },
  severine: { name: 'Séverine', fem: true, photo: 'img/severine.jpg', color: '#16a085', skin: '#efcbb0', hair: '#8a6342', iris: '#4a3020', cloth: '#f4f1ec', smile: 'teeth',
    build: (k) => [ponytail(k), body(k, `<path d="M78,168 L100,204 L122,168" stroke="#e0dbd0" stroke-width="2.5" fill="none"/>`), necklace(true), head(k), earrings(), face(k), freckles(), capBack(k)] },
  elphege: { name: 'Elphège', fem: true, photo: 'img/elphege.jpg', color: '#8e44ad', skin: '#f2ccb2', hair: '#32221a', iris: '#4a2c18', cloth: '#f4f1ec', smile: 'soft',
    build: (k) => [body(k, `<path d="M70,170 L72,220 M130,170 L128,220" stroke="#2ecc71" stroke-width="5"/><path d="M76,168 L78,220 M124,168 L122,220" stroke="#fff" stroke-width="5"/>`), necklace(false), bun(k), head(k), earrings(), face(k), capBack(k), loose(k)] },
  brice: { name: 'Brice', photo: 'img/brice.jpg', color: '#d35400', male: true, skin: '#edc6a8', hair: '#33261d', iris: '#3a2214', cloth: '#7d8b96', smile: 'soft',
    build: (k) => [body(k, `<path d="M82,166 L100,194 L118,166" stroke="#66737d" stroke-width="4" fill="none"/>`), head(k), face(k), stubble(k, true), shortHair(k), elfHat()] },
  akino: { name: 'Akino', photo: 'img/akino.jpg', color: '#b9770e', skin: '#f2e2c8', hair: '#c8955a', iris: '#4a2c18', cloth: '#c0392b', build: () => [] },
};
for (const id in KIDS) KIDS[id].id = 'av-' + id;

export function avatarSVG(id, size = 200) {
  const k = KIDS[id];
  if (k.photo) return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="${size}" height="${Math.round(size * 1.1)}"><image href="${k.photo}" x="0" y="0" width="200" height="220" preserveAspectRatio="xMidYMid slice"/></svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220" width="${size}" height="${Math.round(size * 1.1)}">${defs(k)}${k.build(k).join('')}</svg>`;
}
export const KID_IDS = Object.keys(KIDS);
export const kidInfo = (id) => ({ name: KIDS[id].name, color: KIDS[id].color, fem: !!KIDS[id].fem, photo: KIDS[id].photo || null });
