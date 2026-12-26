"use client";

import {
  type CSSProperties,
  type Dispatch,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  type SetStateAction,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Info, MousePointer2 } from "lucide-react";

import { SPARKLE, SPARKLE_VIEWBOX } from "@/components/layout/logo";
import { pill, PillChip } from "@/components/ui/pill";
import type { Shelf, Volume } from "@/lib/products";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

import { ProductTabs } from "./product-tabs";
import s from "./product-orbit.module.css";

/* ------------------------------------------------------------------ */
/*  Physics                                                           */
/* ------------------------------------------------------------------ */

const KEYS = ["x", "y", "z", "rx", "ry", "rz", "s", "o"] as const;
type Key = (typeof KEYS)[number];
type Vec = Record<Key, number>;

const STIFF: Vec = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90 };
const DAMP: Vec = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19 };

const BASE_TILTS = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7];
const THROWN = ["Nice throw.", "It always comes back.", "Gravity: optional."];

/** The stage's CSS perspective, in px. Positions are planned on screen and
    converted back through it, so near books never drift into the copy. */
const PERSPECTIVE = 1900;

const vec = (init: Partial<Vec> = {}): Vec => ({
  x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 1, o: 1, ...init,
});

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/* ------------------------------------------------------------------ */
/*  Light                                                             */
/* ------------------------------------------------------------------ */

/* From the upper left and a little in front (CSS axes: y points down). */
const LIGHT = (() => {
  const v = [-0.42, -0.58, 0.7];
  const l = Math.hypot(v[0], v[1], v[2]);
  return v.map((c) => c / l) as [number, number, number];
})();
/** What the cover receives facing the viewer: its true colour. */
const REST = LIGHT[2];

/** How directly the light meets each face of a book turned by rz, rx, ry (degrees). */
function faceLight(rz: number, rx: number, ry: number) {
  const r = Math.PI / 180;
  const cz = Math.cos(rz * r);
  const sz = Math.sin(rz * r);
  const cx = Math.cos(rx * r);
  const sx = Math.sin(rx * r);
  const cy = Math.cos(ry * r);
  const sy = Math.sin(ry * r);
  /* Columns of rotateX · rotateY, then turned by rotateZ. */
  const turn = (x: number, y: number, z: number) => [cz * x - sz * y, sz * x + cz * y, z] as const;
  const right = turn(cy, sx * sy, -cx * sy);
  const down = turn(0, cx, sx);
  const out = turn(sy, -sx * cy, cx * cy);
  const dot = (v: readonly number[], k = 1) => k * (v[0] * LIGHT[0] + v[1] * LIGHT[1] + v[2] * LIGHT[2]);
  return {
    front: dot(out),
    back: dot(out, -1),
    spine: dot(right, -1),
    fore: dot(right),
    top: dot(down, -1),
    bottom: dot(down),
    nx: out[0],
  };
}
const shadeOf = (d: number) => clamp((REST - d) * 0.8, 0, 0.62);
const liftOf = (d: number) => clamp((d - REST) * 1.2, 0, 0.18);

/* ------------------------------------------------------------------ */
/*  The orbit                                                         */
/* ------------------------------------------------------------------ */

type Ring = { pts: Float32Array; cum: Float32Array; total: number };

/** A rounded-rectangle ring (a superellipse, exponent .5 per axis),
    sampled at 720 points and parameterised by arc length so the books space
    evenly along it. */
function buildRing(a: number, bTop: number, bBot: number, cx: number, cy: number): Ring {
  const N = 720;
  const pts = new Float32Array((N + 1) * 2);
  const cum = new Float32Array(N + 1);
  let total = 0;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * Math.PI * 2;
    const c = Math.cos(th);
    const sn = Math.sin(th);
    const x = cx + a * Math.sign(c) * Math.pow(Math.abs(c), 0.5);
    const y = cy + (sn < 0 ? bTop : bBot) * Math.sign(sn) * Math.pow(Math.abs(sn), 0.5);
    pts[i * 2] = x;
    pts[i * 2 + 1] = y;
    if (i > 0) total += Math.hypot(x - pts[i * 2 - 2], y - pts[i * 2 - 1]);
    cum[i] = total;
  }
  return { pts, cum, total };
}

