/**
 * Angel Plaza homepage 3D hero (시안 v5).
 * First screen: sign-less night building + real 연말경관조명 still.
 * v4b floor textures fade in after slabs open. Paths are site-root relative.
 */
import * as THREE from 'three';

const FLOORS = [
  { id: 'B',  label: '지하 1·2층', rail: 'B', shops: ['주차장'], lead: '주차장이에요. 차는 이 층으로 들어오시면 돼요.', h: 0.55, kind: 'plinth' },
  { id: '1F', label: '1층', rail: '1', shops: ['롯데슈퍼 내손점'], lead: '장 보러 오는 층이에요.', h: 1.62, kind: 'store' },
  { id: '2F', label: '2층', rail: '2', shops: ['다이소 의왕내손점'], lead: '생활용품을 사러 오는 층이에요.', h: 1.38, kind: 'store' },
  { id: '3F', label: '3층', rail: '3', shops: ['인덕원바른정형외과의원', '마음가는치과의원'], lead: '정형외과와 치과가 있는 층이에요.', h: 1.32, kind: 'office' },
  { id: '4F', label: '4층', rail: '4', shops: ['두리이비인후과의원 인덕원점', '내손우리약국', '온다윤 헤어살롱', '나란히 한의원', '4층 후면 임대 공간'], lead: '진료, 약국, 미용실이 한 층에 있어요. 후면 빈 공간은 카카오톡으로 문의해 주세요.', h: 1.32, kind: 'office' },
  { id: '5F', label: '5층', rail: '5', shops: ['365키즈병원 입원병동'], lead: '365키즈병원 입원병동이 있는 층이에요.', h: 1.00, kind: 'upper' },
  { id: '6F', label: '6층', rail: '6', shops: ['365키즈병원 외래', '오아리파인 뷰티', '365천사약국'], lead: '365키즈병원 외래와 약국, 뷰티 가게가 있어요.', h: 1.00, kind: 'upper' },
  { id: 'RF', label: '루프탑', rail: 'R', shops: ['무인카페 칠링', '옥상정원'], lead: '엘리베이터 R층이에요. 무인카페 칠링과 옥상정원이 있어요.', h: 0.42, kind: 'roof' },
];

const W = 9.2;
const D = 6.4;
const RADIUS = 1.45;
const CLOSED_GAP = 0.035;
const OPEN_GAP = 1.28;
const STONE = 0xe4d6c3;
const STONE_DEEP = 0xc9b8a4;
const PLINTH = 0x8a837a;
const GLASS = 0x6e8a7c;
const WOOD = 0x8a5a3a;
const LAWN = 0x5c6b48;
const METAL = 0x4a4a4a;

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile = Math.min(window.innerWidth, window.innerHeight) < 720;

const state = { p: 0, target: 0, explode: 0, night: 0, floorIndex: 0, idle: 0.62, t0: performance.now() };

const copies = [...document.querySelectorAll('.hero3d-panel .copy')];
const hint = document.getElementById('hint');
const card = document.getElementById('floor-card');
const finale = document.getElementById('finale');
const rail = document.getElementById('rail');
const stage = document.getElementById('stage');
finale.style.backgroundImage = 'url("assets/hero3d/garden_night.webp")';

function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function range(p, a, b) { return smooth((p - a) / Math.max(1e-6, b - a)); }

FLOORS.forEach((f, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = f.rail;
  b.setAttribute('aria-label', f.label);
  b.addEventListener('click', () => jumpToFloor(i));
  rail.appendChild(b);
});

function pinMetrics() {
  const pin = document.getElementById('hero3d-pin');
  const header = document.querySelector('.top');
  const headerH = header ? header.getBoundingClientRect().height : 0;
  if (!pin) {
    const el = document.scrollingElement || document.documentElement;
    return { top: 0, max: Math.max(1, el.scrollHeight - window.innerHeight), headerH };
  }
  const top = pin.offsetTop;
  const max = Math.max(1, pin.offsetHeight - (window.innerHeight - headerH));
  return { top, max, headerH };
}

function floorHash(f) {
  if (f.id === 'B') return 'f-B1-B2';
  return 'f-' + f.id;
}

function jumpToFloor(i) {
  const f = FLOORS[i];
  if (f.id === 'RF') {
    const t = 0.18 + (i / (FLOORS.length - 1)) * 0.58;
    const { top, max } = pinMetrics();
    const el = document.scrollingElement || document.documentElement;
    el.scrollTo({ top: top + t * max, behavior: reduced ? 'auto' : 'smooth' });
    return;
  }
  window.location.href = 'floors/#' + floorHash(f);
}

function fillFallback() {
  const box = document.getElementById('fallback-floors');
  box.innerHTML = FLOORS.map((f) => `<dt>${f.label}</dt><dd>${f.shops.join(', ')}</dd>`).join('');
}

