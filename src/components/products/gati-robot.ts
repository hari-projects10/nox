import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * Gati's robot: a white-ceramic figure on a round pedestal, built entirely in
 * code. The page drives it with a scroll progress from 0 (intro: full figure,
 * head tilted toward the copy) to 1 (close-up on the head) and on to 2, where
 * the face screen shows a quote mark. The copy owns the left of the screen,
 * so the camera frames the robot to the right of centre on wide screens and
 * in the upper half on phones.
 *
 * It never touches the page itself: everything it needs arrives through a
 * RobotHost. That lets it run in a worker on an OffscreenCanvas (see
 * gati-robot.worker.ts), where building it and drawing it cost the page
 * nothing, and on the main thread where a browser cannot do that.
 */

export type Mood = "idle" | "typing" | "happy";

export type Robot = {
  start: () => void;
  stop: () => void;
  dispose: () => void;
  /** After the host's size changes. */
  resize: () => void;
  /** Which skill icon the face shows on the Skills screen. */
  setSkill: (k: number) => void;
  /** Reacts to the chat demo: typing dots, a happy squint. */
  setMood: (mood: Mood) => void;
  /** Settles once the shaders are compiled and the first frame is drawn. */
  ready: Promise<void>;
};

/** What the robot reads from the page, kept current by whoever hosts it. */
export type RobotHost = {
  canvas: HTMLCanvasElement | OffscreenCanvas;
  /** The canvas on screen, in CSS px, and the screen's pixel ratio. */
  size: { w: number; h: number; dpr: number };
  /** The window, in CSS px. */
  view: { w: number; h: number };
  /** Scroll progress through the section: 0 intro, 1 Skills, 2 Examples. */
  progress: number;
  /** The pointer across the window, -1..1 on each axis. */
  pointer: { x: number; y: number };
  /** Phones: where each screen's copy card starts, px from the top of the
      pinned stage (null where not measured). */
  cards: (number | null)[];
  reduce: boolean;
};

/** Page to worker (see gati-robot.worker.ts). */
export type ToRobot =
  | { type: "probe" }
  | {
      type: "init";
      canvas: OffscreenCanvas;
      host: Omit<RobotHost, "canvas">;
      skill: number;
      mood: Mood;
      run: boolean;
    }
  | { type: "layout"; size: RobotHost["size"]; view: RobotHost["view"]; cards: RobotHost["cards"]; progress: number }
  | { type: "progress"; value: number }
  | { type: "pointer"; x: number; y: number }
  | { type: "run"; on: boolean }
  | { type: "skill"; value: number }
  | { type: "mood"; value: Mood }
  | { type: "dispose" };

/** Worker to page. */
export type FromRobot = { type: "probe"; ok: boolean } | { type: "ready" } | { type: "failed" };

/** Phones: the band of screen (px from the top) the robot must fit in, between
    the top (below the product tabs on the intro) and the copy card of the
    screen in view. Wider screens frame it beside the copy instead. */
export function safeAreaFor(host: RobotHost, sp: number) {
  if (host.view.w >= 900) return null;
  const cardTop = (k: number) => host.cards[k] ?? host.view.h * 0.55;
  const a = Math.min(2, Math.max(0, Math.floor(sp)));
  const b = Math.min(2, a + 1);
  const f = Math.min(1, Math.max(0, sp - a));
  const top = (k: number) => (k === 0 ? 124 : 86);
  return {
    top: top(a) + (top(b) - top(a)) * f,
    bottom: cardTop(a) + (cardTop(b) - cardTop(a)) * f - 10,
  };
}

/** A 2D canvas for a texture, off-screen wherever the browser allows. */
function canvas2d(size: number) {
  const c: HTMLCanvasElement | OffscreenCanvas =
    typeof OffscreenCanvas === "function" ? new OffscreenCanvas(size, size) : document.createElement("canvas");
  c.width = c.height = size;
  return { c, ctx: c.getContext("2d") as Ctx };
}

/* Frames: a worker has its own animation frames in every browser that can
   run the robot there; the timer is only a guard. */
const nextFrame = (cb: (now: number) => void): number =>
  typeof requestAnimationFrame === "function"
    ? requestAnimationFrame(cb)
    : (setTimeout(() => cb(performance.now()), 16) as unknown as number);
const cancelFrame = (id: number) =>
  typeof cancelAnimationFrame === "function" ? cancelAnimationFrame(id) : clearTimeout(id);