function ringAt(ring: Ring, u: number): [number, number] {
  const target = (((u % 1) + 1) % 1) * ring.total;
  let lo = 0;
  let hi = ring.cum.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (ring.cum[mid] < target) lo = mid;
    else hi = mid;
  }
  const span = ring.cum[hi] - ring.cum[lo] || 1;
  const f = (target - ring.cum[lo]) / span;
  return [
    ring.pts[lo * 2] + (ring.pts[hi * 2] - ring.pts[lo * 2]) * f,
    ring.pts[lo * 2 + 1] + (ring.pts[hi * 2 + 1] - ring.pts[lo * 2 + 1]) * f,
  ];
}

/** Book width on a stage this wide: smaller books on phones. */
const bookWidth = (W: number, mobile: boolean) =>
  mobile ? Math.min(W * 0.3, 140) : clamp(W * 0.128, 130, 230);

/** The orbit: radii .42W × .43H around (W/2, .53H); .5W × .42H on phones. */
const ringFor = (W: number, H: number, mobile: boolean) =>
  mobile
    ? buildRing(0.5 * W, 0.42 * H, 0.42 * H, W / 2, 0.53 * H)
    : buildRing(0.42 * W, 0.43 * H, 0.43 * H, W / 2, 0.53 * H);

/** A place on the ring, with the top clearance: books crossing the top
    centre rise and shrink 25%, so they never sit on the headline. */
function ringPose(ring: Ring, u: number, W: number, H: number, BH: number) {
  const [x, y0] = ringAt(ring, u);
  let y = y0;
  let s = 1;
  const dx = Math.abs(x - W / 2);
  if (y < 0.53 * H && dx < 0.2 * W) {
    const f = 1 - dx / (0.2 * W);
    const e = f * f * (3 - 2 * f);
    y -= e * (0.17 * H + 0.35 * BH);
    s = 1 - 0.25 * e;
  }
  return { x, y, s };
}

/** Each book's slow bob (px) and sway (deg) at time t (s). */
const bob = (t: number, i: number) => Math.sin(t * 0.7 + i * 1.7) * 5;
const sway = (t: number, i: number) => Math.sin(t * 0.5 + i * 1.3) * 2.5;
const tiltOf = (i: number) => BASE_TILTS[i % BASE_TILTS.length];

/** Where each book stands in the loop's first frame, worked out ahead for a
    typical screen of each kind (a 16:10 desktop, a portrait tablet, a tall
    phone) as fractions of the stage. The server renders the books there, so
    they are on screen before any script has run, and the loop takes them
    over from the same spot, gliding at most a few px on to the exact ring. */
function restPoses(n: number, W: number, H: number, mobile: boolean) {
  const ring = ringFor(W, H, mobile);
  const BH = bookWidth(W, mobile) * 1.42;
  return Array.from({ length: n }, (_, i) => {
    const { x, y, s } = ringPose(ring, i / n, W, H, BH);
    return { fx: x / W, fy: (y + bob(0, i)) / H, s };
  });
}

function isDark(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
}

/* ------------------------------------------------------------------ */
/*  Simulation state                                                  */
/* ------------------------------------------------------------------ */

type Drag = {
  i: number;
  sx: number;
  sy: number;
  lx: number;
  ly: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  moved: boolean;
};

type Sim = {
  W: number;
  H: number;
  BW: number;
  BH: number;
  /** Under 760px: smaller books and a wider ring. */
  mobile: boolean;
  ring: Ring;
  p: Vec[];
  v: Vec[];
  tilts: number[];
  seeds: number[];
  active: boolean[];
  hover: number;
  drag: Drag | null;
  spin: { x: number; y: number } | null;
  mx: number;
  my: number;
  px: number;
  py: number;
  inside: boolean;
  phase: number;
  phaseV: number;
  t: number;
};

/* ------------------------------------------------------------------ */
/*  Covers                                                            */
/* ------------------------------------------------------------------ */

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox={SPARKLE_VIEWBOX} className={className} aria-hidden="true">
      <path d={SPARKLE} fill="currentColor" />
    </svg>
  );
}

