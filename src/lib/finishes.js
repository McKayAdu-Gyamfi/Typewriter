/**
 * Finishes for the carriage.
 *
 * Everything here is pure CSS — a horizontal cylinder is just a vertical
 * gradient with a specular band about a third of the way down, and a capsule
 * reads as glass when you lay a soft highlight over the top half. No images,
 * so a finish costs nothing to load and recolours cleanly.
 */

/* ------------------------------------------------------------- ink rails */

export const RAILS = [
  {
    id: 'steel',
    name: 'Original steel',
    background:
      'linear-gradient(180deg,#2b3034 0%,#5b646c 16%,#b3bcc4 33%,#7d868e 47%,#434a51 71%,#202427 100%)',
  },
  {
    id: 'gold',
    name: 'Polished gold',
    background:
      'linear-gradient(180deg,#6b4a12 0%,#b78a2c 15%,#f7e5aa 32%,#d8b45a 47%,#8c6420 72%,#4a3310 100%)',
  },
  {
    id: 'gunmetal',
    name: 'Gunmetal',
    background:
      'linear-gradient(180deg,#191c1f 0%,#34393e 16%,#5f666d 33%,#3c4247 48%,#24282c 72%,#121416 100%)',
  },
  {
    id: 'walnut',
    name: 'Walnut',
    background:
      'linear-gradient(180deg,#2c1a0f 0%,#5a3620 16%,#8d5a35 33%,#6b4126 48%,#3e2413 72%,#1f1109 100%)',
  },
  {
    id: 'bone',
    name: 'Bone',
    background:
      'linear-gradient(180deg,#b0a692 0%,#ded5c2 16%,#f8f3e6 33%,#e3dbc9 48%,#bdb3a0 72%,#8b8372 100%)',
  },
  {
    id: 'chrome',
    name: 'Mirror chrome',
    background:
      'linear-gradient(180deg,#78848f 0%,#e3eaf0 12%,#ffffff 25%,#98a4b0 41%,#5a656f 58%,#d2dae1 77%,#3e454c 100%)',
  },
  {
    id: 'copper',
    name: 'Rose copper',
    background:
      'linear-gradient(180deg,#56281a 0%,#9c5236 16%,#e4a888 33%,#b76b49 48%,#783a25 72%,#411e12 100%)',
  },
  {
    id: 'obsidian',
    name: 'Obsidian',
    background:
      'linear-gradient(180deg,#08080a 0%,#1e1f24 18%,#3d3f48 34%,#222429 50%,#111214 74%,#060607 100%)',
  },
  {
    id: 'alabaster',
    name: 'Alabaster',
    background:
      'linear-gradient(180deg,#c6c0b5 0%,#eae5dc 14%,#fefcf8 30%,#ece7de 46%,#cfc9be 72%,#a59f95 100%)',
  },
  {
    id: 'neon',
    name: 'Cold neon',
    background:
      'linear-gradient(180deg,#07323b 0%,#198ea6 16%,#a6f4ff 32%,#36c3dc 48%,#117282 72%,#04272e 100%)',
    glow: '0 0 14px rgba(94,230,255,0.5), 0 0 34px rgba(94,230,255,0.22)',
  },
];

/* ------------------------------------------------------------------ pucks */

export const PUCK_GROUPS = ['Metals', 'Glass & stone', 'In motion', 'Patterns'];

