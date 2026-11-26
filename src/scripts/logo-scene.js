// ATA-GEM 3D sahnesi: iki poz arasında geçiş yapan tek model.
//   Hat pozu (m = 0): logonun parçaları patlatılmış bir montaj hattı olarak çalışır —
//     çark dilimleri kemer ve taban, küçük çarklar bant tahriki, alt çizgiler konveyör bant,
//     fabrika (+ iki küçük fabrika) arkada tüter, ortada pres kutuları basar.
//   Logo pozu (m = 1): bütün parçalar ATA-GEM Project Team logosundaki yerlerine kapanır.
// Dışarıdan kontrol:
//   set({ x, y, r })  → ekran merkezine göre px konum; r = LOGO pozunun px yarı genişliği
//   assemble(m)       → 0 hat, 1 logo
//   pointer(px, py)   → imlecin ekran merkezine göre px konumu (null: yok)
//   kick(v), tilt(nx, ny), play()
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Logo 640x640 px çizimden dünya birimine
const X = (px) => (px - 320) / 100;
const Y = (py) => (300 - py) / 100;

const NAVY = 0x0a0a58;
export const LOGO_HALF = 2.95; // logo pozunun yarı genişliği
export const LINE_HALF = 5.4; // hat pozunun yarı genişliği
export const LOGO_RATIO = 0.81; // yarı yükseklik / yarı genişlik
export const LINE_RATIO = 0.66;

// Hat yerleşimi (dünya birimi)
const BELT_Y = -2.3, BELT_Z = 0.6, BELT_HALF = 4.6;
const SLOT = 2.2; // kutuların bir adımda ilerlediği mesafe; pres x = 0'da
const CYCLE = 2.4; // bir üretim döngüsü (sn, normal hızda)

// ---------- Geometri yardımcıları ----------
function polygon(points) {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
const rect = (x1, y1, x2, y2) =>
  polygon([[X(x1), Y(y1)], [X(x2), Y(y1)], [X(x2), Y(y2)], [X(x1), Y(y2)]]);

function extrude(shape, depth, material, bevel = 0.025) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: 40,
    bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.7, bevelSegments: 2,
  });
  geo.translate(0, 0, -depth / 2);
  return new THREE.Mesh(geo, material);
}

function gearShape(teeth, rTip, rRoot, rHole) {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    const a = i * step + Math.PI / 2;
    [[rRoot, -0.34], [rTip, -0.2], [rTip, 0.2], [rRoot, 0.34]].forEach(([r, f]) =>
      pts.push([Math.cos(a + f * step) * r, Math.sin(a + f * step) * r]));
    for (let k = 1; k < 6; k++) {
      const b = a + (0.34 + (0.32 * k) / 6) * step;
      pts.push([Math.cos(b) * rRoot, Math.sin(b) * rRoot]);
    }
  }
  const shape = polygon(pts);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rHole, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  return shape;
}

function arcShape(rOut, rIn, from, to) {
  const s = new THREE.Shape();
  s.absarc(0, 0, rOut, from, to, false);
  s.absarc(0, 0, rIn, to, from, true);
  s.closePath();
  return s;
}

function textPlane(text, widthPx, heightPx, color) {
  const k = 4;
  const canvas = document.createElement('canvas');
  canvas.width = widthPx * k;
  canvas.height = heightPx * k;
  const ctx = canvas.getContext('2d');
  ctx.font = `800 ${heightPx * k}px "Archivo Variable", sans-serif`;
  ctx.fillStyle = color;
  const m = ctx.measureText(text);
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.scale(canvas.width / m.width, canvas.height / h);
  ctx.fillText(text, 0, m.actualBoundingBoxAscent);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(widthPx / 100, heightPx / 100),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
}