/* ---------------- Helpers ---------------- */

const rbox = (w: number, h: number, d: number, r: number) => new RoundedBoxGeometry(w, h, d, 5, r);

function roundedRect(w: number, h: number, r: number) {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

/** UVs from the geometry's own x/y bounds, so a texture wraps the shape once. */
function remapUV(geometry: THREE.BufferGeometry) {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const pos = geometry.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  const w = box.max.x - box.min.x || 1;
  const h = box.max.y - box.min.y || 1;
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = (pos.getX(i) - box.min.x) / w;
    uv[i * 2 + 1] = (pos.getY(i) - box.min.y) / h;
  }
  geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ---------------- Face drawings ---------------- */

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

function roundRectPath(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + rr, y);
  c.arcTo(x + w, y, x + w, y + h, rr);
  c.arcTo(x + w, y + h, x, y + h, rr);
  c.arcTo(x, y + h, x, y, rr);
  c.arcTo(x, y, x + w, y, rr);
  c.closePath();
}

/** Line icons for the six skills, drawn into the 512px face. */
const ICONS: ((c: Ctx) => void)[] = [
  /* Answers instantly: a speech bubble with a bolt. */
  (c) => {
    roundRectPath(c, 120, 140, 272, 190, 46);
    c.stroke();
    c.beginPath();
    c.moveTo(190, 330);
    c.lineTo(170, 392);
    c.lineTo(240, 330);
    c.stroke();
    c.beginPath();
    c.moveTo(270, 170);
    c.lineTo(226, 248);
    c.lineTo(282, 248);
    c.lineTo(244, 312);
    c.stroke();
  },
  /* Knows your business: a shop front. */
  (c) => {
    c.beginPath();
    c.moveTo(130, 190);
    c.lineTo(160, 130);
    c.lineTo(352, 130);
    c.lineTo(382, 190);
    c.closePath();
    c.stroke();
    c.beginPath();
    for (const x of [194, 258, 322]) {
      c.moveTo(x - 32, 190);
      c.arc(x, 190, 32, Math.PI, 0, true);
    }
    c.stroke();
    roundRectPath(c, 150, 222, 212, 160, 10);
    c.stroke();
    roundRectPath(c, 226, 282, 60, 100, 8);
    c.stroke();
  },
  /* Hands over to WhatsApp: a phone in a round bubble. */
  (c) => {
    c.beginPath();
    c.arc(256, 248, 120, Math.PI * 0.62, Math.PI * 2.5);
    c.lineTo(150, 372);
    c.closePath();
    c.stroke();
    c.beginPath();
    c.moveTo(212, 196);
    c.quadraticCurveTo(196, 240, 238, 282);
    c.quadraticCurveTo(280, 320, 316, 300);
    c.stroke();
    c.beginPath();
    c.moveTo(206, 196);
    c.lineTo(226, 190);
    c.moveTo(316, 300);
    c.lineTo(322, 282);
    c.stroke();
  },
  /* Day and night: a crescent moon and stars. */
  (c) => {
    c.beginPath();
    c.arc(240, 270, 120, Math.PI * 0.32, Math.PI * 1.72);
    c.quadraticCurveTo(220, 270, 336, 330);
    c.stroke();
    for (const [x, y, r] of [
      [360, 150, 18],
      [396, 230, 12],
    ]) {
      c.beginPath();
      c.moveTo(x, y - r * 2);
      c.lineTo(x, y + r * 2);
      c.moveTo(x - r * 2, y);
      c.lineTo(x + r * 2, y);
      c.stroke();
    }
  },
  /* Your answers first: a checklist. */
  (c) => {
    for (const y of [180, 256, 332]) {
      c.beginPath();
      c.moveTo(140, y);
      c.lineTo(164, y + 22);
      c.lineTo(206, y - 22);
      c.stroke();
      c.beginPath();
      c.moveTo(248, y);
      c.lineTo(376, y);
      c.stroke();
    }
  },
  /* Private to your business: a padlock. */
  (c) => {
    roundRectPath(c, 160, 236, 192, 150, 26);
    c.stroke();
    c.beginPath();
    c.moveTo(196, 236);
    c.lineTo(196, 196);
    c.arc(256, 196, 60, Math.PI, 0);
    c.lineTo(316, 236);
    c.stroke();
    c.beginPath();
    c.moveTo(256, 296);
    c.lineTo(256, 330);
    c.stroke();
  },
];

