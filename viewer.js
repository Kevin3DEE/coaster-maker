// The 3D preview: one coaster to turn freely, the whole set in its container, or either one on a table.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { rng } from './shapes.js';
const SCENES = {
  studio: { sun: ['#ffffff', 2.7], sky: ['#ffffff', '#b9b3aa', .7], env: .8, at: [-160, 250, 320] },
  oak: { bg: 'linear-gradient(#f3ede3,#e2d3bd)', fog: '#e8dcc9', sun: ['#fff1da', 3.1], sky: ['#ffffff', '#b58c5e', .8], env: .55, at: [-250, -190, 280] },
  marble: { bg: 'linear-gradient(#ffffff,#e6e6e4)', fog: '#efefed', sun: ['#ffffff', 2.9], sky: ['#ffffff', '#cfcfcc', .8], env: .7, at: [210, -230, 280] },
  bar: { bg: 'linear-gradient(#1b1210,#2a1712)', fog: '#1d120f', sun: ['#ffc48c', 3.4], sky: ['#6a4a52', '#1d100c', .8], env: .28, at: [-210, -170, 230] }
};
const STOPS = { studio: ['#f4f2ee', '#c9c4bb'], oak: ['#f3ede3', '#e2d3bd'], marble: ['#ffffff', '#e6e6e4'], bar: ['#1b1210', '#2a1712'] };
export function makeViewer(canvas, stage, on) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = .82;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, 5, 9000), group = new THREE.Group(), table = new THREE.Group(); scene.add(group, table);
  // soft light panels, for something to reflect
  { const e = new THREE.Scene(), box = (c, i, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; e.background = new THREE.Color('#8d8983'); box('#ffffff', 9, -4, 5, 6, 5, 3); box('#fff4e4', 6, 6, 2, 4, 2, 6); box('#ffffff', 3, 0, -6, 3, 8, 1.5); box('#2a2826', 1, 0, 0, -8, 14, 14); const g = new THREE.PMREMGenerator(R); scene.environment = g.fromScene(e, .03).texture; }
  const sun = new THREE.DirectionalLight('#fff', 3), hemi = new THREE.HemisphereLight('#fff', '#888', .6); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .35; sun.shadow.bias = -.0004; sun.shadow.radius = 6; scene.add(sun, sun.target, hemi);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, tq = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), Q = (x, y, z) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z));
  let mode = 'studio', items = [], set = false, boxed = false, info = null, dist = 1, zoom = 1, spinning = false, ex = 0, exTo = 0, glassOn = false, dirty = true, moving = null, velo = null, goal = null, az = -1.2, el = .62, finish = 'matte', rad = 60, radTo = 60, mid = new THREE.Vector3(), W = 1, H = 1;
  group.quaternion.copy(Q(-.62, .34, .1));

  function material(color) {
    const c = new THREE.Color(color), o = { matte: { roughness: .68 }, silk: { roughness: .32, metalness: .3, clearcoat: .4, clearcoatRoughness: .3 }, gloss: { roughness: .16, clearcoat: 1, clearcoatRoughness: .06 }, metal: { roughness: .27, metalness: .96 } }[finish] || {};
    const m = new THREE.MeshPhysicalMaterial({ color: c, side: THREE.DoubleSide, ...o }); return m;
  }
  const geo = p => { if (p.geo) return p.geo; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p.pos, 3)); g.setIndex(new THREE.BufferAttribute(p.idx, 1)); p.geo = toCreasedNormals(g, .5); g.dispose(); p.geo.computeBoundingBox(); return p.geo; };
  const solid = (p, color) => { const m = new THREE.Mesh(geo(p), material(color || p.color)); m.castShadow = m.receiveShadow = true; m.userData = { id: p.id }; return m; };
  const coaster = r => { const g = new THREE.Group(); r.parts.forEach(p => g.add(solid(p))); r.pads.forEach((p, i) => { const m = new THREE.Mesh(geo(p), new THREE.MeshStandardMaterial({ color: r.padColor, roughness: .95 })); m.castShadow = true; m.userData = { id: 'pad' + i }; g.add(m); }); return g; };

  /* a glass, for scale and for fun */
  let glass; function drink() {
    if (glass) return glass; glass = new THREE.Group(); const P = a => a.map(([x, y]) => new THREE.Vector2(x, y)), lathe = (a, m) => { const g = new THREE.LatheGeometry(P(a), 96); g.rotateX(Math.PI / 2); const q = new THREE.Mesh(g, m); glass.add(q); return q; };
    const clear = new THREE.MeshPhysicalMaterial({ color: '#f4fbff', transparent: true, opacity: .2, roughness: .04, clearcoat: 1, side: 2, depthWrite: false }), wet = new THREE.MeshPhysicalMaterial({ color: '#c2311f', transparent: true, opacity: .78, roughness: .1, clearcoat: 1 }), ice = new THREE.MeshPhysicalMaterial({ color: '#fff3ee', transparent: true, opacity: .55, roughness: .15, clearcoat: 1 });
    lathe([[0, .3], [30, .3], [32, 2], [38, 88], [37.5, 89.5], [36.2, 88.5], [31, 11], [0, 9]], clear).renderOrder = 3; lathe([[0, 9.6], [30.3, 11.4], [34, 58], [0, 58]], wet).renderOrder = 1;
    for (const [x, y, z, a, b] of [[-10, 6, 51, .3, .5], [12, -7, 54, .5, 1.2], [2, 15, 40, .9, .2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(21, 21, 21), ice); m.position.set(x, y, z); m.rotation.set(a, b, a); m.renderOrder = 2; glass.add(m); }
    const peel = new THREE.Mesh(new THREE.TorusGeometry(13, 2.4, 10, 40, 5), new THREE.MeshStandardMaterial({ color: '#ff8a1f', roughness: .6 })); peel.position.set(20, 8, 74); peel.rotation.set(1.2, .3, .4); glass.add(peel); glass.children[0].castShadow = true; return glass;
  }
  const tops = {}; function buildTable(name) {
    if (tops[name]) return tops[name]; const r = rng(name.length * 31), S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), wood = (a, streak) => {
      x.fillStyle = a; x.fillRect(0, 0, S, S); for (let p = 0; p < 4; p++) { const y0 = p * 256; x.save(); x.beginPath(); x.rect(0, y0, S, 256); x.clip(); x.fillStyle = streak[p % streak.length] + '30'; x.fillRect(0, y0, S, 256); const ph = r() * 9; for (let i = 0; i < 90; i++) { x.strokeStyle = streak[i % streak.length] + (i % 7 ? '2c' : '66'); x.lineWidth = .6 + r() * 2.2; x.beginPath(); const y = y0 + r() * 256, am = 3 + r() * 6; for (let u = 0; u <= S; u += 32) x.lineTo(u, y + Math.sin(u / S * 6.283 + ph) * am); x.stroke(); } x.fillStyle = '#00000055'; x.fillRect(0, y0, S, 2); x.restore(); } };
    if (name === 'oak') wood('#d2a878', ['#9c6b3c', '#e8c79c', '#b98650']); if (name === 'bar') wood('#4a2718', ['#23100a', '#7a4227', '#36190f']);
    if (name === 'marble') { x.fillStyle = '#f5f4f1'; x.fillRect(0, 0, S, S); x.lineCap = 'round'; for (let i = 0; i < 26; i++) { let a = r() * S, b = r() * S, t = .5 + r() * .7; const big = i % 5 === 0; x.lineJoin = 'round'; const line = [[a, b]]; for (let k = 0; k < 90; k++) { t += (r() - .5) * .5; a += Math.cos(t) * 13; b += Math.sin(t) * 13; line.push([a, b]); } for (const [w, o] of big ? [[16, .05], [7, .07], [2, .22]] : [[5, .04], [1.4, .1]]) { x.strokeStyle = `rgba(105,107,114,${o})`; x.lineWidth = w; x.beginPath(); line.forEach(q => x.lineTo(...q)); x.stroke(); } } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 9); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.CircleGeometry(2600, 96), new THREE.MeshPhysicalMaterial({ map: t, roughness: name === 'marble' ? .22 : name === 'bar' ? .3 : .6, clearcoat: name === 'oak' ? 0 : .6, clearcoatRoughness: .25 })); m.receiveShadow = true; m.position.z = -.05; return tops[name] = m;
  }

  /* where everything goes. g: [thing, resting place, lifted place] */
  function place() {
    const flat = mode !== 'studio'; for (const it of items) { it.g.position.lerpVectors(it.a, it.b, ex); it.g.visible = !it.only || ex > .02; }
    if (glass) glass.visible = glassOn && !set; if (glassOn && !set) { const g = drink(); g.position.set(0, 0, info?.T || 4); if (g.parent !== group) group.add(g); g.visible = true; }
    const keep = group.quaternion.clone(); group.quaternion.identity(); group.position.set(0, 0, 0); group.updateMatrixWorld(true); const b = new THREE.Box3(); for (const c of group.children) if (c.visible) b.expandByObject(c); group.quaternion.copy(keep);
    b.getCenter(mid); radTo = b.min.distanceTo(b.max) / 2; if (flat) { group.quaternion.identity(); group.position.set(-mid.x, -mid.y, -b.min.z); } dirty = true;
  }
  const layout = () => { place(); if (still) rad = radTo; };
  function pose() {
    const a = W / H, f = Math.tan(cam.fov * Math.PI / 360) * Math.min(1, a), s = Math.min(1, a * 1.15); dist = rad / f * (boxed ? 1.12 + .16 * ex : set ? 1.15 : 1.2) * (W < 500 ? 1.18 : 1) / zoom;
    if (mode === 'studio') { group.position.copy(mid).multiplyScalar(-1).applyQuaternion(group.quaternion); cam.up.set(0, 1, 0); cam.position.set(0, 0, dist); cam.lookAt(0, 0, 0); }
    else { const d = dist * 1.12, c = Math.cos(el), h = set || glassOn ? mid.z + group.position.z : 2; cam.up.set(0, 0, 1); cam.position.set(Math.cos(az) * c * d, Math.sin(az) * c * d, Math.sin(el) * d + h); cam.lookAt(0, 0, h); }
    cam.setViewOffset(W, H, 0, H * .03 * s, W, H);
  }
  function frame() {
    requestAnimationFrame(frame);
    if (Math.abs(exTo - ex) > .002) { ex += (exTo - ex) * (still ? 1 : .15); place(); } else if (ex !== exTo) { ex = exTo; place(); }
    if (Math.abs(radTo - rad) > .05) { rad += (radTo - rad) * (still ? 1 : .18); dirty = true; }
    if (goal) { group.quaternion.slerp(goal, still ? 1 : .17); if (group.quaternion.angleTo(goal) < .004) { group.quaternion.copy(goal); goal = null; } dirty = true; }
    if (spinning && !drag) { if (mode === 'studio') group.quaternion.multiply(tq.setFromAxisAngle(Z, .009)); else az += .005; dirty = true; }
    if (velo && !drag) { turn(velo[0], velo[1]); velo = [velo[0] * .93, velo[1] * .93]; if (Math.hypot(...velo) < .08) velo = null; }
    if (dirty && info) { dirty = false; pose(); R.render(scene, cam); }
  }
  function turn(dx, dy) { if (mode === 'studio') group.quaternion.premultiply(tq.setFromAxisAngle(Y, dx * .009)).premultiply(tq.setFromAxisAngle(X, dy * .009)).normalize(); else { az -= dx * .007; el = Math.max(.12, Math.min(1.5, el + dy * .006)); } dirty = true; }

  /* pointer: drag turns, two fingers twist and zoom, a still press picks */
  const ray = new THREE.Raycaster(), pts = new Map(); let drag = null, pinch = null;
  const aim = e => { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), cam); };
  const onFace = e => { aim(e); group.updateMatrixWorld(); const l = ray.ray.clone().applyMatrix4(group.matrixWorld.clone().invert()), t = (info.T - l.origin.z) / l.direction.z; return Math.abs(l.direction.z) < .12 ? null : [l.origin.x + l.direction.x * t, l.origin.y + l.direction.y * t]; };
  const meshes = () => { const out = []; group.traverse(o => o.isMesh && o.visible && o.userData.id && out.push(o)); return out; };
  canvas.addEventListener('pointerdown', e => { canvas.setPointerCapture(e.pointerId); pts.set(e.pointerId, e); velo = null; goal = null; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), a: Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX), z: zoom }; drag = null; return; } drag = { x: e.clientX, y: e.clientY, far: 0, from: moving && !set && e.button === 0 ? onFace(e) : null, roll: e.shiftKey || e.button === 2 }; });
  canvas.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
    if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], ang = Math.atan2(b.clientY - a.clientY, b.clientX - a.clientX); zoomTo(pinch.z * Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.d); if (mode === 'studio') group.quaternion.premultiply(tq.setFromAxisAngle(Z, pinch.a - ang)); pinch.a = ang; dirty = true; return; }
    if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY; drag.far += Math.hypot(dx, dy);
    if (drag.from) { const p = onFace(e); if (p) { drag.to = [p[0] - drag.from[0], p[1] - drag.from[1]]; for (const m of meshes()) if (m.userData.id.startsWith('L:' + moving)) { m.position.x = drag.to[0]; m.position.y = drag.to[1]; } dirty = true; } return; }
    if (drag.roll && mode === 'studio') { group.quaternion.premultiply(tq.setFromAxisAngle(Z, -dx * .01)); dirty = true; return; }
    turn(dx, dy); velo = [dx, dy]; drag.t = performance.now();
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!drag) return; const D = drag; drag = null; if (D.from && D.to) return on.moved(moving, D.to[0], D.to[1]); if (still || performance.now() - (D.t || 0) > 60) velo = null; if (D.far < 5 && e.type === 'pointerup') { aim(e); const h = ray.intersectObjects(meshes(), false)[0]; if (h) { let g = h.object; while (g && g.userData.at === undefined && g !== group) g = g.parent; on.pick(h.object.userData.id, g?.userData.at); } } };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('contextmenu', e => e.preventDefault());
  const zoomTo = z => { zoom = Math.max(.35, Math.min(5, z)); dirty = true; }; canvas.addEventListener('wheel', e => { e.preventDefault(); zoomTo(zoom * Math.exp(-e.deltaY * .0012)); }, { passive: false });
  canvas.tabIndex = 0; canvas.addEventListener('keydown', e => { const k = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[e.key]; if (k) { e.preventDefault(); goal = null; turn(...k); } else if (e.key === '+' || e.key === '=') zoomTo(zoom * 1.15); else if (e.key === '-') zoomTo(zoom / 1.15); });
  function size() { const b = stage.getBoundingClientRect(); W = Math.max(50, b.width); H = Math.max(50, b.height); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); dirty = true; } const ro = new ResizeObserver(size); ro.observe(stage); size();
  function light(name) { const s = SCENES[name]; sun.color.set(s.sun[0]); sun.intensity = s.sun[1]; hemi.color.set(s.sky[0]); hemi.groundColor.set(s.sky[1]); hemi.intensity = s.sky[2]; hemi.position.set(0, name === 'studio' ? 1 : 0, name === 'studio' ? .4 : 1); sun.position.set(...s.at); const c = sun.shadow.camera, q = 220; c.left = c.bottom = -q; c.right = c.top = q; c.near = 5; c.far = 1100; c.updateProjectionMatrix(); scene.environmentIntensity = s.env; scene.fog = s.fog ? new THREE.Fog(s.fog, 900, 2600) : null; }
  light('studio'); frame();

  let used = new Set(); const drop = o => o.traverse(m => m.isMesh && m.material.dispose());
  const POSES = { one: { tilt: Q(-.62, .34, .1), face: Q(0, 0, 0), back: Q(0, Math.PI, 0), edge: Q(-Math.PI / 2, 0, 0) }, set: { tilt: Q(-1.08, 0, .45), face: Q(-Math.PI / 2, 0, 0), back: Q(-Math.PI / 2, 0, Math.PI), edge: Q(0, 0, 0) } };
  return {
    // list: the coasters to show. box: their container, or null
    show(list, box, whole, f, at) {
      items.forEach(it => { group.remove(it.g); drop(it.g); }); items = []; info = list[0]; finish = f; const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), was = set, wasBox = boxed; set = whole; boxed = whole && !!box;
      const now = new Set(); for (const r of [...list, box].filter(Boolean)) for (const p of [...r.parts, ...(r.pads || []), ...(r.lid || [])]) now.add(p); for (const p of used) if (!now.has(p)) { p.geo?.dispose(); p.geo = null; } used = now;
      const add = (g, a, b = a, o = {}) => { g.userData.at ??= o.at; group.add(g); items.push({ g, a, b, ...o }); };
      if (!whole) add(coaster(list[0]), V());
      else if (box) {
        const h = new THREE.Group(); box.parts.forEach(p => h.add(solid(p))); add(h, V()); const n = box.seats.length, high = Math.max(...list.map(r => r.high));
        box.seats.forEach((s, i) => { const g = coaster(list[i % list.length]); if (s.up) { g.rotation.x = Math.PI / 2; add(g, V(0, s.y, s.z), V(0, s.y - (n / 2 - i - .5) * 9, s.z + 60 + (i % 2) * 14), { at: i }); } else { g.rotation.z = 0; add(g, V(0, 0, s.z), V(0, 0, box.H + 16 + i * (high + 13)), { at: i }); } });
        if (box.lid.length) { const l = new THREE.Group(); box.lid.forEach(p => l.add(solid(p))); add(l, V(0, 0, box.lidAt), V(0, 0, box.H + 34 + n * (high + 13))); }
      } else { const c = Math.ceil(Math.sqrt(list.length)), sx = Math.max(...list.map(r => r.dims[0])) + 9, sy = Math.max(...list.map(r => r.dims[1])) + 9, rows = Math.ceil(list.length / c); list.forEach((r, i) => { const row = i / c | 0, inRow = row === rows - 1 ? list.length - row * c : c; add(coaster(r), V((i % c - (inRow - 1) / 2) * sx, -(row - (rows - 1) / 2) * sy, 0), undefined, { at: i }); }); }
      if (wasBox !== boxed && mode === 'studio') { goal = null; group.quaternion.copy(POSES[boxed ? 'set' : 'one'].tilt); } if (was !== whole || wasBox !== boxed) zoom = 1; layout(); if (was !== whole) rad = radTo;
    },
    scene(n) { const tilt = POSES[boxed ? 'set' : 'one'].tilt; mode = n; stage.style.background = SCENES[n].bg || ''; stage.dataset.scene = n; stage.querySelector('#shade').style.display = n === 'studio' ? '' : 'none'; table.clear(); if (n !== 'studio') table.add(buildTable(n)); light(n); zoom = 1; goal = null; if (n === 'studio') group.quaternion.copy(tilt); else { az = -1.2; el = set || glassOn ? .5 : .72; } layout(); },
    view(v) { zoom = 1; velo = null; if (mode !== 'studio') { if (v === 'face') { el = boxed ? .14 : 1.5; az = -Math.PI / 2; } else if (v === 'edge') { el = boxed ? 1.5 : .14; az = -Math.PI / 2; } else { el = set || glassOn ? .5 : .72; az = -1.2; } } else goal = POSES[boxed ? 'set' : 'one'][v].clone(); dirty = true; },
    spin(v) { spinning = v; }, lift(v) { exTo = v ? 1 : 0; dirty = true; }, glass(v) { glassOn = v; if (v && mode === 'studio') goal = POSES.set.tilt.clone(); if (v) el = Math.min(el, .5); layout(); }, move(v) { moving = v; canvas.classList.toggle('move', !!v); }, get mode() { return mode; },
    thumb(r, f, out) {       // a small picture of any design, drawn in a corner of the same canvas
      const keep = finish; finish = f; const g = coaster(r); finish = keep; const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 1, 3000), l = new THREE.DirectionalLight('#fff', 2.8), px = Math.floor(Math.min(240, W, H)); g.rotation.set(-.55, .3, .06); l.position.set(-150, 230, 300); s.add(g, l, new THREE.HemisphereLight('#fff', '#b9b3aa', .7)); s.environment = scene.environment; s.environmentIntensity = .8; c.position.z = Math.hypot(r.dims[0], r.dims[1]) * 1.88;
      const pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(px, px, false); R.render(s, c); const x = out.getContext('2d'); out.width = out.height = 240; x.drawImage(canvas, 0, 0, px, px, 0, 0, 240, 240); drop(g); for (const p of [...r.parts, ...r.pads]) { p.geo?.dispose(); p.geo = null; } R.setPixelRatio(pr); R.setSize(W, H, false); if (info) { pose(); R.render(scene, cam); }
    },
    picture() {
      const w = 1600, h = 1200, pr = R.getPixelRatio(), oW = W, oH = H; W = w; H = h; R.setPixelRatio(1); R.setSize(w, h, false); cam.aspect = w / h; pose(); cam.updateProjectionMatrix(); R.render(scene, cam);
      const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), g = mode === 'studio' ? x.createRadialGradient(w / 2, h * .42, 60, w / 2, h * .5, w * .7) : x.createLinearGradient(0, 0, 0, h); STOPS[mode].forEach((s, i) => g.addColorStop(i, s)); x.fillStyle = g; x.fillRect(0, 0, w, h); x.drawImage(canvas, 0, 0);
      W = oW; H = oH; R.setPixelRatio(pr); R.setSize(W, H, false); cam.aspect = W / H; pose(); cam.updateProjectionMatrix(); R.render(scene, cam); return new Promise(ok => c.toBlob(ok, 'image/png'));
    }
  };
}