/* ---------- textures ---------- */
function canvasTex(size, draw, repeat = 1) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeStoneMap() {
  return canvasTex(512, (ctx, s) => {
    ctx.fillStyle = '#e6d9c8';
    ctx.fillRect(0, 0, s, s);
    const tiles = 16;
    const tw = s / tiles;
    for (let y = 0; y < tiles; y++) {
      for (let x = 0; x < tiles; x++) {
        const n = ((x * 13 + y * 29) % 11) / 11;
        const r = 226 + Math.floor(n * 8);
        const g = 214 + Math.floor(n * 6);
        const b = 196 + Math.floor(n * 5);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x * tw + 0.5, y * tw + 0.5, tw - 1, tw - 1);
      }
    }
    const img = ctx.getImageData(0, 0, s, s);
    for (let i = 0; i < img.data.length; i += 4) {
      const k = (Math.random() - 0.5) * 8;
      img.data[i] = clamp(img.data[i] + k, 0, 255);
      img.data[i + 1] = clamp(img.data[i + 1] + k, 0, 255);
      img.data[i + 2] = clamp(img.data[i + 2] + k, 0, 255);
    }
    ctx.putImageData(img, 0, 0);
  }, 2);
}

function makeGroundMap() {
  return canvasTex(1024, (ctx, s) => {
    ctx.fillStyle = '#1a1d22';
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = 'rgba(210, 198, 170, 0.28)';
    ctx.lineWidth = 1;
    const step = s / 16;
    for (let i = 0; i <= 16; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step, 0); ctx.lineTo(i * step, s); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step); ctx.lineTo(s, i * step); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(210, 198, 170, 0.12)';
    const step2 = s / 64;
    for (let i = 0; i <= 64; i++) {
      ctx.beginPath();
      ctx.moveTo(i * step2, 0); ctx.lineTo(i * step2, s); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * step2); ctx.lineTo(s, i * step2); ctx.stroke();
    }
  }, 8);
}

function makeDuskEnv(renderer) {
  const faces = [];
  const labels = ['px', 'nx', 'py', 'ny', 'pz', 'nz'];
  for (let i = 0; i < 6; i++) {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const grd = g.createLinearGradient(0, 0, 0, 256);
    if (labels[i] === 'py') {
      grd.addColorStop(0, '#0a1018');
      grd.addColorStop(1, '#1a2740');
    } else if (labels[i] === 'ny') {
      grd.addColorStop(0, '#161412');
      grd.addColorStop(1, '#0c0c0e');
    } else {
      grd.addColorStop(0, '#0d1522');
      grd.addColorStop(0.42, '#1c2a40');
      grd.addColorStop(0.7, '#3a3340');
      grd.addColorStop(0.88, '#c4845a');
      grd.addColorStop(1, '#1a1614');
    }
    g.fillStyle = grd;
    g.fillRect(0, 0, 256, 256);
    faces.push(c);
  }
  const cube = new THREE.CubeTexture(faces);
  cube.needsUpdate = true;
  cube.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromCubemap(cube).texture;
  pmrem.dispose();
  return env;
}

/* ---------- footprint: one large rounded street corner, as on the real facade ---------- */
function footprint(w, d, r) {
  const s = new THREE.Shape();
  const hw = w / 2, hd = d / 2;
  // +Z front, -X is the distinctive rounded corner
  s.moveTo(-hw + r, -hd);
  s.lineTo(hw, -hd);
  s.lineTo(hw, hd);
  s.lineTo(-hw + r, hd);
  s.quadraticCurveTo(-hw, hd, -hw, hd - r);
  s.lineTo(-hw, -hd + r);
  s.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return s;
}

function extrudeFloor(w, d, h, r, segs) {
  const geo = new THREE.ExtrudeGeometry(footprint(w, d, r), {
    depth: h,
    bevelEnabled: false,
    curveSegments: segs,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -h / 2, 0);
  geo.computeVertexNormals();
  return geo;
}

function hash(n) { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); }

let renderer, scene, camera, building, floorGroups, dirLight, hemi, fillLight, ambLight, envMap;
let nightLights = [];
let stoneMap, groundMap;
let photoMeshes = [];
let procMeshes = [];
let jointMeshes = [];
let backdropMesh = null;
let texConfig = { faces: {} };
let texMaps = {};
const clock = new THREE.Clock();

function createRenderer() {
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !mobile,
      alpha: false,
      powerPreference: mobile ? 'low-power' : 'high-performance',
    });
  } catch (err) {
    return false;
  }
  if (!renderer.getContext()) return false;
  const pr = mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75);
  renderer.setPixelRatio(pr);
  const { w, h } = stageSize();
  renderer.setSize(w, h, false);
  renderer.setClearColor(0x0c121c, 1);
  renderer.shadowMap.enabled = !mobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  stage.insertBefore(renderer.domElement, finale);
  return true;
}