/** Four printed designs, so the shelf reads as a real series. */
function Cover({ v, i, name }: { v: Volume; i: number; name: string }) {
  const num = String(i + 1).padStart(2, "0");
  const imprint = (
    <span className={s.cImprint}>
      <Sparkle />
      {site.name}
    </span>
  );

  switch (i % 4) {
    case 1:
      return (
        <div className={cn(s.cover, s.framed)}>
          <span className={s.frame} />
          <Sparkle className={s.ornament} />
          <span className={s.cTitle}>{v.title}</span>
          {imprint}
        </div>
      );
    case 2:
      return (
        <div className={cn(s.cover, s.band)}>
          <div className={s.cTop}>
            <span>{name}</span>
            <span>{num}</span>
          </div>
          <span className={s.bandStrip} />
          <span className={s.bandTitle}>
            <span className={s.cTitle}>{v.title}</span>
          </span>
          {imprint}
        </div>
      );
    case 3:
      return (
        <div className={cn(s.cover, s.numeral)}>
          <span className={s.bigNum}>{num}</span>
          <div>
            <span className={s.cRule} />
            <span className={s.cTitle}>{v.title}</span>
            {imprint}
          </div>
        </div>
      );
    default:
      return (
        <div className={s.cover}>
          <div className={s.cTop}>
            <span>{name}</span>
            <span>{num}</span>
          </div>
          <div>
            <span className={s.cRule} />
            <span className={s.cTitle}>{v.title}</span>
            {imprint}
          </div>
        </div>
      );
  }
}

/** The tooltip, holding its own state: a book drifting under the pointer
    re-renders this alone, where it used to re-render the whole shelf. */
