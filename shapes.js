// Outline shapes, as point lists around 0,0. Each is scaled to the coaster's size afterwards, so only proportions matter here.
const T = Math.PI * 2, polar = (n, r, turn = Math.PI / 2) => Array.from({ length: n }, (_, i) => { const a = turn + i * T / n, q = typeof r === 'function' ? r(a, i) : r; return [Math.cos(a) * q, Math.sin(a) * q]; });
const arc = (cx, cy, r, a0, a1, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
export const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// id, label, options shown for it, builder -> list of loops to merge (non-zero)
export const SHAPES = [
  ['circle', 'Round', [], () => [polar(240, 50)]],
  ['squircle', 'Squircle', [], () => [polar(180, a => 50 / (Math.abs(Math.cos(a)) ** 4 + Math.abs(Math.sin(a)) ** 4) ** .25)]],
  ['square', 'Square', ['aspect'], d => [[[-50, -50 * d.aspect], [50, -50 * d.aspect], [50, 50 * d.aspect], [-50, 50 * d.aspect]]]],
  ['poly', 'Polygon', ['sides'], d => [polar(d.sides, 50, Math.PI / 2 + (d.sides % 2 ? 0 : Math.PI / d.sides))]],
  ['scallop', 'Scallop', ['points', 'bite'], d => [polar(d.points * 24, a => 50 - d.bite * 14 * (1 - Math.abs(Math.cos((a - Math.PI / 2) * d.points / 2))))]],
  ['flower', 'Flower', ['points', 'bite'], d => [polar(d.points * 30, a => 50 * (1 - d.bite * .35 * (1 - Math.cos((a - Math.PI / 2) * d.points)) / 2))]],
  ['gear', 'Bottle cap', ['points', 'bite'], d => [polar(Math.max(192, d.points * 24), a => 50 - d.bite * 7 * (1 - Math.cos((a - Math.PI / 2) * d.points)) / 2)]],
  ['seal', 'Seal', ['points', 'bite'], d => [polar(d.points * 4, (a, i) => i % 2 ? 50 * (1 - d.bite * .22) : 50)]],
  ['oval', 'Oval', ['aspect'], d => [polar(180, 50).map(([x, y]) => [x, y * d.aspect])]],
  ['arch', 'Arch', [], () => [[...arc(0, 8, 42, 0, 180, 80), [-42, -50], [42, -50]]]],
  ['pebble', 'Pebble', ['seed'], d => { const r = rng(d.seed * 7919), k = [1, 2, 3, 4].map(f => [f, r() * T, (r() * .5 + .5) * [.05, .13, .06, .02][f - 1]]); return [polar(200, a => 50 * (1 + k.reduce((s, [f, p, m]) => s + Math.sin(a * f + p) * m, 0)))]; }],
  ['leaf', 'Leaf', [], () => [[...arc(-6, -6, 44, 90, 360, 90), ...arc(28, 28, 10, 0, 90, 12)]]],
  ['heart', 'Heart', [], () => [Array.from({ length: 160 }, (_, i) => { const t = i * T / 160; return [-16 * Math.sin(t) ** 3, 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)]; })]],
  ['clover', 'Clover', ['leaves'], d => { const n = d.leaves, out = []; for (let k = 0; k < n; k++) { const a = Math.PI / 2 + (n % 2 ? 0 : Math.PI / n) + k * T / n, c = Math.cos(a), s = Math.sin(a); out.push(Array.from({ length: 80 }, (_, i) => { const t = i * T / 80, x = -16 * Math.sin(t) ** 3 * 1.45, y = (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 17) * 1.75; return [x * s + y * c, -x * c + y * s]; })); } out.push(polar(60, 23)); const st = [[-3, -4], [-1, -34], [4, -52], [12, -50], [7, -34], [5, -4]]; out.push(st.map(p => p)); return out; }],
  ['star', 'Star', ['points', 'bite'], d => [polar(d.points * 2, (a, i) => i % 2 ? 50 * (1 - d.bite * .75) : 50)]],
  ['shield', 'Shield', [], () => [[[-42, 46], ...arc(8, 8, 50, 180, 247, 20), [0, -52], ...arc(-8, 8, 50, 293, 360, 20), [42, 46]]]]
];

const noise = seed => { const r = rng(seed), P = Array.from({ length: 256 }, () => r()), v = (x, y) => P[(P[(x & 255)] * 255 + y * 57 | 0) & 255]; return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - X), w = f(y - Y), l = (a, b, t) => a + (b - a) * t; return l(l(v(X, Y), v(X + 1, Y), u), l(v(X, Y + 1), v(X + 1, Y + 1), u), w); }; };