function stageSize() {
  const r = stage.getBoundingClientRect();
  return { w: Math.max(2, Math.floor(r.width)), h: Math.max(2, Math.floor(r.height)) };
}

function makeMats() {
  const stone = new THREE.MeshStandardMaterial({
    color: STONE,
    map: stoneMap,
    roughness: 0.58,
    metalness: 0.03,
    envMapIntensity: 0.45,
  });
  const stoneDark = new THREE.MeshStandardMaterial({
    color: STONE_DEEP,
    map: stoneMap,
    roughness: 0.7,
    metalness: 0.02,
    envMapIntensity: 0.3,
  });
  const glassLit = new THREE.MeshStandardMaterial({
    color: GLASS,
    roughness: 0.12,
    metalness: 0.55,
    envMapIntensity: 1.15,
    emissive: new THREE.Color(0xffc48a),
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.92,
  });
  const glassDim = new THREE.MeshStandardMaterial({
    color: GLASS,
    roughness: 0.1,
    metalness: 0.62,
    envMapIntensity: 1.25,
    emissive: new THREE.Color(0x1a2430),
    emissiveIntensity: 0.2,
    transparent: true,
    opacity: 0.88,
  });
  return { stone, stoneDark, glassLit, glassDim };
}

function addStorefront(group, w, d, h, mats, seed) {
  const front = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.72, 0.06), seed % 2 === 0 ? mats.glassLit : mats.glassDim);
  front.position.set(0.35, -0.02, d / 2 + 0.04);
  group.add(front);
  // mullions
  const bar = new THREE.MeshStandardMaterial({ color: 0xcfc3b0, roughness: 0.4, metalness: 0.15 });
  const cols = mobile ? 3 : 5;
  for (let i = 0; i <= cols; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.04, h * 0.72, 0.07), bar);
    m.position.set(-w * 0.3 + i * ((w * 0.72) / cols) + 0.35, -0.02, d / 2 + 0.07);
    group.add(m);
  }
  // side glass near the rounded corner
  const side = new THREE.Mesh(new THREE.BoxGeometry(0.06, h * 0.62, d * 0.28), mats.glassLit);
  side.position.set(-w / 2 - 0.02, -0.02, d * 0.18);
  group.add(side);
}

function addPunchedWindows(group, w, d, h, mats, seed, cols, rows) {
  const ww = 0.58, wh = h * 0.36;
  const span = w * 0.6;
  const startX = -span / 2 + 0.45;
  const step = cols > 1 ? span / (cols - 1) : 0;
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x5a534c, roughness: 0.7, metalness: 0.08 });
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = hash(seed * 10 + r * 7 + c * 3) > 0.42;
      const y = rows === 1 ? 0.02 : (r === 0 ? -h * 0.16 : h * 0.16);
      const x = startX + c * step;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.06, wh + 0.06, 0.04), frameMat);
      frame.position.set(x, y, d / 2 + 0.015);
      group.add(frame);
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.03), lit ? mats.glassLit : mats.glassDim);
      m.position.set(x, y, d / 2 + 0.04);
      group.add(m);
    }
  }
  for (let r = 0; r < rows; r++) {
    const lit = hash(seed + 40 + r) > 0.5;
    const y = rows === 1 ? 0.02 : (r === 0 ? -h * 0.16 : h * 0.16);
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, wh, 0.62), lit ? mats.glassLit : mats.glassDim);
    m.position.set(w / 2 + 0.03, y, 0.15);
    group.add(m);
  }
}

function makeCanopy(w, d) {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xb08a4f, roughness: 0.35, metalness: 0.55, envMapIntensity: 0.8,
  });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.06, 0.55), mat);
  slab.position.set(0.3, 0, d / 2 + 0.28);
  slab.castShadow = !mobile;
  g.add(slab);
  return g;
}