function BookTip({
  volumes,
  bind,
  place,
  elRef,
}: {
  volumes: Volume[];
  bind: (set: Dispatch<SetStateAction<number>>) => void;
  place: () => void;
  elRef: RefObject<HTMLDivElement | null>;
}) {
  const [tip, setTip] = useState(-1);
  useLayoutEffect(() => bind(setTip), [bind]);

  /* New text changes its size, so place it again once it has rendered. */
  useLayoutEffect(() => {
    if (tip >= 0) place();
  }, [tip, place]);

  return (
    <div ref={elRef} className={s.tip} data-on={tip >= 0 ? "true" : "false"} aria-hidden="true">
      {tip >= 0 && (
        <>
          <strong>{volumes[tip].title}</strong> <span>· {volumes[tip].category}</span>
          <em>{volumes[tip].note}</em>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Shelf                                                             */
/* ------------------------------------------------------------------ */

export function ProductOrbit({ shelf }: { shelf: Shelf }) {
  const { volumes } = shelf;
  const n = volumes.length;

  const rootRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bookRefs = useRef<(HTMLDivElement | null)[]>([]);
  const b3dRefs = useRef<(HTMLDivElement | null)[]>([]);
  const shadowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement>(null);
  const simRef = useRef<Sim | null>(null);
  const toastId = useRef(0);

  const [category, setCategory] = useState<string | null>(null);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);
  /* The tooltip's state lives in BookTip; this reaches it. */
  const tipSet = useRef<Dispatch<SetStateAction<number>> | null>(null);
  const setTip = useCallback((value: SetStateAction<number>) => tipSet.current?.(value), []);
  const bindTip = useCallback((set: Dispatch<SetStateAction<number>>) => {
    tipSet.current = set;
  }, []);
  /* The "i" button under the chips: how to play with the books. */
  const [infoOpen, setInfoOpen] = useState(false);

  const active = useMemo(
    () => volumes.map((v) => !category || v.category === category),
    [volumes, category],
  );

  /* The books' resting places, written into their styles (see restPoses).
     Fractions of the stage, so the CSS places them on any screen size. */
  const rest = useMemo(
    () => ({
      d: restPoses(n, 1440, 900, false),
      t: restPoses(n, 800, 1100, false),
      m: restPoses(n, 390, 844, true),
    }),
    [n],
  );
  const restStyle = (i: number) => {
    const rz = tiltOf(i) + sway(0, i);
    const r = (rz * Math.PI) / 180;
    const c = Math.cos(r);
    const sn = Math.sin(r);
    const vars: Record<string, string | number> = { "--i": i, "--rz": `${rz.toFixed(2)}deg` };
    for (const k of ["d", "t", "m"] as const) {
      const p = rest[k][i];
      /* The entrance starts behind the headline: the way back to the
         centre, turned into the book's own tilted, scaled frame. */
      const ax = (0.5 - p.fx) / p.s;
      const ay = (0.5 - p.fy) / p.s;
      vars[`--fx-${k}`] = p.fx.toFixed(4);
      vars[`--fy-${k}`] = p.fy.toFixed(4);
      vars[`--fs-${k}`] = p.s.toFixed(3);
      vars[`--ex-${k}`] = `calc(var(--W) * ${(c * ax).toFixed(4)} + var(--H) * ${(sn * ay).toFixed(4)})`;
      vars[`--ey-${k}`] = `calc(var(--W) * ${(-sn * ax).toFixed(4)} + var(--H) * ${(c * ay).toFixed(4)})`;
    }
    return vars as CSSProperties;
  };

  const say = useCallback((text: string) => {
    toastId.current += 1;
    setToast({ text, id: toastId.current });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  /* ---------------- Shuffle (the click key in the headline) ---------------- */

  const shuffle = () => {
    const S = simRef.current;
    if (!S) return;
    S.tilts = S.tilts.map(() => Math.random() * 36 - 18);
    S.v.forEach((v) => {
      v.rz += (Math.random() - 0.5) * 700;
      v.ry += (Math.random() - 0.5) * 500;
      v.y += (Math.random() - 0.5) * 500;
      v.z += 200;
    });
    S.phaseV += 0.05;
    say("Shelf shuffled");
  };

  /* ---------------- Sync React state into the simulation ---------------- */

  useEffect(() => {
    const S = simRef.current;
    if (S) S.active = active;
  }, [active]);

  /* Latest callback, for the loop's own listeners. */
  const sayRef = useRef(say);
  useEffect(() => {
    sayRef.current = say;
  }, [say]);

  /* ---------------- Tooltip ---------------- */

  /* Follows the cursor, but flips above it near the bottom of the section
     and to its left near the right edge, so it is never cut off. */
  const lastPointer = useRef({ x: 0, y: 0, w: 0, h: 0 });
  const placeTip = useCallback(() => {
    const el = tipRef.current;
    if (!el) return;
    const { x, y, w, h } = lastPointer.current;
    const tw = el.offsetWidth;
    const th = el.offsetHeight;
    let tx = x + 18;
    let ty = y + 18;
    if (tx + tw > w - 12) tx = x - tw - 14;
    if (ty + th > h - 12) ty = y - th - 14;
    el.style.transform = `translate(${Math.max(12, tx)}px, ${Math.max(12, ty)}px)`;
  }, []);

  /* ---------------- The loop ---------------- */

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const S: Sim = {
      W: 0, H: 0, BW: 0, BH: 0, mobile: false,
      ring: buildRing(1, 1, 1, 0, 0),
      p: [], v: [],
      tilts: volumes.map((_, i) => tiltOf(i)),
      seeds: volumes.map((_, i) => Math.sin(i * 91.7) * 0.5 + 0.5),
      active: volumes.map(() => true),
      hover: -1,
      drag: null,
      spin: null,
      mx: 0.5, my: 0.5, px: -9999, py: -9999, inside: false,
      phase: 0, phaseV: 0, t: 0,
    };
    simRef.current = S;

    const measure = () => {
      const r = stage.getBoundingClientRect();
      S.W = r.width;
      S.H = r.height;
      S.mobile = S.W < 760;
      S.BW = bookWidth(S.W, S.mobile);
      S.BH = S.BW * 1.42;
      root.style.setProperty("--w", `${S.BW}px`);
      root.style.setProperty("--h", `${S.BH}px`);
      root.style.setProperty("--d", `${S.BW * 0.16}px`);

      S.ring = ringFor(S.W, S.H, S.mobile);
    };
    measure();

    /* The books start where the server put them (see restPoses), out
       already or on their CSS way out from behind the headline; the springs
       carry them on to this screen's exact ring. */
    const from =
      rest[S.mobile ? "m" : window.matchMedia("(orientation: portrait)").matches ? "t" : "d"];
    S.p = volumes.map((_, i) =>
      vec({ x: from[i].fx * S.W, y: from[i].fy * S.H, rz: S.tilts[i] + sway(0, i), s: from[i].s }),
    );
    S.v = volumes.map(() => vec({ s: 0, o: 0 }));

    const target = vec();
    let last = performance.now();
    let lastScroll = window.scrollY;
    let raf = 0;
    let running = false;
    const order: number[] = volumes.map((_, i) => i);
    /* The light values last written to each book (see the loop). */
    const lit: number[][] = volumes.map(() => new Array<number>(8).fill(NaN));
    /* What was last written to each book's opacity, paint order and shadow:
       a frame only touches what changed, as any write restyles the book. */
    const shown = volumes.map(() => ({
      o: -1,
      z: -1,
      so: -1,
      /* The pose last written, so a step too small to see is not written:
         drifting, a book moves a fraction of a pixel a frame. */
      at: { x: NaN, y: NaN, z: 0, rz: 0, rx: 0, ry: 0, s: 0 },
    }));
    /* Each book's CSS entrance, while it runs: its shadow waits for it. */
    const entrance = volumes.map((_, i) => b3dRefs.current[i]?.getAnimations?.()[0] ?? null);

    /** Screen position at depth z, back to the pre-perspective position CSS needs. */
    const unproject = (x: number, y: number, z: number) => {
      const k = (PERSPECTIVE - z) / PERSPECTIVE;
      return [S.W / 2 + (x - S.W / 2) * k, S.H / 2 + (y - S.H / 2) * k] as const;
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      /* Drifting on its own, 60 steps a second is plenty, even on a 120Hz
         screen; a hand on a book (drag, throw, spin) gets every frame. */
      if (!S.drag && !S.spin && now - last < 15) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      S.t += dt;
      const { W, H, BW, BH } = S;

      /* Scrolling the page turns the shelf a little, as a wheel would. */
      const scrolled = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      S.phaseV += scrolled * 0.00009;
      S.phase += (reduce ? 0 : 0.035 * dt) + S.phaseV;
      S.phaseV *= 0.93;

      const ranks: number[] = [];
      let count = 0;
      for (let i = 0; i < n; i++) ranks[i] = S.active[i] ? count++ : -1;

      for (let i = 0; i < n; i++) {
        const P = S.p[i];
        const V = S.v[i];
        const seed = S.seeds[i];
        const tilt = S.tilts[i];
        const depth = 0.6 + seed * 0.8;

        Object.assign(target, { z: 0, rx: 0, ry: 0, rz: tilt, s: 1, o: 1 });

        if (!S.active[i]) {
          target.x = P.x;
          target.y = H + 1.4 * BH;
          target.rz = tilt + (seed - 0.5) * 120;
          target.o = 0;
        } else {
          /* The orbit: evenly spaced on the rounded ring. */
          const pose = ringPose(S.ring, S.phase / (Math.PI * 2) + ranks[i] / Math.max(1, count), W, H, BH);
          let { x, y } = pose;
          target.s = pose.s;

          x += (S.mx - 0.5) * -38 * depth;
          y += (S.my - 0.5) * -26 * depth + bob(S.t, i);
          target.rz = tilt + sway(S.t, i);
          target.rx = (S.my - 0.5) * -16;
          target.ry = (S.mx - 0.5) * 22;

          /* Cursor repel: inside 1.25 × BW, pushed away by up to .35 × BW. */
          if (S.inside && S.hover !== i) {
            const ddx = x - S.px;
            const ddy = y - S.py;
            const d = Math.hypot(ddx, ddy);
            const reach = 1.25 * BW;
            if (d < reach && d > 0.001) {
              const push = (1 - d / reach) * 0.35 * BW;
              x += (ddx / d) * push;
              y += (ddy / d) * push;
            }
          }
          target.x = x;
          target.y = y;

          if (S.hover === i) {
            target.z = 70;
            target.s *= 1.07;
            target.rz *= 0.45;
          }
        }

        const dragging = S.drag && S.drag.i === i;
        if (dragging && S.drag) {
          const { vx, vy } = S.drag;
          target.z = 110;
          target.s = 1.1;
          target.o = 1;
          target.rz = tilt + vx * 2.2;
          target.ry = vx * 3;
          target.rx = -vy * 3;
        }

        /* Four substeps of a damped spring per channel. */
        const h = dt / 4;
        for (let sub = 0; sub < 4; sub++) {
          for (const key of KEYS) {
            const a = STIFF[key] * (target[key] - P[key]) - DAMP[key] * V[key];
            V[key] += a * h;
            P[key] += V[key] * h;
          }
        }
        if (dragging && S.drag) {
          [P.x, P.y] = unproject(S.drag.x, S.drag.y, P.z);
          V.x = 0;
          V.y = 0;
        }

        const el = bookRefs.current[i];
        const b3d = b3dRefs.current[i];
        const sh = shadowRefs.current[i];
        if (!el || !b3d || !sh) continue;
        const o = clamp(P.o, 0, 1);
        const sc = Math.max(0.01, P.s);
        const was = shown[i];
        const at = was.at;
        const moved =
          Math.abs(P.x - at.x) > 0.3 ||
          Math.abs(P.y - at.y) > 0.3 ||
          Math.abs(P.z - at.z) > 0.5 ||
          Math.abs(P.rz - at.rz) > 0.1 ||
          Math.abs(P.rx - at.rx) > 0.1 ||
          Math.abs(P.ry - at.ry) > 0.1 ||
          Math.abs(sc - at.s) > 0.002 ||
          !(at.x === at.x);
        if (moved) {
          at.x = P.x;
          at.y = P.y;
          at.z = P.z;
          at.rz = P.rz;
          at.rx = P.rx;
          at.ry = P.ry;
          at.s = sc;
          el.style.transform = `translate3d(${P.x - BW / 2}px, ${P.y - BH / 2}px, ${P.z}px) rotateZ(${P.rz}deg) rotateX(${P.rx}deg) rotateY(${P.ry}deg) scale(${sc})`;
        }
        const oq = Math.round(o * 100) / 100;
        if (oq !== was.o) {
          if ((oq < 0.01) !== (was.o < 0.01) || was.o < 0) el.style.visibility = oq < 0.01 ? "hidden" : "visible";
          was.o = oq;
          el.style.opacity = String(oq);
        }

        /* Light on every face, from the book's own angle. Written only when
           a value moves by a visible step: each write restyles the whole
           book, and twelve books doing that every frame was most of the
           page's main-thread time on a phone. */
        if (moved) {
          const L = faceLight(P.rz, P.rx, P.ry);
          const st = b3d.style;
          const seen = lit[i];
          const put = (k: number, name: string, value: number, step = 0.02) => {
            const q = Math.round(value / step) * step;
            if (q === seen[k]) return;
            seen[k] = q;
            st.setProperty(name, q.toFixed(3));
          };
          put(0, "--sf", shadeOf(L.front));
          put(1, "--hf", liftOf(L.front));
          put(2, "--sb", shadeOf(L.back));
          put(3, "--ss", shadeOf(L.spine));
          put(4, "--se", shadeOf(L.fore));
          put(5, "--st", shadeOf(L.top));
          put(6, "--sbt", shadeOf(L.bottom));
          const gx = Math.round(L.nx * 35) * 2;
          if (gx !== seen[7]) {
            seen[7] = gx;
            st.setProperty("--gx", `${gx}%`);
          }
        }

        /* Shadow on the paper: further and softer the nearer the book. */
        const r = Math.PI / 180;
        const near = PERSPECTIVE / (PERSPECTIVE - P.z);
        const qx = W / 2 + (P.x - W / 2) * near;
        const qy = H / 2 + (P.y - H / 2) * near;
        const wide = Math.abs(Math.cos(P.ry * r)) + Math.abs(Math.sin(P.ry * r)) * 0.16;
        const tall = Math.abs(Math.cos(P.rx * r));
        const lift = clamp((P.z + 300) / 600, 0, 1.4);
        if (moved) {
          sh.style.transform = `translate3d(${qx - BW / 2 + 10 + lift * 26}px, ${qy - BH / 2 + 16 + lift * 34}px, 0) rotate(${P.rz}deg) scale(${Math.max(0.05, wide * sc * near)}, ${Math.max(0.05, tall * sc * near)})`;
        }
        /* The shadow lands with its book: it follows the CSS entrance while
           that runs, and otherwise fades in once the loop has started. */
        let gain = Math.min(1, S.t / 0.5);
        const flight = entrance[i];
        if (flight) {
          if (flight.playState === "running" || flight.pending) {
            const k = clamp(Number(flight.effect?.getComputedTiming().progress ?? 0), 0, 1);
            gain *= k * k;
          } else entrance[i] = null;
        }
        const so = Math.round(o * gain * clamp(0.34 - lift * 0.12, 0.12, 0.34) * 100) / 100;
        if (so !== was.so) {
          was.so = so;
          sh.style.opacity = String(so);
        }
      }

      /* Paint order follows depth. */
      order.sort((a, b) => S.p[a].z - S.p[b].z);
      order.forEach((i, rank) => {
        const el = bookRefs.current[i];
        if (!el || shown[i].z === rank) return;
        shown[i].z = rank;
        el.style.zIndex = String(10 + rank);
      });
    };

    const start = () => {
      if (running) return;
      running = true;
      last = performance.now();
      lastScroll = window.scrollY;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    /* Only animate while the shelf is on screen. */
    const io = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    io.observe(root);

    const local = (e: PointerEvent) => {
      const r = stage.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, r };
    };

    const onMove = (e: PointerEvent) => {
      const { x, y, r } = local(e);
      const inside = x >= 0 && y >= 0 && x <= r.width && y <= r.height;
      S.inside = inside && e.pointerType === "mouse";
      if (inside) {
        S.mx = x / r.width;
        S.my = y / r.height;
        S.px = x;
        S.py = y;
      }
      lastPointer.current = { x, y, w: r.width, h: r.height };
      placeTip();

      const d = S.drag;
      if (d) {
        const dx = x - d.lx;
        const dy = y - d.ly;
        d.vx = d.vx * 0.55 + dx * 0.45;
        d.vy = d.vy * 0.55 + dy * 0.45;
        d.lx = x;
        d.ly = y;
        d.x = x;
        d.y = y;
        if (Math.hypot(x - d.sx, y - d.sy) > 6) d.moved = true;
      } else if (S.spin) {
        S.phaseV += (x - S.spin.x) * 0.0004;
        S.spin = { x, y };
      }
    };

    const onUp = () => {
      const d = S.drag;
      S.spin = null;
      if (!d) return;
      S.drag = null;
      if (!d.moved) return;
      S.v[d.i].x = d.vx * 60;
      S.v[d.i].y = d.vy * 60;
      sayRef.current(THROWN[Math.floor(Math.random() * THROWN.length)]);
    };

    const onLeave = () => {
      S.inside = false;
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    root.addEventListener("pointerleave", onLeave);
    window.addEventListener("resize", measure);

    return () => {
      stop();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      root.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("resize", measure);
      simRef.current = null;
    };
    // The loop reads everything live from the simulation object.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------------- Pointer on books and background ---------------- */

  const onBookDown = (e: ReactPointerEvent<HTMLDivElement>, i: number) => {
    const S = simRef.current;
    const stage = stageRef.current;
    if (!S || !stage || e.button > 0) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const r = stage.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    S.drag = { i, sx: x, sy: y, lx: x, ly: y, x, y, vx: 0, vy: 0, moved: false };
    S.hover = -1;
    setTip(-1);
  };

  const onRootDown = (e: ReactPointerEvent<HTMLElement>) => {
    const S = simRef.current;
    if (!S || e.button > 0) return;
    if ((e.target as HTMLElement).closest("button, a, input")) return;
    /* A click anywhere else closes the info pop-up. */
    setInfoOpen(false);
    const r = stageRef.current?.getBoundingClientRect();
    if (r) S.spin = { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const categoryCount = (c: string) => volumes.filter((v) => v.category === c).length;

  return (
    <section
      ref={rootRef}
      id={shelf.id}
      aria-label={`${shelf.name}, a GATVEON product`}
      className={s.root}
      onPointerDown={onRootDown}
    >
      {/* ---- Top row: our products ---- */}
      <div className={s.topRow}>
        <ProductTabs current="gatweb" />
      </div>

      {/* ---- Copy ---- */}
      <div className={s.copy}>
        <div className={s.copyInner}>
          <p className={s.eyebrow}>
            <span className={s.eyebrowNum}>Product {shelf.number}</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- a small static SVG */}
            <img
              className={s.eyebrowLogo}
              src={shelf.logo.src}
              alt={shelf.name}
              width={shelf.logo.width}
              height={shelf.logo.height}
            />
            <span className={s.eyebrowBy}>by {site.name}</span>
          </p>

          {/* Named in full: the key in the middle of it has a name of its own,
              which would otherwise be read out as part of the heading. */}
          <h1 className={s.headline} aria-label={shelf.headline.join(" ")}>
            <span className={s.line}>
              <span className={s.lineIn}>{shelf.headline[0]}</span>
            </span>{" "}
            <span className={s.line}>
              <span className={s.lineIn}>
                {shelf.headline[1]}
                {/* Read as a space, seen as nothing: the key has its own margins. */}
                <span className="sr-only"> </span>
                <button type="button" className={s.click} aria-label="Shuffle the books" onClick={shuffle}>
                  <span className={s.clickKey} />
                  <span className={s.clickRipple} />
                  <MousePointer2 className={s.clickCursor} />
                </button>
                {shelf.headline[2]}
              </span>
            </span>
          </h1>

          <p className={s.subline}>{shelf.subline}</p>

          <div className={s.ctaRow}>
            <a className={pill("solid")} href={shelf.url} target="_blank" rel="noopener noreferrer">
              {shelf.cta}
              <PillChip />
            </a>
          </div>

          {/* The chips, with the "i" button on the same row. */}
          <div className={s.chipRow}>
            <div className={s.chips}>
              {shelf.categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={s.chip}
                  aria-pressed={category === c}
                  onClick={() => setCategory((cur) => (cur === c ? null : c))}
                >
                  {c}
                  <span>{categoryCount(c)}</span>
                </button>
              ))}
            </div>

            <div className={s.infoWrap}>
              <button
                type="button"
                className={s.info}
                aria-label="How to play with the books"
                aria-expanded={infoOpen}
                onClick={() => setInfoOpen((o) => !o)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setInfoOpen(false);
                }}
              >
                <Info className="size-4" strokeWidth={1.8} />
              </button>
              {infoOpen && (
                <p className={s.infoPop} role="status">
                  Drag a book to throw it · Scroll to spin the shelf
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ---- Books ---- */}
      <div ref={stageRef} className={s.stage}>
        {volumes.map((v, i) => (
          <div
            key={`shadow-${v.title}`}
            ref={(el) => {
              shadowRefs.current[i] = el;
            }}
            className={s.shadow}
            style={{ opacity: 0 }}
          />
        ))}
        {volumes.map((v, i) => {
          return (
            <div
              key={v.title}
              ref={(el) => {
                bookRefs.current[i] = el;
              }}
              className={s.book}
              style={{ ...restStyle(i), "--cover": v.cover, "--spine-c": v.spine } as CSSProperties}
              role="img"
              aria-label={`${v.title}: ${v.note}`}
              onPointerDown={(e) => onBookDown(e, i)}
              onPointerEnter={(e) => {
                const S = simRef.current;
                if (!S || e.pointerType !== "mouse" || S.drag) return;
                S.hover = i;
                setTip(i);
              }}
              onPointerLeave={() => {
                const S = simRef.current;
                if (S && S.hover === i) S.hover = -1;
                setTip((t) => (t === i ? -1 : t));
              }}
            >
              <div
                ref={(el) => {
                  b3dRefs.current[i] = el;
                }}
                className={s.b3d}
              >
                <div className={cn(s.face, s.back)} style={{ background: v.cover, color: v.ink }}>
                  <span className={s.cloth} />
                  <div className={s.backInner}>
                    {[88, 72, 80, 56].map((w) => (
                      <span key={w} className={s.blurb} style={{ width: `${w}%` }} />
                    ))}
                    <span className={s.barcode} />
                  </div>
                  <i className={s.shade} />
                </div>
                <div
                  className={cn(s.face, s.spine)}
                  style={{
                    background: v.spine,
                    color: isDark(v.spine) ? "rgba(255,255,255,0.92)" : "rgba(20,20,20,0.85)",
                  }}
                >
                  <span className={s.spineText}>
                    <span className={s.spineTitle}>{v.title}</span>
                    <span className={s.spineMark}>{shelf.name}</span>
                  </span>
                  <i className={s.shade} />
                </div>
                <div className={cn(s.face, s.fore)}>
                  <i className={s.shade} />
                </div>
                <div className={cn(s.face, s.top)}>
                  <i className={s.shade} />
                </div>
                <div className={cn(s.face, s.bottom)}>
                  <i className={s.shade} />
                </div>
                <div
                  className={cn(s.face, s.front, isDark(v.cover) ? s.dark : s.light)}
                  style={{ background: v.cover, color: v.ink }}
                >
                  <span className={s.cloth} />
                  <span className={s.hinge} />
                  <Cover v={v} i={i} name={shelf.name} />
                  <span className={s.sheen} />
                  <i className={s.shade} />
                  <i className={s.lift} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <BookTip volumes={volumes} bind={bindTip} place={placeTip} elRef={tipRef} />

      {toast && (
        <div key={toast.id} className={s.toast} role="status">
          {toast.text}
        </div>
      )}
    </section>
  );
}