// Patterns fill a square of half-width R (mm). s: scale in mm, w: line weight 0..1. Returns loops, or {field} to be traced
const bar = (x0, y0, x1, y1, w) => { const a = Math.atan2(y1 - y0, x1 - x0), s = Math.sin(a) * w / 2, c = Math.cos(a) * w / 2; return [[x0 + s, y0 - c], [x1 + s, y1 - c], [x1 - s, y1 + c], [x0 - s, y0 + c]]; };
const hexes = (R, s, fn) => { const out = [], h = s * Math.sqrt(3) / 2; for (let j = -Math.ceil(R / h); j <= Math.ceil(R / h); j++) for (let i = -Math.ceil(R / s) - 1; i <= Math.ceil(R / s) + 1; i++) out.push(fn(i * s + (j & 1 ? s / 2 : 0), j * h)); return out; };
const lines = (R, s) => { const k = Math.ceil(R / s); return Array.from({ length: 2 * k + 1 }, (_, i) => (i - k) * s); };
export const PATTERNS = [
  ['none', 'Smooth'],
  ['stripes', 'Stripes', (R, s, w) => lines(R, s).map(x => bar(x, -R, x, R, s * w))],
  ['checker', 'Checkers', (R, s) => { const out = [], L = lines(R, s); L.forEach((x, i) => L.forEach((y, j) => (i + j) % 2 || out.push([[x + .02, y + .02], [x + s - .02, y + .02], [x + s - .02, y + s - .02], [x + .02, y + s - .02]]))); return out; }],
  ['topo', 'Contours', (R, s, w, seed) => { const f = noise(seed), g = noise(seed + 9); return { field: (x, y) => { const v = f(x / s / 2.6 + 40, y / s / 2.6 + 40) * .75 + g(x / s / 1.3 + 9, y / s / 1.3 + 9) * .25, t = v * 9; return 1 - Math.abs((t % 1) - .5) * 2 - (1 - w * .75) + .5; } }; }],
  ['camo', 'Liquid', (R, s, w, seed) => { const f = noise(seed), g = noise(seed + 5); return { field: (x, y) => f(x / s + 40, y / s + 40) * .7 + g(x / s * 2.2, y / s * 2.2 + 30) * .3 + (w - .5) * .6 }; }],
  ['honey', 'Honeycomb', (R, s, w) => hexes(R, s, (x, y) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3, r = s / Math.sqrt(3) * (1 - w * .5); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }))],
  ['dots', 'Dots', (R, s, w) => hexes(R, s, (x, y) => polar(28, s * w * .5).map(([a, b]) => [a + x, b + y]))],
  ['waves', 'Waves', (R, s, w) => lines(R + s, s).map(y => { const up = [], dn = []; for (let x = -R; x <= R; x += .8) { const v = y + Math.sin(x / s * 2.2) * s * .32; up.push([x, v - s * w / 2]); dn.unshift([x, v + s * w / 2]); } return [...up, ...dn]; })],
  ['rays', 'Sunburst', (R, s, w) => { const n = Math.max(8, Math.round(240 / s)); return Array.from({ length: n }, (_, i) => { const a = i * T / n, h = T / n * w / 2; return [[Math.cos(a - h) * 5, Math.sin(a - h) * 5], [Math.cos(a - h) * R * 1.5, Math.sin(a - h) * R * 1.5], [Math.cos(a + h) * R * 1.5, Math.sin(a + h) * R * 1.5], [Math.cos(a + h) * 5, Math.sin(a + h) * 5]]; }); }],
  ['rings', 'Rings', (R, s, w) => { const out = []; for (let r = s / 2; r < R * 1.45; r += s) { out.push(polar(200, r + s * w / 2)); if (r - s * w / 2 > .1) out.push(polar(200, r - s * w / 2).reverse()); } return out; }],
  ['grid', 'Grid', (R, s, w) => lines(R, s).flatMap(v => [bar(v, -R, v, R, s * w * .5), bar(-R, v, R, v, s * w * .5)])],
  ['terrazzo', 'Terrazzo', (R, s, w, seed) => { const r = rng(seed); return hexes(R, s, (x, y) => { x += (r() - .5) * s * .5; y += (r() - .5) * s * .5; const n = 4 + (r() * 3 | 0), q = s * (.12 + r() * .34) * (.6 + w), a0 = r() * T; return Array.from({ length: n }, (_, i) => { const a = a0 + (i + (r() - .5) * .5) * T / n, k = q * (.75 + r() * .35); return [x + Math.cos(a) * k, y + Math.sin(a) * k]; }); }); }],
  ['truchet', 'Maze curves', (R, s, w, seed) => { const r = rng(seed), out = [], h = s / 2, b = s * w * .25, q = (cx, cy, a) => [...arc(cx, cy, h + b, a, a + 90, 14), ...arc(cx, cy, h - b, a, a + 90, 14).reverse()]; for (const x of lines(R, s)) for (const y of lines(R, s)) r() < .5 ? out.push(q(x - h, y - h, 0), q(x + h, y + h, 180)) : out.push(q(x + h, y - h, 90), q(x - h, y + h, 270)); return out; }],
  ['arches', 'Arches', (R, s, w) => ({ field: (x, y) => { const h = s / 2, row = h * .5; for (let j = Math.floor((y - h) / row); j <= Math.ceil(y / row); j++) { const cx = Math.round((x - (j & 1 ? h : 0)) / s) * s + (j & 1 ? h : 0), cy = j * row, q = Math.hypot(x - cx, y - cy) / h; if (y < cy || q > 1) continue; const t = ((1 - q) * 3) % 1; return .5 + (w * .75 + .08 - t) * h / 3; } return 0; } })],
  ['herring', 'Herringbone', (R, s, w) => { const a = s * .5, g = a * (1 - w) * .35 + .15, n = Math.ceil(R / a) + 6, out = []; for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) { const k = ((i - j) % 6 + 6) % 6; if (k === 0) out.push([[i * a + g, j * a + g], [(i + 3) * a - g, j * a + g], [(i + 3) * a - g, (j + 1) * a - g], [i * a + g, (j + 1) * a - g]]); if (k === 5) out.push([[i * a + g, (j - 1) * a + g], [(i + 1) * a - g, (j - 1) * a + g], [(i + 1) * a - g, (j + 2) * a - g], [i * a + g, (j + 2) * a - g]]); } const c = Math.SQRT1_2; return out.map(l => l.map(([x, y]) => [(x - y) * c, (x + y) * c])); }]
];