function makeRoof(w, d, mats) {
  const g = new THREE.Group();
  const lawn = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.86, 0.07, d * 0.78),
    new THREE.MeshStandardMaterial({ color: LAWN, roughness: 0.92, metalness: 0 })
  );
  lawn.position.y = 0.1;
  lawn.receiveShadow = true;
  g.add(lawn);

  const wood = new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.68, metalness: 0.05 });
  const deck = new THREE.Mesh(new THREE.BoxGeometry(w * 0.36, 0.05, d * 0.32), wood);
  deck.position.set(-w * 0.12, 0.15, 0.05);
  g.add(deck);

  const postH = 0.72;
  const metal = new THREE.MeshStandardMaterial({ color: METAL, roughness: 0.4, metalness: 0.6 });
  const posts = [[-0.9, -0.15], [-0.9, 0.45], [0.35, -0.15], [0.35, 0.45]];
  posts.forEach(([x, z]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, postH, 0.06), metal);
    p.position.set(x, 0.16 + postH / 2, z);
    g.add(p);
  });
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.03, 0.045), metal);
    slat.position.set(-0.28, 0.16 + postH, -0.15 + i * 0.08);
    g.add(slat);
  }

  // glass cafe volume (no invented signage) with a warm interior so rooftop chilling reads
  const room = new THREE.Mesh(new THREE.BoxGeometry(w * 0.34, 0.95, d * 0.38), mats.glassDim);
  room.position.set(w * 0.22, 0.55, -d * 0.08);
  g.add(room);
  const glow = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.30, 0.72, d * 0.32),
    new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc56a, emissiveIntensity: 0.85, roughness: 0.5, transparent: true, opacity: 0.55 })
  );
  glow.position.set(w * 0.22, 0.48, -d * 0.08);
  g.add(glow);
  const cafeLight = new THREE.PointLight(0xffd19a, 1.2, 6.5);
  cafeLight.position.set(w * 0.22, 0.7, -d * 0.08);
  g.add(cafeLight);
  nightLights.push(cafeLight);
  const tableMat = new THREE.MeshStandardMaterial({ color: WOOD, roughness: 0.7, metalness: 0.05 });
  [[-w * 0.08, 0.18], [w * 0.02, -0.22], [-w * 0.2, -0.05]].forEach(([x, z]) => {
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.04, 12), tableMat);
    top.position.set(x, 0.28, z);
    g.add(top);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), tableMat);
    leg.position.set(x, 0.16, z);
    g.add(leg);
  });

  // rail lights along the front parapet — confirmed rooftop lighting
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xffe2b0, emissive: 0xffc56a, emissiveIntensity: 2.4, roughness: 0.25,
  });
  const count = mobile ? 6 : 9;
  for (let i = 0; i < count; i++) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 10), lampMat);
    lamp.position.set(-w * 0.36 + i * (w * 0.72 / (count - 1)), 0.22, d * 0.42);
    g.add(lamp);
    const light = new THREE.PointLight(0xffc078, mobile ? 0.4 : 0.7, 4.0);
    light.position.copy(lamp.position);
    g.add(light);
    nightLights.push(light);
  }
  return g;
}

function makeLogo() {
  const g = new THREE.Group();
  const loader = new THREE.TextureLoader();
  loader.load('assets/img/logo.png', (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    const aspect = 928 / 121;
    const height = 0.28;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(height * aspect, height),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false })
    );
    g.add(mesh);
  });
  return g;
}


function yToV(y0, y1) {
  // JSON y is measured from the top of the image; Three.js UV v=0 is the bottom.
  return { v0: 1 - y1, v1: 1 - y0 };
}

function planeUV(w, h, u0, u1, v0, v1) {
  const geo = new THREE.PlaneGeometry(w, h, 1, 1);
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    uv.setXY(i, u0 + uv.getX(i) * (u1 - u0), v0 + uv.getY(i) * (v1 - v0));
  }
  uv.needsUpdate = true;
  return geo;
}