/* ---------------- Scene ---------------- */

export function createRobot(host: RobotHost): Robot {
  const { reduce } = host;
  const renderer = new THREE.WebGLRenderer({
    canvas: host.canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  /* 1.5x is as sharp as the eye can tell at this size, and a fraction of the
     fill a 3x phone screen would cost. */
  renderer.setPixelRatio(Math.min(1.5, host.size.dpr || 1));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  /* The shadow is redrawn every other frame (see the loop): the figure only
     sways, and a frame of lag in a soft shadow cannot be seen. */
  renderer.shadowMap.autoUpdate = false;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment(renderer);
  const envMap = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envMap;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

  /* ---- Light: a soft studio key, cool rim, and the brand's violet rims ---- */
  scene.add(new THREE.HemisphereLight(0xf7f6ff, 0xd6d3e2, 0.62));
  const key = new THREE.DirectionalLight(0xfbf9ff, 1.65);
  key.position.set(-3, 5.5, 4.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.camera.left = -3.2;
  key.shadow.camera.right = 3.2;
  key.shadow.camera.top = 4.2;
  key.shadow.camera.bottom = -3.2;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 16;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xf4f2ff, 0.95);
  rim.position.set(4, 2.4, -4);
  scene.add(rim);
  const violetRim = new THREE.PointLight(0x8b5cf6, 10, 7, 2);
  violetRim.position.set(-2.6, 2.4, -1.8);
  scene.add(violetRim);
  const indigoRim = new THREE.PointLight(0x6366f1, 8, 7, 2);
  indigoRim.position.set(2.8, 0.6, -1.6);
  scene.add(indigoRim);
  const fill = new THREE.PointLight(0xb9a6ff, 2.4, 7, 2);
  fill.position.set(-3.2, 1.2, 1.4);
  scene.add(fill);

  /* ---- Materials ---- */
  const ENV = 0.95;
  const shell = new THREE.MeshPhysicalMaterial({
    color: 0xf2f1f6, roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.18, envMapIntensity: ENV,
  });
  const shellLight = new THREE.MeshPhysicalMaterial({
    color: 0xfafafc, roughness: 0.28, clearcoat: 0.6, clearcoatRoughness: 0.16, envMapIntensity: ENV,
  });
  const graphite = new THREE.MeshPhysicalMaterial({
    color: 0x1c1c21, roughness: 0.36, metalness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.3, envMapIntensity: ENV,
  });
  const deep = new THREE.MeshStandardMaterial({ color: 0x0d0d10, roughness: 0.45, metalness: 0.2, envMapIntensity: ENV });
  const stone = new THREE.MeshPhysicalMaterial({
    color: 0xe5e3ec, roughness: 0.62, clearcoat: 0.2, clearcoatRoughness: 0.5, envMapIntensity: ENV,
  });

  /* The brand gradient, for the face ring, ear rings and pedestal ring. */
  const { c: ringCanvas, ctx: rctx } = canvas2d(512);
  const conic = rctx.createConicGradient(0, 256, 256);
  [
    [0, "#c084fc"], [0.17, "#a855f7"], [0.33, "#8b5cf6"], [0.5, "#6366f1"],
    [0.67, "#8b5cf6"], [0.83, "#a855f7"], [1, "#c084fc"],
  ].forEach(([stop, color]) => conic.addColorStop(stop as number, color as string));
  rctx.fillStyle = conic;
  rctx.fillRect(0, 0, 512, 512);
  const ringTex = new THREE.CanvasTexture(ringCanvas);
  ringTex.colorSpace = THREE.SRGBColorSpace;
  const ringMat = new THREE.MeshPhysicalMaterial({
    map: ringTex, emissive: 0xffffff, emissiveMap: ringTex, emissiveIntensity: 0.28,
    roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: ENV,
  });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xa78bfa, emissive: 0x8b5cf6, emissiveIntensity: 2.6, roughness: 0.3,
  });

  /* The face screen, drawn to a canvas. */
  const { c: faceCanvas, ctx: fctx } = canvas2d(512);
  const faceTex = new THREE.CanvasTexture(faceCanvas);
  faceTex.colorSpace = THREE.SRGBColorSpace;
  const screenMat = new THREE.MeshPhysicalMaterial({
    color: 0x040405, roughness: 0.3, clearcoat: 0.55, clearcoatRoughness: 0.24,
    emissive: 0xffffff, emissiveMap: faceTex, emissiveIntensity: 1.7, envMapIntensity: 1.2,
  });

  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.11 });

  const disposables: { dispose: () => void }[] = [
    shell, shellLight, graphite, deep, stone, ringMat, glowMat, screenMat, shadowMat,
    ringTex, faceTex, envMap, pmrem,
  ];
  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) => {
    disposables.push(geometry);
    const m = new THREE.Mesh(geometry, material);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  /* ---------------- Build ---------------- */

  const robot = new THREE.Group();
  scene.add(robot);

  /* Head, pivoting at the neck. */
  const headPivot = new THREE.Group();
  headPivot.position.y = 0.82;
  robot.add(headPivot);
  const head = new THREE.Group();
  head.position.y = 0.78;
  headPivot.add(head);

  mesh(rbox(1.5, 1.42, 1.3, 0.24), shell, head);
  const backBlock = mesh(rbox(1.22, 1.06, 0.7, 0.16), shellLight, head);
  backBlock.position.z = -0.42;

  /* Face ring: an extruded rounded-rect frame in the gradient. */
  const frameShape = roundedRect(1.46, 1.38, 0.32);
  frameShape.holes.push(roundedRect(1.1, 1.02, 0.22));
  const ringGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.08, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 4, curveSegments: 24,
  });
  remapUV(ringGeo);
  const ring = mesh(ringGeo, ringMat, head);
  ring.position.z = 0.57;

  const bezel = mesh(
    new THREE.ExtrudeGeometry(roundedRect(1.12, 1.04, 0.22), { depth: 0.03, bevelEnabled: false, curveSegments: 24 }),
    graphite,
    head,
  );
  bezel.position.z = 0.62;

  const screenGeo = new THREE.ShapeGeometry(roundedRect(0.98, 0.9, 0.17), 24);
  remapUV(screenGeo);
  const screen = mesh(screenGeo, screenMat, head);
  screen.position.z = 0.656;
  screen.castShadow = false;

  /* Ears: rounded pods ringed in the gradient. */
  for (const side of [-1, 1]) {
    const pod = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 40), shellLight, head);
    pod.rotation.z = Math.PI / 2;
    pod.position.x = side * 0.8;
    const earRing = mesh(new THREE.TorusGeometry(0.25, 0.028, 16, 48), ringMat, head);
    earRing.rotation.y = Math.PI / 2;
    earRing.position.x = side * 0.89;
    const cap = mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.05, 40), graphite, head);
    cap.rotation.z = Math.PI / 2;
    cap.position.x = side * 0.9;
  }

  /* Antenna with a glowing tip. */
  const stalk = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 16), graphite, head);
  stalk.position.set(0.32, 0.86, -0.1);
  const tip = mesh(new THREE.SphereGeometry(0.075, 24, 16), glowMat, head);
  tip.position.set(0.32, 1.06, -0.1);
  tip.castShadow = false;

  /* Neck */
  const neck = mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.32, 32), graphite, robot);
  neck.position.y = 0.76;

  /* Torso */
  const torso = new THREE.Group();
  torso.position.y = 0.1;
  robot.add(torso);
  mesh(rbox(1.22, 1.12, 0.92, 0.26), shell, torso);
  const collar = mesh(rbox(1.1, 0.2, 0.84, 0.09), shellLight, torso);
  collar.position.y = 0.49;
  const panel = mesh(
    new THREE.ExtrudeGeometry(roundedRect(0.56, 0.3, 0.12), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 16 }),
    graphite,
    torso,
  );
  panel.position.set(0, 0.08, 0.455);
  ["#6366f1", "#8b5cf6", "#c084fc"].forEach((color, i) => {
    const ledMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.4 });
    disposables.push(ledMat);
    const led = mesh(new THREE.SphereGeometry(0.036, 20, 14), ledMat, torso);
    led.position.set(-0.13 + i * 0.13, 0.08, 0.5);
    led.castShadow = false;
  });
  const belt = mesh(rbox(0.96, 0.08, 0.8, 0.04), graphite, torso);
  belt.position.y = -0.47;
  const pelvis = mesh(rbox(0.86, 0.24, 0.68, 0.1), shellLight, robot);
  pelvis.position.y = -0.52;

  /* Arms */
  const arms: { shoulder: THREE.Group; forearm: THREE.Group; side: number }[] = [];
  for (const side of [-1, 1]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.74, 0.42, 0);
    shoulder.rotation.z = side * 0.16;
    robot.add(shoulder);
    mesh(new THREE.SphereGeometry(0.17, 32, 20), graphite, shoulder);
    const upper = mesh(rbox(0.3, 0.46, 0.32, 0.13), shell, shoulder);
    upper.position.y = -0.32;
    const elbow = mesh(new THREE.SphereGeometry(0.13, 32, 20), graphite, shoulder);
    elbow.position.y = -0.6;
    const forearm = new THREE.Group();
    forearm.position.y = -0.6;
    forearm.rotation.x = -0.35;
    shoulder.add(forearm);
    const hand = mesh(rbox(0.3, 0.38, 0.3, 0.13), shellLight, forearm);
    hand.position.y = -0.27;
    const thumb = mesh(rbox(0.1, 0.17, 0.1, 0.045), shellLight, forearm);
    thumb.position.set(-side * 0.17, -0.2, 0.04);
    arms.push({ shoulder, forearm, side });
  }

  /* Legs */
  for (const side of [-1, 1]) {
    const hip = mesh(new THREE.SphereGeometry(0.15, 32, 20), graphite, robot);
    hip.position.set(side * 0.3, -0.64, 0);
    const leg = mesh(rbox(0.36, 0.42, 0.4, 0.13), shell, robot);
    leg.position.set(side * 0.3, -0.9, 0);
    const ankle = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.12, 24), graphite, robot);
    ankle.position.set(side * 0.3, -1.16, 0);
    const foot = mesh(rbox(0.44, 0.18, 0.62, 0.08), shellLight, robot);
    foot.position.set(side * 0.3, -1.32, 0.06);
  }

  /* Pedestal: a round plinth with a glowing ring, on a floor that only takes shadows. */
  const plinth = mesh(new THREE.CylinderGeometry(1.0, 1.06, 0.44, 96), stone, scene);
  plinth.position.y = -1.64;
  plinth.castShadow = false;
  const plinthRing = mesh(new THREE.TorusGeometry(1.0, 0.022, 16, 160), ringMat, scene);
  plinthRing.rotation.x = Math.PI / 2;
  plinthRing.position.y = -1.42;
  plinthRing.castShadow = false;
  /* Only as wide as the shadow can fall (the head's reaches about 3.6 units
     out): every pixel of it samples the shadow map, and the 14-unit plane it
     replaces filled half the screen. */
  const floor = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), shadowMat);
  disposables.push(floor.geometry);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.86;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ---------------- Face ---------------- */

  type FaceMode = "eyes" | "typing" | "icon" | "quote";
  let mode: FaceMode = "eyes";
  let faceAlpha = 1;
  let skill = 0;
  let mood: Mood = "idle";
  let blinkAt = 2.5 + Math.random() * 3;
  let blinkK = -1;
  const look = { x: 0, y: 0 };

  const drawFace = (t: number, squash: number) => {
    fctx.globalAlpha = 1;
    fctx.shadowBlur = 0;
    fctx.fillStyle = "#000";
    fctx.fillRect(0, 0, 512, 512);
    /* A faint glass gradient behind everything. */
    const g = fctx.createRadialGradient(256, 200, 20, 256, 256, 360);
    g.addColorStop(0, "rgba(150,120,255,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = g;
    fctx.fillRect(0, 0, 512, 512);

    fctx.globalAlpha = faceAlpha;
    fctx.fillStyle = "#fff";
    fctx.strokeStyle = "#fff";
    fctx.shadowColor = "rgba(255,255,255,0.9)";
    fctx.shadowBlur = 22;
    fctx.lineWidth = 24;
    fctx.lineCap = "round";
    fctx.lineJoin = "round";

    if (mode === "eyes") {
      const ox = look.x * 26;
      const oy = look.y * 16;
      if (mood === "happy") {
        /* A content squint: two arcs. */
        for (const cx of [190, 322]) {
          fctx.beginPath();
          fctx.arc(cx + ox, 268 + oy, 40, Math.PI * 1.12, Math.PI * 1.88);
          fctx.stroke();
        }
      } else {
        for (const [cx, cy] of [
          [190, 262],
          [322, 256],
        ]) {
          const h = 92 * squash;
          roundRectPath(fctx, cx - 26 + ox, cy - h / 2 + oy, 52, Math.max(8, h), 26);
          fctx.fill();
        }
      }
    } else if (mode === "typing") {
      for (let i = 0; i < 3; i++) {
        const bounce = Math.max(0, Math.sin(t * 7 - i * 0.7)) * 26;
        fctx.beginPath();
        fctx.arc(176 + i * 80, 268 - bounce, 24, 0, Math.PI * 2);
        fctx.fill();
      }
    } else if (mode === "icon") {
      ICONS[skill % ICONS.length](fctx);
    } else {
      fctx.font = '560px "Arial Black", Arial, sans-serif';
      fctx.textAlign = "center";
      fctx.fillText("“", 256, 410);
    }
    fctx.shadowBlur = 0;
    faceTex.needsUpdate = true;
  };
  drawFace(0, 1);

  /* ---------------- Framing ---------------- */

  /* Where the robot sits on screen: right of centre beside the copy, or high
     on a phone with the copy beneath. */
  const frameFor = (w: number) =>
    w < 900 ? { x: 0.5, y: 0.31, zoom: 1.25 } : w < 1200 ? { x: 0.72, y: 0.5, zoom: 1.4 } : { x: 0.7, y: 0.5, zoom: 1 };

  /* Only on a real change: resizing a canvas clears it and reallocates it,
     and the page reports every small reflow of the copy beside it. */
  let sized = "";
  const resize = () => {
    const { w, h, dpr } = host.size;
    if (!w || !h) return;
    const key = `${w}x${h}@${dpr}`;
    if (key === sized) return;
    sized = key;
    renderer.setPixelRatio(Math.min(1.5, dpr || 1));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const f = frameFor(w);
    camera.setViewOffset(w, h, w * (0.5 - f.x), h * (0.5 - f.y), w, h);
    camera.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  };
  resize();

  /* ---------------- Motion ---------------- */

  const pointer = host.pointer;
  const smooth = { x: 0, y: 0 };

  /* Camera and pose for each screen. */
  const INTRO = { cz: 10.8, cy: 1.05, ly: 0.42, by: -0.38, hy: -0.42, hp: 0.1, hr: 0.16 };
  const CLOSE = { cz: 6.3, cy: 1.85, ly: 1.66, by: -0.24, hy: -0.32, hp: 0.04, hr: 0.03 };
  const QUOTE = { cz: 6.3, cy: 1.85, ly: 1.66, by: -0.3, hy: -0.4, hp: 0.06, hr: 0.09 };
  type Pose = typeof INTRO;
  const mix = (a: Pose, b: Pose, t: number): Pose => ({
    cz: lerp(a.cz, b.cz, t), cy: lerp(a.cy, b.cy, t), ly: lerp(a.ly, b.ly, t),
    by: lerp(a.by, b.by, t), hy: lerp(a.hy, b.hy, t), hp: lerp(a.hp, b.hp, t), hr: lerp(a.hr, b.hr, t),
  });

  let sp = clamp(host.progress, 0, 2);
  let t = 0;
  let last = performance.now();
  let raf = 0;
  let running = false;
  let waveAt = 2.2;
  let lastFace = -1;
  let frames = 0;

  const frame = (now: number) => {
    raf = nextFrame(frame);
    /* At most 60 a second: a 120Hz screen would otherwise get twice the
       frames, each a full lit, shadowed, antialiased render, and the page
       shares that graphics card. */
    if (now - last < 15) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    t += dt;

    sp += (clamp(host.progress, 0, 2) - sp) * 0.08;
    smooth.x += (pointer.x - smooth.x) * 0.06;
    smooth.y += (pointer.y - smooth.y) * 0.06;
    look.x += (smooth.x - look.x) * 0.2;
    look.y += (smooth.y - look.y) * 0.2;

    const pose = sp <= 1 ? mix(INTRO, CLOSE, ease(clamp(sp, 0, 1))) : mix(CLOSE, QUOTE, ease(clamp(sp - 1, 0, 1)));
    const area = safeAreaFor(host, sp);

    if (area) {
      /* Phones: fit the robot (or, closer in, its head) into the space above
         the copy card, whatever the screen's height. */
      const { w, h } = host.size;
      const extent = lerp(4.9, 2.4, ease(clamp(sp, 0, 1)));
      const span = Math.max(120, area.bottom - area.top);
      const dist = (extent * h) / (span * 0.94) / (2 * Math.tan((15 * Math.PI) / 180));
      const centre = (area.top + area.bottom) / 2 / h;
      camera.setViewOffset(w, h, 0, h * (0.5 - centre), w, h);
      camera.updateProjectionMatrix();
      const rise = ((pose.cy - pose.ly) * dist) / pose.cz;
      camera.position.set(smooth.x * 0.12, pose.ly + rise, dist);
    } else {
      const zoom = frameFor(host.size.w).zoom;
      camera.position.set(smooth.x * 0.25, pose.cy - smooth.y * 0.1, pose.cz * zoom);
    }
    camera.lookAt(0, pose.ly, 0);

    const idle = reduce ? 0 : 1;
    robot.rotation.y = pose.by + smooth.x * 0.12;
    robot.position.y = Math.sin(t * 1.4) * 0.02 * idle;
    headPivot.rotation.set(
      pose.hp + smooth.y * 0.18 + Math.sin(t * 0.9) * 0.02 * idle,
      pose.hy + smooth.x * 0.45,
      pose.hr + Math.sin(t * 0.7) * 0.02 * idle,
      "YXZ",
    );
    tip.scale.setScalar(1 + Math.sin(t * 3) * 0.08 * idle);

    /* A friendly wave now and then, while the whole figure is in view. */
    let wave = 0;
    if (idle && sp < 0.35) {
      const w = t - waveAt;
      if (w > 0 && w < 2.4) wave = Math.sin((w / 2.4) * Math.PI);
      if (w >= 2.4) waveAt = t + 6 + Math.random() * 3;
    }
    for (const arm of arms) {
      const swing = Math.sin(t * 1.4 + arm.side) * idle;
      const waving = arm.side < 0 ? wave : 0;
      arm.shoulder.rotation.z = arm.side * 0.16 - waving * 2.5;
      arm.shoulder.rotation.x = swing * 0.05;
      arm.forearm.rotation.x = -0.35 * (1 - waving) + swing * 0.06;
      arm.forearm.rotation.z = waving * Math.sin(t * 9) * 0.45;
    }

    /* Face: eyes (or typing dots) on the intro, skill icons on Skills, the
       quote mark on Examples. */
    const next: FaceMode =
      sp > 1.55 ? "quote" : sp > 0.55 ? "icon" : mood === "typing" ? "typing" : "eyes";
    if (next !== mode) {
      mode = next;
      faceAlpha = 0;
    }
    if (faceAlpha < 1) faceAlpha = Math.min(1, faceAlpha + 0.06);

    let squash = 1;
    if (!reduce && mode === "eyes" && mood !== "happy") {
      if (blinkK < 0 && t > blinkAt) blinkK = 0;
      if (blinkK >= 0) {
        blinkK += dt / 0.18;
        squash = 1 - 0.9 * Math.sin(Math.min(1, blinkK) * Math.PI);
        if (blinkK >= 1) {
          blinkK = -1;
          blinkAt = t + 2.5 + Math.random() * 3;
        }
      }
    }
    /* Redraw only when something on the face moved. */
    const signature =
      mode === "eyes"
        ? Math.round(look.x * 60) * 1000 + Math.round(look.y * 60) + squash * 7 + (mood === "happy" ? 0.5 : 0)
        : mode === "typing"
          ? t
          : mode === "icon"
            ? skill
            : -2;
    if (faceAlpha < 1 || signature !== lastFace) {
      drawFace(t, squash);
      lastFace = signature;
    }

    if (frames++ % 2 === 0) renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  };

  /* Shaders compile in the background (KHR_parallel_shader_compile) instead
     of stalling the first frame, then one frame is drawn. The loop waits for
     this, so it never starts on a half-built scene. */
  let built = false;
  let disposed = false;
  const ready = (async () => {
    try {
      await renderer.compileAsync(scene, camera);
    } catch {
      /* Older three or driver: the first render compiles them instead. */
    }
    if (disposed) return;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    built = true;
    if (running) {
      last = performance.now();
      raf = nextFrame(frame);
    }
  })();

  return {
    ready,
    start() {
      if (running) return;
      running = true;
      if (!built) return;
      last = performance.now();
      raf = nextFrame(frame);
    },
    stop() {
      running = false;
      cancelFrame(raf);
    },
    resize,
    dispose() {
      disposed = true;
      cancelFrame(raf);
      running = false;
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
    },
    setSkill(k: number) {
      if (k === skill) return;
      skill = k;
      if (mode === "icon") faceAlpha = 0.2;
    },
    setMood(m: Mood) {
      mood = m;
    },
  };
}
