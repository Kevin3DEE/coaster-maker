// The design document: defaults, ready-made designs and colour schemes.
export const BASE = {
  v: 1, name: 'My coaster', shape: 'circle', size: 95, thick: 4, corner: 5, turn: 0, aspect: .8, sides: 6, points: 12, bite: .5, leaves: 4, seed: 3, artGap: 5,
  edgeStyle: 'round', edge: 1, rim: 'lip', rimW: 2.6, rimH: 1.6, rimSide: false, groove: false, grooveW: 2.4, grooveD: 1.2,
  pattern: 'none', patSize: 10, patWeight: .5, patAngle: 0, patDepth: .6, patMode: 'inlay', patSeed: 4,
  under: 'none', corkT: 2, padD: 10, padT: 1, padN: 4,
  count: 4, tints: [], holder: 'none', holdGap: .8, holdWall: 2.4, holdBase: 3, holdH: 100, holdLook: 'solid', holdOpen: 46, holdPosts: 3, holdNotch: true, holdWords: '', holdFont: 'anton', lidT: 3, lidArt: true,
  finish: 'matte', colors: { base: '#17191b', rim: '#17191b', pattern: '#33373a', text: '#f7f5ee', holder: '#17191b', lid: '#17191b', words: '#f7f5ee' }, layers: []
};
let n = 0; export const uid = () => Date.now().toString(36) + (n++).toString(36);
export const LAYER = { x: 0, y: 0, rot: 0, size: 50, mode: 'inlay', h: .6, clip: true, on: -1 };
export const icon = (icon, o = {}) => ({ ...LAYER, id: uid(), type: 'icon', name: 'Icon', icon, ...o });
export const text = (t, o = {}) => ({ ...LAYER, id: uid(), type: 'text', name: 'Text', text: t, font: 'rubik', size: 14, bend: 'none', spacing: 0, fit: false, ...o });
const c = (base, rim, pattern, text, holder = base, lid = holder) => ({ base, rim, pattern, text, holder, lid, words: holder === base ? text : base });
const W = '#f7f5ee', K = '#17191b';
export const PRESETS = [
  ['Sunburst', () => ({ colors: c(K, K, '#d9b45b', W, K, '#d9b45b'), pattern: 'rays', patSize: 7, patWeight: .42, rimW: 2.6 })],
  ['Long play', () => ({ colors: c(K, K, '#2e3235', W), rim: 'none', edge: .8, pattern: 'rings', patSize: 2.6, patWeight: .4, patMode: 'engrave', patDepth: .5, thick: 4, layers: [icon('record', { size: 37, name: 'Label', colors: ['#d8362a'] }), text('SIDE A', { font: 'anton', size: 4, y: 11, name: 'Words' })] })],
  ['Fresh squeeze', () => ({ colors: c('#ff8a1f', '#ff8a1f', '#ffb14d', W, W, '#ff8a1f'), rim: 'none', edge: 1.2, layers: [icon('citrus', { size: 90, colors: [W], name: 'Citrus' })] })],
  ['Fluted tile', () => ({ shape: 'squircle', colors: c('#e9e6df', '#e9e6df', '#d5d0c5', K), pattern: 'stripes', patSize: 5, patWeight: .5, patMode: 'raised', patDepth: .8, rimW: 3, rimH: .8 })],
  ['Terrazzo', () => ({ colors: c('#efe9dd', '#efe9dd', '#c9583e', K, '#c9583e', '#efe9dd'), pattern: 'terrazzo', patSize: 9, patWeight: .55, patSeed: 12, rim: 'none', edge: 1.4, thick: 5 })],
  ['Honeycomb', () => ({ shape: 'poly', sides: 6, size: 104, corner: 6, colors: c('#f0b429', '#f0b429', '#ffd45e', K, K, '#f0b429'), pattern: 'honey', patSize: 13, patWeight: .3, patMode: 'raised', patDepth: .8, rimW: 3 })],
  ['Contour map', () => ({ shape: 'pebble', seed: 5, size: 102, colors: c('#0f5a5c', '#0f5a5c', '#bfe3d6', W), pattern: 'topo', patSize: 15, patWeight: .2, rimW: 2.4, rimH: 1.2 })],
  ['Happy hour', () => ({ colors: c('#d8362a', W, '#e8574a', W, W, '#d8362a'), rimSide: true, layers: [icon('martini', { size: 46, y: 5, name: 'Martini' }), text('HAPPY HOUR', { bend: 'bottom', size: 7, font: 'anton', spacing: 1, name: 'Words' })] })],
  ['Maze', () => ({ shape: 'square', aspect: 1, corner: 9, size: 95, colors: c('#1f46c4', '#1f46c4', '#dfe6ff', W), pattern: 'truchet', patSize: 12, patWeight: .5, patSeed: 21, rimW: 2.6 })],
  ['Arches', () => ({ shape: 'arch', size: 108, corner: 5, colors: c('#c9583e', '#c9583e', '#f3d9c4', W, '#f3d9c4'), pattern: 'arches', patSize: 22, patWeight: .5, rimW: 3 })],
  ['House blend', () => ({ colors: c('#4a2c1b', '#d3b27a', '#5b3823', '#f1e3c8', '#d3b27a', '#4a2c1b'), rimW: 3, layers: [icon('coffee', { size: 40, y: 3, name: 'Coffee' }), text('HOUSE BLEND', { bend: 'top', size: 7, font: 'alfa', spacing: .6, name: 'Words' }), text('GOOD MORNING', { bend: 'bottom', size: 4.6, font: 'rubik', spacing: .8, name: 'Small words' })] })],
  ['Bottle top', () => ({ shape: 'gear', points: 21, bite: .5, size: 100, colors: c('#138a43', '#138a43', '#1ba052', W, K), rim: 'none', edge: 1.4, thick: 5, groove: true, layers: [text('COLD\nONES', { font: 'luckiest', size: 16, name: 'Words' })] })],
  ['Herringbone', () => ({ shape: 'poly', sides: 8, size: 102, corner: 4, colors: c('#6b4226', '#3b2416', '#a9713f', W, '#3b2416'), pattern: 'herring', patSize: 13, patWeight: .7, rimW: 3.4, rimH: 1.2 })],
  ['Monogram', () => ({ colors: c('#5b1024', '#5b1024', '#701a31', '#f1d9c6', '#f1d9c6', '#5b1024'), rim: 'double', rimW: 2, rimH: 1, layers: [text('K', { font: 'playfair', size: 34, name: 'Initial' })] })],
  ['Drip catcher', () => ({ shape: 'squircle', size: 98, colors: c('#8f989c', '#8f989c', '#7a8387', W, K), pattern: 'grid', patSize: 9, patWeight: .42, patAngle: 45, patMode: 'engrave', patDepth: 1.2, thick: 5, rimW: 3.6, rimH: 1.6 })],
  ['Mixed bar', () => ({ colors: c('#17191b', '#17191b', '#26292c', W, K, '#d8362a'), tints: ['#d8362a', '#0f5a5c', '#1f46c4', '#e0a100'], layers: [icon('wine', { size: 56, on: 0, name: 'Wine' }), icon('highball', { size: 56, on: 1, name: 'Highball' }), icon('beer', { size: 52, on: 2, name: 'Beer' }), icon('tumbler', { size: 52, on: 3, name: 'Whisky' })] })]
];
export const SCHEMES = [
  ['Mono', c(K, K, '#33373a', W)], ['Paper', c(W, W, '#d9d5ca', K, K, W)], ['Black tie', c(K, '#d9b45b', '#d9b45b', '#d9b45b', K, '#d9b45b')], ['Vermouth', c('#d8362a', W, '#e8574a', W, W, '#d8362a')],
  ['Clay', c('#c9583e', '#f3d9c4', '#dd7a5f', '#f3d9c4', '#f3d9c4', '#c9583e')], ['Lagoon', c('#0f5a5c', '#bfe3d6', '#177678', '#bfe3d6')], ['Cobalt', c('#1f46c4', W, '#3b62e0', W)], ['Espresso', c('#4a2c1b', '#d3b27a', '#5b3823', '#f1e3c8', '#d3b27a', '#4a2c1b')],
  ['Bordeaux', c('#5b1024', '#f1d9c6', '#701a31', '#f1d9c6')], ['Concrete', c('#8f989c', '#565d61', '#7a8387', W, '#565d61')], ['Citrus', c('#ff8a1f', W, '#ffb14d', W, W, '#ff8a1f')], ['Blush', c('#f0b7ac', '#8c2f39', '#e59c90', '#8c2f39', '#8c2f39', '#f0b7ac')]
];
export const FILAMENT = [['White', '#f7f5ee'], ['Bone', '#e3d9c0'], ['Sand', '#d3b27a'], ['Gold', '#d9b45b'], ['Sunflower', '#ffcf24'], ['Orange', '#ff8a1f'], ['Clay', '#c9583e'], ['Red', '#d8362a'], ['Maroon', '#5b1024'], ['Pink', '#f472a8'], ['Blush', '#f0b7ac'], ['Purple', '#5e3a9e'], ['Navy', '#0f2a4a'], ['Cobalt', '#1f46c4'], ['Sky', '#4fb3e8'], ['Teal', '#0f5a5c'], ['Mint', '#8fdcb8'], ['Lime', '#9bd21c'], ['Green', '#138a43'], ['Walnut', '#6b4226'], ['Espresso', '#4a2c1b'], ['Silver', '#a9b0b4'], ['Grey', '#565d61'], ['Black', '#17191b']];