function cornerShell(radius, height, segs, u0, u1, v0, v1) {
  const cols = Math.max(4, segs);
  const pos = [];
  const nor = [];
  const uv = [];
  const idx = [];
  for (let iy = 0; iy <= 1; iy++) {
    const ty = iy;
    const y = -height / 2 + ty * height;
    for (let i = 0; i <= cols; i++) {
      const t = i / cols;
      const theta = Math.PI - t * (Math.PI / 2);
      const cx = Math.cos(theta);
      const cz = Math.sin(theta);
      pos.push(radius * cx, y, radius * cz);
      nor.push(cx, 0, cz);
      uv.push(u0 + t * (u1 - u0), v0 + ty * (v1 - v0));
    }
  }
  const stride = cols + 1;
  for (let i = 0; i < cols; i++) {
    const a = i;
    const b = i + 1;
    const c = i + stride;
    const d = i + 1 + stride;
    idx.push(a, b, d, a, d, c);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  return geo;
}

function photoMat(tex) {
  const m = new THREE.MeshStandardMaterial({
    map: tex,
    color: 0xffffff,
    roughness: 0.58,
    metalness: 0.03,
    envMapIntensity: 0.28,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  return m;
}

function faceSpec(name) {
  return (texConfig.faces && texConfig.faces[name]) || {};
}

function bandFor(floorId, faceName) {
  const spec = faceSpec(faceName);
  const bands = spec.bands || {};
  return bands[floorId] || null;
}

function addTexturedFront(group, ww, dd, rr, h, floorId, segs) {
  const spec = faceSpec('front');
  const tex = texMaps.front;
  if (!tex || !spec.src) return false;
  const band = bandFor(floorId, 'front');
  if (!band) return false;
  const { v0, v1 } = yToV(band.y0, band.y1);
  const wrap = spec.wrapCorner === true;
  const uSplit = wrap && Number.isFinite(spec.uSplit) ? spec.uSplit : 0;
  const mat = photoMat(tex);
  const frontW = ww - rr;
  const front = new THREE.Mesh(planeUV(frontW, h, uSplit, 1, v0, v1), mat);
  front.position.set(rr / 2, 0, dd / 2 + 0.025);
  front.userData.face = 'front';
  front.visible = false;
  group.add(front);
  photoMeshes.push(front);
  if (wrap) {
    const corner = new THREE.Mesh(cornerShell(rr, h, segs, 0, uSplit, v0, v1), mat);
    corner.position.set(-ww / 2 + rr, 0, dd / 2 - rr);
    corner.userData.face = 'corner';
    corner.visible = false;
    group.add(corner);
    photoMeshes.push(corner);
  }
  return true;
}

function addFaceShells(group, ww, dd, rr, h, floorId, stoneMat) {
  const mid = 0.02;
  const sides = [
    { name: 'left', w: dd - rr, pos: [-ww / 2 - mid, 0, -rr / 2], rotY: Math.PI / 2 },
    { name: 'right', w: dd, pos: [ww / 2 + mid, 0, 0], rotY: -Math.PI / 2 },
    { name: 'back', w: ww, pos: [0, 0, -dd / 2 - mid], rotY: Math.PI },
  ];
  sides.forEach((s) => {
    const tex = texMaps[s.name];
    const band = bandFor(floorId, s.name);
    let geo;
    let mat;
    if (tex && band) {
      const { v0, v1 } = yToV(band.y0, band.y1);
      geo = planeUV(s.w, h, 0, 1, v0, v1);
      mat = photoMat(tex);
    } else {
      geo = new THREE.PlaneGeometry(s.w, h);
      mat = stoneMat;
    }
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...s.pos);
    mesh.rotation.y = s.rotY;
    mesh.userData.face = s.name;
    mesh.receiveShadow = !mobile;
    if (tex && band) {
      mesh.visible = false;
      photoMeshes.push(mesh);
    }
    group.add(mesh);
  });
}

function addRooftopPhoto(group, ww, dd) {
  const tex = texMaps.rooftop;
  const spec = faceSpec('rooftop');
  if (!tex || !spec.src) return;
  const mat = photoMat(tex);
  mat.roughness = 0.85;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.9, dd * 0.82), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.14;
  mesh.userData.face = 'rooftop';
  group.add(mesh);
}

function addStorefrontPhoto(group, ww, dd, h) {
  const tex = texMaps.storefront;
  const spec = faceSpec('storefront');
  if (!tex || !spec.src) return;
  const mat = photoMat(tex);
  mat.roughness = 0.18;
  mat.metalness = 0.45;
  mat.envMapIntensity = 1.0;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ww * 0.72, h * 0.72), mat);
  mesh.position.set(0.35, -0.02, dd / 2 + 0.04);
  mesh.userData.face = 'storefront';
  group.add(mesh);
}

async function loadTextures() {
  try {
    const res = await fetch('assets/hero3d/textures_v4b.json');
    if (!res.ok) throw new Error('textures.json ' + res.status);
    texConfig = await res.json();
  } catch (err) {
    console.warn('hero3d textures_v4b.json을 읽지 못해 석재 재질만 씁니다.', err);
    texConfig = { faces: {} };
    return;
  }
  const loader = new THREE.TextureLoader();
  const faces = texConfig.faces || {};
  const jobs = Object.keys(faces).map((name) => {
    const spec = faces[name] || {};
    if (!spec.src) return Promise.resolve();
    return new Promise((resolve) => {
      loader.load(spec.src, (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy?.() || 1);
        tex.needsUpdate = true;
        texMaps[name] = tex;
        resolve();
      }, undefined, () => {
        console.warn('텍스처를 읽지 못했습니다:', spec.src);
        resolve();
      });
    });
  });
  await Promise.all(jobs);
}