function beltTexture() {
  const c = document.createElement('canvas');
  c.width = 64; c.height = 16;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#141a3d';
  ctx.fillRect(0, 0, 64, 16);
  ctx.fillStyle = '#2a3266';
  ctx.fillRect(0, 0, 8, 16);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function createLogoScene(canvas, { reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0x000000, 0);
  renderer.localClippingEnabled = true;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.3;
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(-3, 5, 6);
  const rim = new THREE.DirectionalLight(0xffffff, 2.0);
  rim.position.set(5, 3, -2);
  const warm = new THREE.DirectionalLight(0xff8a1f, 0.5);
  warm.position.set(-5, -3, 1);
  const cursor = new THREE.PointLight(0xffffff, 0, 0, 2);
  scene.add(key, rim, warm, cursor);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 24);
  const pivot = new THREE.Group();
  const logo = new THREE.Group();
  logo.position.y = -0.2;
  pivot.add(logo);
  scene.add(pivot);

  const mat = (extra = {}) => new THREE.MeshStandardMaterial({
    color: NAVY, emissive: 0x03011c, metalness: 0.55, roughness: 0.36, ...extra,
  });
  const solid = mat();
  // Öndeki tahrik çarkları çok az daha açık ton; logo pozunda logonun rengine döner
  const FRONT_LINE = new THREE.Color(0x121a6e), FRONT_LOGO = new THREE.Color(NAVY);
  const front = mat();

  // ---------- Parça sistemi: her parçanın logo ve hat pozu ----------
  const parts = [];
  const V = (a) => (Array.isArray(a) ? new THREE.Vector3(...a) : new THREE.Vector3(a, a, a));
  function addPart(obj, { linePos, lineScale = 1, lineRot = [0, 0, 0], logoScale = 1, from = [0, 0, 3], delay = 0, kind = null }) {
    const z = Array.isArray(linePos) ? linePos[2] : linePos;
    obj.userData.p = {
      logoPos: obj.position.clone(), linePos: V(linePos),
      logoScale: V(logoScale), lineScale: V(lineScale),
      lineRot: new THREE.Vector3(...lineRot), from: V(from), delay, kind,
      // Özerk süzülme: her parça kendi hızında ve evresinde
      phase: Math.random() * Math.PI * 2, freq: 0.6 + Math.random() * 0.6, amp: 0.05 + Math.random() * 0.06,
      // İmleçle derinlik kayması: öndeki katman çok, arkadaki az kayar
      depth: 0.15 + (z + 3) * 0.14,
      prox: 0, boost: 0, lean: new THREE.Vector2(), par: new THREE.Vector2(),
    };
    logo.add(obj);
    parts.push(obj);
    return obj;
  }

  // 1) Büyük çark: üst ve alt dilim (kırpma düzlemleriyle). Hatta üst dilim arka kemer, alt dilim taban.
  const clips = [];
  const bigGears = [
    { normal: [0, 1, 0], edge: Y(266), linePos: [0, 0.05, -3.0], from: [0, 5, -3] },
    { normal: [0, -1, 0], edge: Y(478), linePos: [0, 0.3, -0.4], from: [0, -5, -3] },
  ].map(({ normal, edge, linePos, from }, i) => {
    const local = new THREE.Plane(new THREE.Vector3(...normal), -edge * normal[1]);
    const world = local.clone();
    const holder = new THREE.Group();
    const gear = extrude(gearShape(12, 2.57, 2.16, 1.84), 0.36,
      mat({ clippingPlanes: [world], side: THREE.DoubleSide }), 0.04);
    holder.add(gear);
    addPart(holder, { linePos, lineScale: 1.35, from, delay: 0, kind: { type: 'big', i } });
    clips.push({ local, world, holder });
    return gear;
  });

  // 2) İç yay: hatta fabrikaların arkasında kemer
  const arcs = new THREE.Group();
  const d = THREE.MathUtils.degToRad;
  [[13, 40], [45, 87], [93, 135], [140, 167]].forEach(([a, b]) =>
    arcs.add(extrude(arcShape(1.69, 1.45, d(a), d(b)), 0.24, solid)));
  addPart(arcs, { linePos: [0, 0.25, -1.7], lineScale: 1.5, from: [0, 0, -4], delay: 0.15, kind: { type: 'arc' } });

  // 3) Fabrika (logodaki) + hatta iki küçük kopya
  function factoryGroup() {
    const g = new THREE.Group();
    const building = polygon([
      [262, 316], [262, 262], [290, 262], [322, 238], [322, 262], [336, 262], [368, 238],
      [368, 262], [382, 262], [414, 238], [414, 316],
    ].map(([x, y]) => [X(x), Y(y)]));
    [290, 333, 376].forEach((x) => building.holes.push(rect(x, 274, x + 18, 290)));
    g.add(
      extrude(building, 0.4, solid),
      extrude(polygon([[222, 316], [229, 220], [258, 220], [265, 316]].map(([x, y]) => [X(x), Y(y)])), 0.42, solid),
      extrude(rect(215, 209, 272, 222), 0.48, solid));
    return g;
  }
  const FACTORY_LINE = { pos: [0, 0.25, -1.2], scale: 1.5 };
  addPart(factoryGroup(), { linePos: FACTORY_LINE.pos, lineScale: FACTORY_LINE.scale, from: [0, -4, 0], delay: 0.35, kind: { type: 'factory', stack: -1 } });
  const SMALL = [[-3.4, 0.25, -1.6], [3.0, 0.25, -1.6]];
  SMALL.forEach((pos, i) => {
    const g = factoryGroup();
    g.position.set(0, 0, -0.3);
    addPart(g, { linePos: pos, lineScale: 0.85, logoScale: 0, from: [i ? 4 : -4, -2, 0], delay: 0.45, kind: { type: 'factory', stack: i } });
  });

  // 4) Duman bulutu (logodaki); hatta ana bacanın üstünde
  const cloud = new THREE.Group();
  const puffs = [[262, 193, 13], [287, 184, 19], [316, 186, 21], [343, 193, 13], [301, 197, 15], [239, 197, 7]]
    .map(([x, y, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r / 100, 28, 20), solid);
      puff.position.set(X(x), Y(y), 0);
      puff.scale.z = 0.7;
      puff.userData.y = puff.position.y;
      cloud.add(puff);
      return puff;
    });
  const cloudPart = cloud;
  addPart(cloud, { linePos: FACTORY_LINE.pos, lineScale: FACTORY_LINE.scale, from: [-5, 2, 0], delay: 0.6, kind: { type: 'factory', stack: -1 } });

  // Hatta üç bacadan yükselen duman (yalnızca hat pozunda)
  const chimneyTop = (pos, s) => [pos[0] + X(243) * s, pos[1] + Y(209) * s, pos[2]];
  const stacks = [chimneyTop(SMALL[0], 0.85), chimneyTop(SMALL[1], 0.85)];
  const smoke = new THREE.Group();
  const smokePuffs = [];
  stacks.forEach((top, si) => {
    for (let i = 0; i < 3; i++) {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), solid);
      puff.userData = { base: top, offset: i / 3, stack: si };
      smoke.add(puff);
      smokePuffs.push(puff);
    }
  });
  addPart(smoke, { linePos: [0, 0, 0], logoScale: 0, from: [0, 0, 0], delay: 0.9 });

  // 5) Küçük çarklar: hatta bandın iki ucunda tahrik kümesi
  const small = [];
  [[101, 283, 19, 8, 1], [86, 308, 12, 7, -1], [114, 319, 25, 9, -1]].forEach(([x, y, r, teeth, dir]) => {
    [1, -1].forEach((side) => {
      const holder = new THREE.Group();
      const lx = X(side === 1 ? x : 640 - x), ly = Y(y);
      holder.position.set(lx, ly, 0);
      const gear = extrude(gearShape(teeth, r / 100, (r * 0.74) / 100, (r * 0.34) / 100), 0.2, front, 0.012);
      holder.add(gear);
      // Kümenin logodaki merkezi (±2.2, 0) → hatta bant ucuna, 2.2 kat büyük
      const cx = side === 1 ? X(101) : X(539);
      const end = side === 1 ? -BELT_HALF - 0.15 : BELT_HALF + 0.15;
      addPart(holder, {
        linePos: [end + (lx - cx) * 2.2, BELT_Y + (ly - Y(305)) * 2.2, BELT_Z],
        lineScale: 2.2, from: [-side * 4, 0, 3], delay: 0.55, kind: { type: 'small', i: small.length },
      });
      small.push({ gear, speed: (dir * side * 40) / r, extra: 0 });
    });
  });

  // 6) Yazı ve alt çizgiler. Çizgiler hatta konveyör banda uzar.
  await document.fonts.load('800 40px "Archivo Variable"').catch(() => {});
  const words = new THREE.Group();
  const top = textPlane('ATA-GEM', 495, 46, '#F4F5F7');
  top.position.set(0, Y(364), 0.25);
  const bottom = textPlane('PROJECT TEAM', 545, 49, '#F4F5F7');
  bottom.position.set(0, Y(430), 0.25);
  words.add(top, bottom);
  addPart(words, { linePos: [0, 0.8, 0.9], from: [0, -1.5, 5], delay: 1.1, kind: { type: 'words' } });

  const beltTex = beltTexture();
  beltTex.repeat.set(BELT_HALF / 0.3, 1);
  const beltMat = new THREE.MeshStandardMaterial({ map: beltTex, metalness: 0.3, roughness: 0.6, transparent: true });
  const barMat = new THREE.MeshBasicMaterial({ color: 0xf4f5f7, transparent: true });
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const belts = [[43, 150, -1], [470, 578, 1]].map(([x1, x2, side]) => {
    const g = new THREE.Group();
    g.position.set((X(x1) + X(x2)) / 2, Y(469), 0);
    g.add(new THREE.Mesh(unit, barMat), new THREE.Mesh(unit, beltMat));
    const w = X(x2) - X(x1);
    addPart(g, {
      linePos: [side * BELT_HALF / 2, BELT_Y, BELT_Z],
      lineScale: [BELT_HALF, 0.1, 0.9], logoScale: [w, 0.06, 0.14],
      from: [0, -1, 2], delay: 0.25, kind: { type: 'belt' },
    });
    return g;
  });

  // 7) Pres (yalnızca hat pozunda)
  const press = new THREE.Group();
  const steel = mat({ color: 0x1b2266 });
  const box = (w, h, dd, m = steel) => new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), m);
  const postL = box(0.08, 1.05, 0.08); postL.position.set(-0.45, BELT_Y + 0.5, 0);
  const postR = postL.clone(); postR.position.x = 0.45;
  const beam = box(1.06, 0.12, 0.3); beam.position.y = BELT_Y + 1.05;
  const ram = new THREE.Group();
  const rod = box(0.08, 0.5, 0.08); rod.position.y = 0.3;
  const head = box(0.52, 0.12, 0.52); head.position.y = 0;
  const edge = box(0.52, 0.02, 0.52, new THREE.MeshBasicMaterial({ color: 0xff8a1f }));
  edge.position.y = -0.07;
  ram.add(rod, head, edge);
  press.add(postL, postR, beam, ram);
  press.position.set(0, 0, BELT_Z);
  addPart(press, { linePos: [0, 0, BELT_Z], logoScale: 0, from: [0, 3, 0], delay: 0.75, kind: { type: 'press' } });
  // press'in logo pozundaki konumu (fabrikanın içine çekilir)
  press.userData.p.logoPos.set(0, 0.2, 0);

  // 8) Ürünler: turuncu etiketli kutular (yalnızca hat pozunda)
  const products = new THREE.Group();
  const crateMat = mat({ color: 0x252c6c });
  const labelMat = new THREE.MeshBasicMaterial({ color: 0xff8a1f });
  const crates = Array.from({ length: 5 }, () => {
    const c = new THREE.Group();
    c.add(box(0.42, 0.42, 0.42, crateMat));
    const label = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.09), labelMat);
    label.position.set(0, 0.02, 0.212);
    c.add(label);
    c.userData.label = label;
    products.add(c);
    return c;
  });
  addPart(products, { linePos: [0, 0, BELT_Z], logoScale: 0, from: [0, 0, 0], delay: 1.2, kind: { type: 'belt' } });
  products.userData.p.logoPos.set(0, 0.2, 0);

  // Teknik çizim kenar çizgileri: siluetler koyu zeminden ayrışsın.
  // Hat pozunda belirgin, logo pozunda çok soluk (logo aslına yakın kalır).
  const edgeMat = new THREE.LineBasicMaterial({ color: 0xf4f5f7, transparent: true, opacity: 0.28 });
  const edgeMats = [edgeMat];
  parts.forEach((part) => {
    const type = part.userData.p.kind?.type;
    if (type === 'belt' || type === 'words') return;
    part.traverse((o) => {
      if (!o.isMesh || o.geometry.type === 'SphereGeometry' || o.geometry.type === 'PlaneGeometry') return;
      let m = edgeMat;
      if (o.material.clippingPlanes) {
        m = edgeMat.clone();
        m.clippingPlanes = o.material.clippingPlanes;
        edgeMats.push(m);
      }
      o.add(new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, 28), m));
    });
  });

  // ---------- Durum ----------
  const target = { x: 0, y: 0, r: 200 };
  const tiltTo = new THREE.Vector2();
  let pointerPx = null;
  let assembleTarget = reduced ? 1 : 0, assembleNow = assembleTarget;
  let introTime = reduced ? 10 : -1;
  let spin = 0, lineClock = 0, elapsed = 0, kickNow = 0, hover = 0, rate = 1, h = 1, w = 1;
  const bigExtra = [0, 0];
  const stackT = [0, 0];
  const stackBoost = [0, 0];
  let cloudBoost = 0, extraStamp = -1; // -1: yok, 0..1: üzerine gelinince ek pres vuruşu
  let corrX = 0, corrY = 0, measureIn = 0; // hat pozunu ekranda ortalamak için düzeltme
  const ray = new THREE.Raycaster();
  ray.params.Line.threshold = 0.02; // kenar çizgileri geniş isabet alanı yaratmasın
  const ndc = new THREE.Vector2();
  const partSet = new Set(parts);
  const wp = new THREE.Vector3();
  const box3 = new THREE.Box3();
  const corner = new THREE.Vector3();
  let hovered = null;
  function partOf(o) {
    while (o && !partSet.has(o)) o = o.parent;
    return o;
  }
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const smooth = (t) => t * t * (3 - 2 * t);
  const lerp = THREE.MathUtils.lerp;

  function resize() {
    w = canvas.clientWidth || 1;
    h = canvas.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w < 768 ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  const tmp = new THREE.Vector3();
  const timer = new THREE.Timer();
  function frame(now) {
    timer.update(now);
    const raw = timer.getDelta();
    const dt = Math.min(raw, 0.05);
    elapsed += dt;
    if (introTime >= 0) introTime += raw;

    assembleNow = THREE.MathUtils.damp(assembleNow, assembleTarget, 10, dt);
    {
      const aa = THREE.MathUtils.clamp(assembleNow, 0, 1);
      edgeMats.forEach((m) => (m.opacity = THREE.MathUtils.lerp(0.28, 0.07, aa)));
      front.color.lerpColors(FRONT_LINE, FRONT_LOGO, aa);
    }
    const a = smooth(THREE.MathUtils.clamp(assembleNow, 0, 1)); // 0 hat, 1 logo
    const line = 1 - a;

    const worldPerPx = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z) / h;
    const scale = (target.r * worldPerPx) / LOGO_HALF;

    // İmleç sahnenin merkezine yaklaştıkça hat hızlanır; en ortada en hızlı
    let hoverTarget = 0;
    if (pointerPx && !reduced) {
      const halfW = target.r * lerp(LINE_HALF / LOGO_HALF, 1, a);
      const halfH = halfW * lerp(LINE_RATIO, LOGO_RATIO, a);
      const dd = Math.hypot((pointerPx[0] - target.x) / halfW, (pointerPx[1] - target.y) / halfH);
      if (dd < 1) hoverTarget = Math.pow(1 - dd, 1.4);
    }
    hover = THREE.MathUtils.damp(hover, hoverTarget, 3, dt);
    kickNow = THREE.MathUtils.damp(kickNow, 0, 1.5, dt);
    rate = THREE.MathUtils.damp(rate, reduced ? 0 : 1 + hover * 3 + kickNow, 3, dt);
    lineClock += dt * rate;

    // Üretim döngüsü: bant ilerler (%55) → durur → pres basar
    const cyc = lineClock / CYCLE;
    const n = Math.floor(cyc);
    const ph = cyc - n;
    const MOVE = 0.55;
    const u = ph < MOVE ? smooth(ph / MOVE) : 1;
    const beltVel = ph < MOVE ? Math.sin((Math.PI * ph) / MOVE) : 0;
    const pressDown = ph > 0.62 && ph < 0.86 ? Math.sin((Math.PI * (ph - 0.62)) / 0.24) : 0;

    // Çarklar: logo pozunda yavaş sürekli dönüş, hatta bantla birlikte "tık tık"
    const intro = introTime < 0 ? 1 : 1 - ease(Math.min(introTime / 1.8, 1));
    spin += dt * (0.12 * (reduced ? 0 : 1) * a + (beltVel * 1.6 + 0.05) * rate * line + intro * 3);
    bigGears.forEach((g, i) => (g.rotation.z = spin * 0.35 + bigExtra[i]));
    small.forEach((s) => (s.gear.rotation.z = spin * s.speed * 0.6 + s.extra));

    // Bant yüzeyi
    beltTex.offset.x = -((n + u) * SLOT) / 0.3;
    belts.forEach((b) => {
      b.children[0].material.opacity = a;
      b.children[1].material.opacity = line;
    });

    // Pres
    let stamp = pressDown;
    if (extraStamp >= 0) {
      extraStamp += dt / 0.35;
      stamp = Math.max(stamp, Math.sin(Math.PI * Math.min(extraStamp, 1)));
      if (extraStamp >= 1) extraStamp = -1;
    }
    ram.position.y = BELT_Y + 0.85 - stamp * 0.38;

    // Kutular: x = -4.4 + (j + u) * SLOT; pres x = 0'da, basılan kutunun etiketi belirir
    crates.forEach((c, j) => {
      const x = -BELT_HALF + 0.2 + (j + u) * SLOT;
      let s = 1;
      if (j === 0) s = u; // soldan doğar
      if (j === 4) s = 1 - u; // sağ uçtan çıkar
      c.position.set(x, BELT_Y + 0.26 - (j === 4 ? u * 0.4 : 0), 0);
      c.scale.setScalar(Math.max(s, 0.001));
      const stamped = j >= 2 || (j === 1 && ph > 0.74);
      c.userData.label.visible = stamped;
    });

    // Bacalardan yükselen duman
    stackBoost.forEach((b, i) => {
      stackT[i] += dt * rate * 0.35 * (1 + b * 3);
      stackBoost[i] = THREE.MathUtils.damp(b, 0, 1.5, dt);
    });
    cloudBoost = THREE.MathUtils.damp(cloudBoost, 0, 2, dt);
    smokePuffs.forEach((p) => {
      const t = (stackT[p.userData.stack] + p.userData.offset) % 1;
      const [bx, by, bz] = p.userData.base;
      p.position.set(bx + t * 0.3, by + 0.15 + t * 1.1, bz);
      p.scale.setScalar(Math.max(Math.sin(Math.PI * t) * 0.17, 0.001));
    });
    if (!reduced) puffs.forEach((p, i) => (p.position.y = p.userData.y + Math.sin(elapsed * 1.6 + i) * 0.022));

    // İmlece yakınlık ve üzerine gelinen parça (yalnızca hat pozunda)
    let hit = null;
    if (pointerPx && !reduced && line > 0.5) {
      ndc.set(pointerPx[0] / (w / 2), -pointerPx[1] / (h / 2));
      ray.setFromCamera(ndc, camera);
      const hits = ray.intersectObjects(parts, true);
      hit = hits.length ? partOf(hits[0].object) : null;
    }
    const reach = target.r * 0.9;
    parts.forEach((p) => {
      const u2 = p.userData.p;
      let proxT = 0;
      if (pointerPx && !reduced && line > 0.5) {
        p.getWorldPosition(wp).project(camera);
        const dx = pointerPx[0] - (wp.x * w) / 2;
        const dy = pointerPx[1] + (wp.y * h) / 2;
        const dd = Math.hypot(dx, dy) / reach;
        if (dd < 1) {
          proxT = Math.pow(1 - dd, 2) * (u2.kind?.type === 'belt' ? 0.3 : 1);
          u2.lean.set(THREE.MathUtils.clamp(dx / reach, -1, 1) * 0.35, THREE.MathUtils.clamp(dy / reach, -1, 1) * 0.25);
        }
      }
      if (p === hit) proxT = Math.max(proxT, 0.8);
      u2.prox = THREE.MathUtils.damp(u2.prox, proxT, 6, dt);
      u2.boost = THREE.MathUtils.damp(u2.boost, p === hit ? 1 : 0, p === hit ? 8 : 1.5, dt);
      // Üzerine gelinen parça kendi işini yapar
      const kd = u2.kind;
      if (!kd || u2.boost < 0.01) return;
      if (kd.type === 'small') small[kd.i].extra += u2.boost * 9 * dt * Math.sign(small[kd.i].speed);
      if (kd.type === 'big') bigExtra[kd.i] += u2.boost * 2.5 * dt * (kd.i ? -1 : 1);
      if (kd.type === 'factory') {
        if (kd.stack >= 0) stackBoost[kd.stack] = Math.max(stackBoost[kd.stack], u2.boost);
        else cloudBoost = Math.max(cloudBoost, u2.boost);
      }
      if (kd.type === 'belt') kickNow = Math.max(kickNow, u2.boost * 1.5);
    });
    if (hit !== hovered) {
      if (hit && hit.userData.p.kind && hit.userData.p.kind.type === 'press' && extraStamp < 0) extraStamp = 0;
      hovered = hit;
    }

    // Parçaların iki poz arasında yeri
    parts.forEach((p) => {
      const u2 = p.userData.p;
      const k = introTime < 0 ? 0 : ease(THREE.MathUtils.clamp((introTime - u2.delay) / 1.0, 0, 1));
      p.position.lerpVectors(u2.linePos, u2.logoPos, a).addScaledVector(u2.from, 1 - k);
      // Hat pozunda: özerk süzülme + imleçle derinlik kayması + imlece yaklaşınca öne çıkıp eğilme
      const live = reduced ? 0 : line;
      const t = elapsed * u2.freq + u2.phase;
      u2.par.x = THREE.MathUtils.damp(u2.par.x, -tiltTo.x * u2.depth, 4, dt);
      u2.par.y = THREE.MathUtils.damp(u2.par.y, tiltTo.y * u2.depth * 0.7, 4, dt);
      p.position.x += (u2.par.x + corrX) * live;
      p.position.y += (Math.sin(t) * u2.amp + u2.par.y + corrY) * live;
      p.position.z += u2.prox * 0.9 * live;
      tmp.lerpVectors(u2.lineScale, u2.logoScale, a).multiplyScalar((0.6 + 0.4 * k) * (1 + u2.prox * 0.06 * live));
      if (p === cloudPart) tmp.multiplyScalar(1 + cloudBoost * 0.18 * live);
      p.scale.set(Math.max(tmp.x, 0.0001), Math.max(tmp.y, 0.0001), Math.max(tmp.z, 0.0001));
      p.rotation.set(
        (u2.lineRot.x + Math.sin(t * 0.7) * 0.05 - u2.lean.y * u2.prox) * live,
        (u2.lineRot.y + Math.cos(t * 0.6) * 0.06 + u2.lean.x * u2.prox) * live,
        u2.lineRot.z * line);
      p.visible = introTime >= u2.delay && tmp.x > 0.002;
    });

    // Hat pozunda kamera hafif yukarıdan ve yandan; logo pozunda tam karşıdan
    logo.rotation.x = THREE.MathUtils.damp(logo.rotation.x, 0.3 * line + tiltTo.y * 0.1, 4, dt);
    logo.rotation.y = THREE.MathUtils.damp(logo.rotation.y, -0.32 * line + tiltTo.x * 0.16, 4, dt);

    pivot.position.set(target.x * worldPerPx, -target.y * worldPerPx, 0);
    pivot.scale.setScalar(scale);

    // Işık imleci takip eder
    if (pointerPx) cursor.position.set(pointerPx[0] * worldPerPx, -pointerPx[1] * worldPerPx, 3.2 * scale);
    cursor.intensity = THREE.MathUtils.damp(cursor.intensity, pointerPx && !reduced ? 40 * scale * scale : 0, 5, dt);

    logo.updateMatrixWorld(true);

    // Yandan bakış perspektifi sahneyi kaydırır: hat pozunun ekrandaki kutusunu ölçüp merkeze çek
    if (line > 0.9 && introTime > 2.4 && --measureIn <= 0) {
      measureIn = 20;
      box3.setFromObject(logo);
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (let i = 0; i < 8; i++) {
        corner.set(i & 1 ? box3.max.x : box3.min.x, i & 2 ? box3.max.y : box3.min.y, i & 4 ? box3.max.z : box3.min.z).project(camera);
        minX = Math.min(minX, corner.x); maxX = Math.max(maxX, corner.x);
        minY = Math.min(minY, corner.y); maxY = Math.max(maxY, corner.y);
      }
      const errX = ((minX + maxX) / 2) * (w / 2) - target.x; // px
      const errY = -((minY + maxY) / 2) * (h / 2) - target.y;
      const k2 = worldPerPx / scale;
      if (Math.abs(errX) > 1.5) corrX -= errX * k2 * 0.6;
      if (Math.abs(errY) > 1.5) corrY += errY * k2 * 0.6;
    }
    clips.forEach((c) => c.world.copy(c.local).applyMatrix4(c.holder.matrixWorld));
    renderer.render(scene, camera);
  }

  let visible = true;
  const loop = () => renderer.setAnimationLoop(visible && !document.hidden ? frame : null);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; loop(); }).observe(canvas);
  document.addEventListener('visibilitychange', loop);
  loop();

  return {
    set(v) { Object.assign(target, v); },
    assemble(v) { assembleTarget = v; },
    pointer(px, py) { pointerPx = px == null ? null : [px, py]; },
    kick(v) { kickNow = Math.max(kickNow, Math.min(Math.abs(v), 4)); },
    tilt(nx, ny) { tiltTo.set(nx, ny); },
    play() { if (introTime < 0) introTime = 0; },
  };
}