export const PUCKS = [
  // --- Metals
  {
    id: 'gunmetal',
    name: 'Gunmetal',
    group: 'Metals',
    background:
      'linear-gradient(170deg,#4a5057 0%,#2b3035 34%,#1b1e22 62%,#2f343a 100%)',
  },
  {
    id: 'steel',
    name: 'Brushed steel',
    group: 'Metals',
    background:
      'repeating-linear-gradient(175deg,#8e979f 0px,#aab3bb 1px,#7d858d 2px,#99a2aa 3px),linear-gradient(170deg,#b9c2ca,#6b737a)',
    blend: 'overlay, normal',
  },
  {
    id: 'gold',
    name: 'Polished gold',
    group: 'Metals',
    background:
      'linear-gradient(165deg,#f6e3a6 0%,#d9b254 28%,#9a6f24 58%,#e2c877 100%)',
  },
  {
    id: 'copper',
    name: 'Rose copper',
    group: 'Metals',
    background:
      'linear-gradient(165deg,#f0b394 0%,#c0744e 30%,#7d3f28 62%,#d59470 100%)',
  },
  {
    id: 'brass',
    name: 'Blackened brass',
    group: 'Metals',
    background:
      'linear-gradient(165deg,#8a7640 0%,#5c4e2c 34%,#241d10 64%,#7a6a40 100%)',
  },

  // --- Glass & stone
  {
    id: 'seaglass',
    name: 'Sea glass',
    group: 'Glass & stone',
    background:
      'linear-gradient(165deg,rgba(201,238,236,0.92) 0%,rgba(122,186,186,0.85) 32%,rgba(58,116,122,0.9) 66%,rgba(160,212,210,0.9) 100%)',
    glass: true,
  },
  {
    id: 'quartz',
    name: 'Smoked quartz',
    group: 'Glass & stone',
    background:
      'linear-gradient(165deg,rgba(176,168,180,0.88) 0%,rgba(104,96,110,0.9) 34%,rgba(50,45,56,0.94) 68%,rgba(132,124,138,0.9) 100%)',
    glass: true,
  },
  {
    id: 'carrara',
    name: 'Carrara',
    group: 'Glass & stone',
    background:
      'linear-gradient(118deg,rgba(120,126,132,0.35) 0%,rgba(120,126,132,0) 14%),linear-gradient(72deg,rgba(108,114,120,0.28) 0%,rgba(108,114,120,0) 22%),linear-gradient(165deg,#f4f3ef,#d7d5cf)',
  },
  {
    id: 'onyx',
    name: 'Cut onyx',
    group: 'Glass & stone',
    background:
      'linear-gradient(165deg,#3a3d44 0%,#16181c 36%,#0a0b0d 66%,#2b2e34 100%)',
  },
  {
    id: 'amber',
    name: 'Amber resin',
    group: 'Glass & stone',
    background:
      'linear-gradient(165deg,rgba(255,206,122,0.94) 0%,rgba(214,134,40,0.9) 34%,rgba(138,74,16,0.92) 68%,rgba(236,176,90,0.9) 100%)',
    glass: true,
    glow: '0 0 16px rgba(255,176,74,0.28)',
  },

  // --- In motion
  {
    id: 'oilslick',
    name: 'Oil slick',
    group: 'In motion',
    background:
      'linear-gradient(100deg,#2a1b4a,#15506b,#1d7a5e,#7a6a1e,#6b2140,#2a1b4a)',
    backgroundSize: '420% 100%',
    animation: 'finish-drift 9s linear infinite',
  },
  {
    id: 'ember',
    name: 'Ember',
    group: 'In motion',
    background: 'linear-gradient(165deg,#ffb257,#c0421a,#5c1206,#e8742c)',
    backgroundSize: '100% 260%',
    animation: 'finish-breathe 3.6s ease-in-out infinite',
    glow: '0 0 18px rgba(255,124,42,0.4)',
  },
  {
    id: 'tide',
    name: 'Tide',
    group: 'In motion',
    background: 'linear-gradient(100deg,#0d3b5c,#1f7fa8,#67cfe0,#1f7fa8,#0d3b5c)',
    backgroundSize: '320% 100%',
    animation: 'finish-drift 7s linear infinite',
  },

  // --- Patterns
  {
    id: 'herringbone',
    name: 'Herringbone',
    group: 'Patterns',
    background:
      'repeating-linear-gradient(45deg,#3f444b 0 3px,#2a2e34 3px 6px),repeating-linear-gradient(-45deg,rgba(255,255,255,0.07) 0 3px,transparent 3px 6px)',
  },
  {
    id: 'pinstripe',
    name: 'Pinstripe',
    group: 'Patterns',
    background:
      'repeating-linear-gradient(90deg,#1d2024 0 4px,#30353b 4px 5px),linear-gradient(165deg,#3a4046,#1a1d21)',
  },
  {
    id: 'speckle',
    name: 'Speckled enamel',
    group: 'Patterns',
    background:
      'radial-gradient(circle at 22% 34%,rgba(255,255,255,0.5) 0 1px,transparent 1.4px),radial-gradient(circle at 68% 62%,rgba(255,255,255,0.4) 0 1px,transparent 1.4px),radial-gradient(circle at 44% 78%,rgba(0,0,0,0.4) 0 1px,transparent 1.4px),linear-gradient(165deg,#e8e2d4,#b9b1a0)',
    backgroundSize: '14px 14px,19px 19px,11px 11px,100% 100%',
  },
];

/* ------------------------------------------------------------------ tints */

export const TINTS = [
  { id: 'none', name: 'As made', color: null },
  { id: 'rose', name: 'Rose', color: '#c0564c' },
  { id: 'rust', name: 'Rust', color: '#b26434' },
  { id: 'ochre', name: 'Ochre', color: '#bd9340' },
  { id: 'moss', name: 'Moss', color: '#6c8750' },
  { id: 'teal', name: 'Teal', color: '#3f8a8c' },
  { id: 'ink', name: 'Ink', color: '#3e5a92' },
  { id: 'plum', name: 'Plum', color: '#74497e' },
  { id: 'coal', name: 'Coal', color: '#4a4a4c' },
];

/* ------------------------------------------------------------------ paper */

export const STOCKS = [
  { id: 'ivory', name: 'Ivory', sheet: '#f6f3ec', ink: '#2a2521', tooth: 0.5 },
  { id: 'bone', name: 'Bone white', sheet: '#fbfaf7', ink: '#26231f', tooth: 0.35 },
  { id: 'manila', name: 'Manila', sheet: '#eadfbe', ink: '#3a2f20', tooth: 0.7 },
  { id: 'kraft', name: 'Kraft', sheet: '#d8c3a0', ink: '#3b2a18', tooth: 0.95 },
  { id: 'onion', name: 'Onion skin', sheet: '#f1efe4', ink: '#4a463c', tooth: 0.3 },
  { id: 'carbon', name: 'Carbon', sheet: '#1b1a17', ink: '#ddd6c6', tooth: 0.6, dark: true },
];

export const byId = (list, id) => list.find((x) => x.id === id) ?? list[0];

/** The inline style for a rail or puck face. */
export function faceStyle(finish, tintId) {
  if (!finish) return {};
  const style = { background: finish.background };
  if (finish.backgroundSize) style.backgroundSize = finish.backgroundSize;
  if (finish.animation) style.animation = finish.animation;
  if (finish.blend) style.backgroundBlendMode = finish.blend;
  const tint = TINTS.find((t) => t.id === tintId);
  if (tint?.color) style['--tint'] = tint.color;
  return style;
}