function buildBuilding(mats) {
  building = new THREE.Group();
  floorGroups = [];
  const segs = mobile ? 6 : 14;
  let y = 0;
  FLOORS.forEach((f, i) => {
    const group = new THREE.Group();
    const isRoof = f.kind === 'roof';
    const isPlinth = f.kind === 'plinth';
    const ww = isPlinth ? W * 1.04 : isRoof ? W * 0.94 : W;
    const dd = isPlinth ? D * 1.04 : isRoof ? D * 0.94 : D;
    const rr = isPlinth ? RADIUS * 1.02 : RADIUS * (isRoof ? 0.9 : 1);
    const mat = (isPlinth ? mats.stoneDark : mats.stone).clone();
    const body = new THREE.Mesh(extrudeFloor(ww, dd, f.h, rr, segs), mat);
    body.castShadow = !mobile;
    body.receiveShadow = !mobile;
    group.add(body);

    // recessed joint (soft AO at the slab)
    const joint = new THREE.Mesh(
      extrudeFloor(ww + 0.04, dd + 0.04, 0.04, rr, segs),
      mats.stoneDark
    );
    joint.position.y = f.h / 2 + 0.01;
    group.add(joint);
    jointMeshes.push(joint);

    // Photo shells are hidden until floors open (see applyPhotoReveal)
    addTexturedFront(group, ww, dd, rr, f.h, f.id, segs);
    addFaceShells(group, ww, dd, rr, f.h, f.id, mat);
    if (isRoof) addRooftopPhoto(group, ww, dd);

    // v2 procedural facade: visible on the first (closed, night) screen
    const before = group.children.length;
    if (f.kind === 'store') addStorefront(group, ww, dd, f.h, mats, i);
    if (f.kind === 'office' || f.kind === 'upper') {
      addPunchedWindows(group, ww, dd, f.h, mats, i + 3, mobile ? 4 : 5, 1);
    }
    if (f.id === '1F') {
      const canopy = makeCanopy(ww, dd);
      canopy.position.y = f.h * 0.42;
      group.add(canopy);
    }
    for (let k = before; k < group.children.length; k++) procMeshes.push(group.children[k]);
    if (isRoof) group.add(makeRoof(ww, dd, mats));

    group.userData = { h: f.h, id: f.id, bodyMat: mat };
    group.position.y = y + f.h / 2;
    building.add(group);
    floorGroups.push(group);
    y += f.h + CLOSED_GAP;
  });

  const logo = makeLogo();
  logo.userData.isLogo = true;
  building.add(logo);
  building.userData.logo = logo;
  procMeshes.push(logo);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 80),
    new THREE.MeshStandardMaterial({
      color: 0x1a1d22,
      map: groundMap,
      roughness: 0.95,
      metalness: 0.04,
      envMapIntensity: 0.15,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.01;
  ground.receiveShadow = true;
  building.add(ground);

  scene.add(building);
}

function layoutFloors(explode) {
  let y = 0;
  floorGroups.forEach((g, i) => {
    const f = FLOORS[i];
    const gap = lerp(CLOSED_GAP, OPEN_GAP, explode);
    g.position.y = y + f.h / 2;
    y += f.h + gap;
    const on = state.floorIndex === i;
    const mats = g.userData.bodyMat;
    if (mats && mats.emissive) {
      mats.emissive = new THREE.Color(on ? 0x2a1c0c : 0x000000);
      mats.emissiveIntensity = on ? 0.08 : 0;
    }
  });
  const logo = building.userData.logo;
  // sit on the upper facade (6F), modest size, as on the real curved wall
  if (logo && floorGroups[6]) {
    const f = FLOORS[6];
    logo.position.set(-W * 0.12, floorGroups[6].position.y + f.h * 0.22, D / 2 + 0.08);
  }
  return y;
}

function setupLights() {
  // Start as v2 night; applyPhotoReveal lerps toward a softer day look when textures appear.
  hemi = new THREE.HemisphereLight(0x8aa0b8, 0x3a322c, 0.85);
  scene.add(hemi);
  dirLight = new THREE.DirectionalLight(0xffc49a, 1.05);
  dirLight.position.set(-8, 11, 10);
  dirLight.castShadow = !mobile;
  if (!mobile) {
    dirLight.shadow.mapSize.set(1536, 1536);
    const s = 16;
    dirLight.shadow.camera.left = -s;
    dirLight.shadow.camera.right = s;
    dirLight.shadow.camera.top = s;
    dirLight.shadow.camera.bottom = -s;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 40;
    dirLight.shadow.radius = 3.5;
    dirLight.shadow.bias = -0.0004;
  }
  scene.add(dirLight);
  fillLight = new THREE.DirectionalLight(0x8aa6c4, 0.45);
  fillLight.position.set(9, 7, -3);
  scene.add(fillLight);
  ambLight = new THREE.AmbientLight(0x4a5568, 0.35);
  scene.add(ambLight);
}

function addNightBackdrop() {
  const tex = texMaps.backdrop;
  if (!tex) return;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    fog: false,
    toneMapped: true,
  });
  // Large plate just behind the building, facing the default street camera.
  // fog is off so the 연말경관조명 still is actually visible around the mass.
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(42, 24), mat);
  mesh.position.set(2.2, 7.2, -9.5);
  mesh.lookAt(15.5, 8.0, 17.7);
  mesh.renderOrder = -2;
  scene.add(mesh);
  backdropMesh = mesh;
}

function applyPhotoReveal(explode) {
  // Closed building stays the v2 night look. Textures fade in as slabs open.
  const t = smooth(clamp((explode - 0.02) / 0.40, 0, 1));
  photoMeshes.forEach((m) => {
    if (!m.material) return;
    m.visible = t > 0.02;
    m.material.opacity = t;
    m.material.depthWrite = t > 0.35;
    m.material.transparent = t < 0.98;
  });
  const procOn = t < 0.82;
  procMeshes.forEach((m) => { m.visible = procOn; });
  jointMeshes.forEach((m) => { m.visible = t < 0.45; });
  if (backdropMesh && backdropMesh.material) {
    backdropMesh.material.opacity = 0.94 * (1 - t * 0.92);
    backdropMesh.visible = t < 0.96;
  }
  if (renderer) renderer.toneMappingExposure = lerp(1.25, 1.05, t);
  if (hemi) hemi.intensity = lerp(0.85, 0.95, t);
  if (dirLight) dirLight.intensity = lerp(1.05, 0.72, t);
  if (fillLight) fillLight.intensity = lerp(0.45, 0.38, t);
  if (ambLight) ambLight.intensity = lerp(0.35, 0.42, t);
  if (scene && scene.fog) {
    scene.fog.color.setHex(t < 0.5 ? 0x101820 : 0x141c26);
    scene.fog.near = lerp(16, 20, t);
    scene.fog.far = lerp(46, 54, t);
  }
  if (scene && scene.background && scene.background.isColor) {
    scene.background.setHex(t < 0.5 ? 0x0c121c : 0x121820);
  }
}

const CAM = {
  keys: [
    { p: 0.00, dist: 23.5, height: 8.4, theta: 0.72, lookY: 4.6 },
    { p: 0.16, dist: 26.0, height: 11.4, theta: 0.82, lookY: 7.6 },
    { p: 0.32, dist: 24.0, height: 10.6, theta: 0.90, lookY: 7.2 },
    { p: 0.50, dist: 17.5, height: 5.2, theta: 0.98, lookY: 3.0 },
    { p: 0.72, dist: 18.0, height: 9.2, theta: 1.06, lookY: 7.0 },
    { p: 1.00, dist: 16.0, height: 12.2, theta: 0.92, lookY: 10.0 },
  ],
};

function camAt(p) {
  const ks = CAM.keys;
  let i = 0;
  while (i < ks.length - 2 && p > ks[i + 1].p) i++;
  const a = ks[i], b = ks[i + 1];
  const t = range(p, a.p, b.p);
  return {
    dist: lerp(a.dist, b.dist, t),
    height: lerp(a.height, b.height, t),
    theta: lerp(a.theta, b.theta, t),
    lookY: lerp(a.lookY, b.lookY, t),
  };
}

function applyCamera(p, dt) {
  if (!reduced && p < 0.12) state.idle += dt * 0.07;
  const c = camAt(p);
  const theta = c.theta + (p < 0.14 ? Math.sin(state.idle) * 0.18 : Math.sin(state.idle) * 0.18 * (1 - range(p, 0.08, 0.2)));
  const mul = mobile ? 1.18 : 1;
  camera.position.set(Math.sin(theta) * c.dist * mul, c.height + (mobile ? 0.8 : 0), Math.cos(theta) * c.dist * mul);
  camera.lookAt(0, c.lookY, 0);
}

function storyFromScroll(p) {
  let explode;
  if (p < 0.14) explode = 0;
  else if (p < 0.32) explode = range(p, 0.14, 0.32);
  else if (p < 0.82) explode = 1;
  else explode = lerp(1, 0.15, range(p, 0.82, 0.94));
  const night = p < 0.72 ? 0 : range(p, 0.72, 0.84);
  let floorIndex;
  if (p < 0.18) floorIndex = -1;
  else if (p < 0.32) floorIndex = Math.round(range(p, 0.18, 0.32) * (FLOORS.length - 1));
  else if (p < 0.52) floorIndex = p < 0.38 ? 0 : p < 0.45 ? 1 : 2;
  else if (p < 0.74) floorIndex = 3 + Math.round(range(p, 0.52, 0.74) * 3);
  else floorIndex = 7;
  return { explode: clamp(explode, 0, 1), night: clamp(night, 0, 1), floorIndex };
}

function updateUI(p, floorIndex, night) {
  const ch = p < 0.16 ? 0 : p < 0.34 ? 1 : p < 0.52 ? 2 : p < 0.74 ? 3 : 4;
  copies.forEach((el, i) => el.classList.toggle('is-on', i === ch));
  finale.style.opacity = String(night);
  if (renderer) {
    renderer.domElement.style.opacity = String(1 - night);
    renderer.domElement.style.visibility = night > 0.92 ? 'hidden' : 'visible';
  }
  if (hint) hint.classList.toggle('is-hide', p > 0.08);
  [...rail.querySelectorAll('button')].forEach((b, i) => b.classList.toggle('is-on', i === floorIndex));
  if (floorIndex >= 0 && p >= 0.18 && night < 0.35) {
    const f = FLOORS[floorIndex];
    document.getElementById('fc-title').textContent = f.label;
    document.getElementById('fc-lead').textContent = f.lead;
    document.getElementById('fc-shops').innerHTML = f.shops.map((s) => `<li>${s}</li>`).join('');
    const acts = document.getElementById('fc-acts');
    if (acts) {
      if (f.id === 'RF') {
        acts.innerHTML = '<a class="h3d-btn h3d-btn--gold" href="chilling/">칠링 소개 보기</a>'
          + '<button type="button" class="h3d-btn h3d-btn--line" data-kakao-open="1">카카오톡 문의</button>';
      } else {
        acts.innerHTML = '<a class="h3d-btn h3d-btn--line" href="floors/#' + floorHash(f) + '">이 층 가게 보기</a>';
      }
    }
    card.hidden = false;
    card.classList.add('is-on');
  } else {
    card.classList.remove('is-on');
  }
}

function readScroll() {
  const { top, max } = pinMetrics();
  const el = document.scrollingElement || document.documentElement;
  return clamp((el.scrollTop - top) / max, 0, 1);
}

function syncChrome() {
  const pin = document.getElementById('hero3d-pin');
  const header = document.querySelector('.top');
  if (!pin) return;
  const headerH = header ? header.getBoundingClientRect().height : 0;
  const pinTop = pin.getBoundingClientRect().top;
  const offset = pinTop > headerH ? pinTop : headerH;
  document.documentElement.style.setProperty('--hero3d-top', `${Math.round(headerH)}px`);
  document.documentElement.style.setProperty('--hero3d-offset', `${Math.round(offset)}px`);
}

function showFallback(reason) {
  console.warn('3D fallback:', reason);
  const pin = document.getElementById('hero3d-pin');
  if (pin) pin.classList.add('is-fallback');
  const fb = document.getElementById('fallback');
  if (fb) fb.classList.add('is-show');
  fillFallback();
  if (stage) stage.style.visibility = 'hidden';
}

function onResize() {
  syncChrome();
  if (!renderer || !camera) return;
  const { w, h } = stageSize();
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  renderer.setPixelRatio(mobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.75));
}

async function start() {
  fillFallback();
  syncChrome();
  if (!createRenderer()) { showFallback('webgl'); return; }
  await loadTextures();
  await new Promise((resolve) => {
    const loader = new THREE.TextureLoader();
    loader.load('assets/hero3d/night_rooftop.webp', (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 1);
      texMaps.backdrop = tex;
      resolve();
    }, undefined, () => resolve());
  });
  scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x101820, 16, 46);
  scene.background = new THREE.Color(0x0c121c);
  const { w, h } = stageSize();
  camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 90);
  try { envMap = makeDuskEnv(renderer); scene.environment = envMap; } catch (e) { /* env optional */ }
  setupLights();
  stoneMap = makeStoneMap();
  groundMap = makeGroundMap();
  const mats = makeMats();
  buildBuilding(mats);
  addNightBackdrop();
  layoutFloors(0);
  applyPhotoReveal(0);

  window.addEventListener('resize', onResize, { passive: true });
  new ResizeObserver(onResize).observe(stage);
  window.addEventListener('scroll', () => { syncChrome(); state.target = readScroll(); }, { passive: true });
  state.target = readScroll();
  state.p = state.target;

  let running = true;
  document.addEventListener('visibilitychange', () => {
    running = document.visibilityState === 'visible';
    if (running) { clock.getDelta(); raf(); }
  });

  function raf() {
    if (!running) return;
    requestAnimationFrame(raf);
    const dt = Math.min(0.05, clock.getDelta());
    const ease = reduced ? 1 : 0.14;
    state.p = lerp(state.p, state.target, ease);
    const story = storyFromScroll(state.p);
    state.explode = story.explode;
    state.night = story.night;
    state.floorIndex = story.floorIndex;
    layoutFloors(state.explode);
    applyPhotoReveal(state.explode);
    applyCamera(state.p, dt);
    updateUI(state.p, state.floorIndex, state.night);
    renderer.render(scene, camera);
  }
  raf();
  window.__ap3d = {
    ok: true, renderer, version: 5, site: true, textures: texConfig, maps: Object.keys(texMaps), photoCount: photoMeshes.length, state,
    setProgress(p) { state.target = p; state.p = p; },
  };
}

window.addEventListener('error', (e) => {
  if (!window.__ap3d) showFallback(e.message || 'error');
});

start();
