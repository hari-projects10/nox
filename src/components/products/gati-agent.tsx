"use client";

import { type CSSProperties, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, MessageCircle } from "lucide-react";

import { SPARKLE, SPARKLE_VIEWBOX } from "@/components/layout/logo";
import { Eyebrow } from "@/components/ui/eyebrow";
import { pill, PillChip } from "@/components/ui/pill";
import { openChat } from "@/lib/chat/open";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

import type { FromRobot, Mood, Robot, RobotHost, ToRobot } from "./gati-robot";
import { ProductTabs } from "./product-tabs";
import s from "./gati.module.css";

/* ------------------------------------------------------------------ */
/*  Copy                                                              */
/* ------------------------------------------------------------------ */

/* The intro's live demo: a customer types, Gati answers. */
const DEMO = [
  { q: "Do you deliver to Kakkanad?", a: "Yes! Delivery to Kakkanad is free on orders above ₹500." },
  { q: "What time do you open tomorrow?", a: "We open at 9 am and close at 9 pm tomorrow." },
  { q: "Can I talk to the owner?", a: "Of course. I've sent your message to the owner's WhatsApp." },
  { q: "Do you have parking?", a: "Yes, there's free parking right in front of the shop." },
];

/* What Gati does. The robot's face shows each one's icon. */
const SKILLS = [
  { name: "Answers instantly", desc: "Replies in seconds with your timings, address, prices and offers." },
  { name: "Knows your business", desc: "Uses only the details you give it, so every answer is yours." },
  { name: "Hands over to WhatsApp", desc: "Anything it can't answer goes straight to your WhatsApp." },
  { name: "Open day and night", desc: "Customers get an answer even when your shop is closed." },
  { name: "Your answers first", desc: "Add your own questions and answers, and Gati uses them word for word." },
  { name: "Private to your business", desc: "Your Gati speaks only for you, on your own website." },
];

/* Illustrations of what Gati says for businesses like these, not client
   testimonials. The businesses are invented; the photos come from GatWeb's
   own photo library. */
const EXAMPLES = [
  {
    who: "Goldcrust Bakers Enterprises",
    photo: "/images/products/gati/goldcrust-bakers.jpg",
    channel: "Bakery · Website chat · 8:40 PM",
    asked: "Do you deliver to Kakkanad?",
    reply: "Yes! Delivery to Kakkanad is free on orders above ₹500. Would you like to see today's specials?",
  },
  {
    who: "Ironpeak Fitness Enterprises",
    photo: "/images/products/gati/ironpeak-fitness.jpg",
    channel: "Gym · Website chat · 6:15 AM",
    asked: "Are you open on Sunday?",
    reply: "We're open Sunday from 6 am to 12 pm. Shall I send your details to our front desk on WhatsApp to book a trial class?",
  },
  {
    who: "Northvale Realty Corporation",
    photo: "/images/products/gati/northvale-realty.jpg",
    channel: "Real estate · Website chat · 9:20 PM",
    asked: "Do you have 3 BHK flats in Kakkanad?",
    reply: "Yes, we have two 3 BHK flats in Kakkanad right now. Want me to send the details and photos to your WhatsApp?",
  },
];

const ASK = `${site.contact.whatsapp.link}?text=${encodeURIComponent("Hi GATVEON, I'd like Gati on my website.")}`;

const pad = (n: number) => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/*  Pieces                                                            */
/* ------------------------------------------------------------------ */

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox={SPARKLE_VIEWBOX} className={className} aria-hidden="true">
      <path d={SPARKLE} fill="currentColor" />
    </svg>
  );
}

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const query = window.matchMedia(REDUCE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};

/** The live demo: types a question, shows Gati typing, then the answer. */
function useChatDemo(reduce: boolean, onMood: (mood: Mood) => void) {
  const [pair, setPair] = useState(0);
  const [typed, setTyped] = useState("");
  const [stage, setStage] = useState<"asking" | "typing" | "answered" | "clearing">("asking");

  useEffect(() => {
    if (reduce) return;
    let timer = 0;
    let moodTimer = 0;
    let i = 0;
    let n = 0;

    const ask = () => {
      n += 1;
      setTyped(DEMO[i].q.slice(0, n));
      timer = window.setTimeout(n < DEMO[i].q.length ? ask : think, n < DEMO[i].q.length ? 38 : 450);
    };
    const think = () => {
      setStage("typing");
      onMood("typing");
      timer = window.setTimeout(answer, 1200);
    };
    const answer = () => {
      setStage("answered");
      onMood("happy");
      moodTimer = window.setTimeout(() => onMood("idle"), 1400);
      timer = window.setTimeout(clear, 3600);
    };
    const clear = () => {
      setStage("clearing");
      timer = window.setTimeout(next, 450);
    };
    const next = () => {
      i = (i + 1) % DEMO.length;
      n = 0;
      setPair(i);
      setTyped("");
      setStage("asking");
      timer = window.setTimeout(ask, 300);
    };

    timer = window.setTimeout(ask, 900);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(moodTimer);
    };
  }, [reduce, onMood]);

  /* With reduced motion the first exchange simply sits there, answered. */
  return reduce ? { pair: 0, typed: DEMO[0].q, stage: "answered" as const } : { pair, typed, stage };
}

/* ------------------------------------------------------------------ */
/*  Section                                                           */
/* ------------------------------------------------------------------ */

export function GatiAgent() {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  /* The robot as the page sees it, wherever it actually runs. */
  const robotRef = useRef<{ setSkill: (k: number) => void; setMood: (m: Mood) => void } | null>(null);
  /* What it should show once it exists. */
  const skillRef = useRef(0);
  const moodRef = useRef<Mood>("idle");
  const screenRefs = useRef<(HTMLDivElement | null)[]>([]);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);

  const reduce = useSyncExternalStore(subscribeReduce, () => window.matchMedia(REDUCE).matches, () => false);
  const [seen, setSeen] = useState([false, false, false]);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [example, setExample] = useState(0);
  const [swapping, setSwapping] = useState(false);

  const onMood = useCallback((mood: Mood) => {
    moodRef.current = mood;
    robotRef.current?.setMood(mood);
  }, []);
  const { pair, typed, stage } = useChatDemo(reduce, onMood);

  /* ---- The robot ----
     Built and drawn in a worker, on the canvas handed over to it, wherever
     the browser can: loading three.js, compiling shaders and drawing every
     frame then cost the page's own thread nothing, so it starts as soon as
     the page has loaded and gone quiet, and is ready before anyone scrolls
     down. Elsewhere it runs on the page, and only once the visitor heads for
     the section. Either way it draws only while on screen. */
  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    let cancelled = false;
    let visible = false;
    let nearby = false;

    /* What the robot reads, measured once and again on resize, never per
       frame: reading layout every frame forced a full style and layout pass
       while the shelf above was writing its own styles. */
    let top = 0;
    const host: RobotHost = {
      canvas,
      size: { w: 0, h: 0, dpr: 1 },
      view: { w: 0, h: 0 },
      progress: 0,
      pointer: { x: 0, y: 0 },
      cards: [],
      reduce,
    };
    const measure = () => {
      top = 0;
      for (let n: HTMLElement | null = root; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
      host.size = { w: canvas.clientWidth, h: canvas.clientHeight, dpr: window.devicePixelRatio || 1 };
      host.view = { w: window.innerWidth, h: window.innerHeight };
      host.cards = colRefs.current.map((el) => (el ? el.offsetTop : null));
      /* 0 at the intro, 1 at Skills, 2 at Examples. */
      host.progress = (window.scrollY - top) / window.innerHeight;
    };
    measure();

    /* Wherever the robot runs, these keep it current. */
    let send: ((message: ToRobot) => void) | null = null;
    let local: Robot | null = null;
    let worker: Worker | null = null;

    const relayout = () => {
      measure();
      if (send) {
        send({ type: "layout", size: host.size, view: host.view, cards: host.cards, progress: host.progress });
      } else local?.resize();
    };
    const onScroll = () => {
      host.progress = (window.scrollY - top) / window.innerHeight;
      send?.({ type: "progress", value: host.progress });
    };
    const onPointer = (event: PointerEvent) => {
      host.pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      host.pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
      send?.({ type: "pointer", x: host.pointer.x, y: host.pointer.y });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("resize", relayout);
    const ro = new ResizeObserver(relayout);
    ro.observe(canvas);
    colRefs.current.forEach((el) => el && ro.observe(el));

    /* On the page: three.js and the scene in this thread. */
    let localStarted = false;
    let localWanted = false;
    const startLocal = () => {
      if (localStarted || cancelled) return;
      localStarted = true;
      import("./gati-robot").then(({ createRobot }) => {
        if (cancelled) return;
        try {
          measure();
          local = createRobot(host);
          local.setSkill(skillRef.current);
          local.setMood(moodRef.current);
          if (visible) local.start();
          robotRef.current = { setSkill: (k) => local?.setSkill(k), setMood: (m) => local?.setMood(m) };
        } catch {
          /* No WebGL: the copy still reads on its own. */
        }
      });
    };
    /* This browser cannot draw in a worker: build here, but only once the
       visitor heads for the section. */
    const fallBack = () => {
      localWanted = true;
      if (nearby) startLocal();
    };

    /* In a worker: ask first whether it can draw there at all, since a canvas
       handed over can never come back. */
    const startWorker = () => {
      const w = new Worker(new URL("./gati-robot.worker.ts", import.meta.url), { name: "gati-robot" });
      worker = w;
      let handedOver = false;
      w.onmessage = ({ data }: MessageEvent<FromRobot>) => {
        if (cancelled) return;
        if (data.type === "probe") {
          if (!data.ok) {
            w.terminate();
            worker = null;
            fallBack();
            return;
          }
          measure();
          const offscreen = canvas.transferControlToOffscreen();
          handedOver = true;
          const { canvas: _page, ...plain } = host;
          void _page;
          const init: ToRobot = {
            type: "init",
            canvas: offscreen,
            host: plain,
            skill: skillRef.current,
            mood: moodRef.current,
            run: visible,
          };
          w.postMessage(init, [offscreen]);
          send = (message) => w.postMessage(message);
          robotRef.current = {
            setSkill: (k) => send?.({ type: "skill", value: k }),
            setMood: (m) => send?.({ type: "mood", value: m }),
          };
        } else if (data.type === "failed") {
          /* WebGL refused after all; the canvas is already handed over, so
             the copy carries the section on its own. */
          w.terminate();
          worker = null;
          send = null;
          robotRef.current = null;
        }
      };
      /* The worker never loaded: build on the page instead. */
      w.onerror = () => {
        if (handedOver || cancelled) return;
        w.terminate();
        worker = null;
        fallBack();
      };
      w.postMessage({ type: "probe" } satisfies ToRobot);
    };

    const canWork =
      typeof Worker === "function" &&
      typeof OffscreenCanvas === "function" &&
      "transferControlToOffscreen" in canvas;

    let booted = false;
    const boot = () => {
      if (booted || cancelled) return;
      booted = true;
      if (canWork) startWorker();
      else fallBack();
    };

    /* Heading for the section: it has come into view, by a little (it
       starts right at the fold). */
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        nearby = true;
        if (localWanted) startLocal();
        boot();
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    near.observe(root);

    /* In a worker it costs the page nothing, so it starts early. */
    let idle = 0;
    const hasIdle = typeof window.requestIdleCallback === "function";
    const early = () => {
      if (hasIdle) idle = window.requestIdleCallback(boot, { timeout: 2000 });
      else idle = window.setTimeout(boot, 300);
    };
    if (canWork) {
      if (document.readyState === "complete") early();
      else window.addEventListener("load", early, { once: true });
    }

    /* Draws only while some of it is really on screen. The section starts
       right at the fold, where it already counts as intersecting with
       nothing of it showing, so the switch is a sliver (1%) actually in view;
       a bare "intersecting" had it drawing unseen while the shelf was read. */
    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting && entry.intersectionRatio >= 0.005;
        if (send) send({ type: "run", on: visible });
        else if (visible) local?.start();
        else local?.stop();
      },
      { threshold: [0, 0.01] },
    );
    io.observe(root);

    return () => {
      cancelled = true;
      near.disconnect();
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", relayout);
      window.removeEventListener("load", early);
      if (hasIdle) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      send?.({ type: "dispose" });
      worker?.terminate();
      local?.dispose();
      robotRef.current = null;
    };
  }, [reduce]);

  /* ---- Reveal each screen once ---- */
  useEffect(() => {
    const screens = screenRefs.current.filter(Boolean) as HTMLDivElement[];
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const k = screens.indexOf(entry.target as HTMLDivElement);
          setSeen((prev) => (prev[k] ? prev : prev.map((v, i) => (i === k ? true : v))));
        });
      },
      { threshold: 0.15 },
    );
    screens.forEach((el) => reveal.observe(el));
    return () => reveal.disconnect();
  }, []);

  /* ---- Skills: step through them, and show each on the robot's face ---- */
  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setTimeout(() => setActive((a) => (a + 1) % SKILLS.length), 2800);
    return () => window.clearTimeout(timer);
  }, [active, paused, reduce]);

  useEffect(() => {
    skillRef.current = active;
    robotRef.current?.setSkill(active);
  }, [active]);

  const showExample = (dir: 1 | -1) => {
    if (swapping) return;
    setSwapping(true);
    window.setTimeout(() => {
      setExample((e) => (e + dir + EXAMPLES.length) % EXAMPLES.length);
      setSwapping(false);
    }, 450);
  };

  const ex = EXAMPLES[example];
  const rv = (i: number) => ({ className: s.rv, style: { "--i": i } as CSSProperties });

  return (
    <section
      ref={rootRef}
      id="gati"
      aria-label="Gati, a GATVEON product"
      className={s.root}
    >
      {/* ---- Pinned: backdrop and robot ---- */}
      <div className={s.pin}>
        <span className={s.halo} aria-hidden="true" />
        <canvas ref={canvasRef} className={s.canvas} aria-hidden="true" />
      </div>

      <div className={s.screens}>
        {/* ---- Intro ---- */}
        <div
          ref={(el) => {
            screenRefs.current[0] = el;
          }}
          className={s.screen}
          data-in={seen[0]}
        >
          <div className={cn(s.tabs, s.rv)}>
            <ProductTabs current="gati" />
          </div>

          <div
            ref={(el) => {
              colRefs.current[0] = el;
            }}
            className={s.col}
          >
            <p className={cn(s.eyebrow, s.rv)} style={{ "--i": 1 } as CSSProperties}>
              <span className={s.eyebrowNum}>Product 02</span>
              <span className={s.eyebrowName}>Gati</span>
              <span>by {site.name}</span>
            </p>

            <h2 className={s.meet}>
              <span {...rv(2)}>Meet Gati,</span>
              <span {...rv(3)}>
                your AI teammate.
                <Sparkle className={s.spark} />
              </span>
            </h2>

            <p className={cn(s.body, s.rv)} style={{ "--i": 4 } as CSSProperties}>
              Gati is the AI assistant that lives on your website. It answers customers the moment
              they ask, from your own business details, and sends anything it can&rsquo;t answer
              straight to your WhatsApp.
            </p>

            <div className={cn(s.ctaRow, s.rv)} style={{ "--i": 5 } as CSSProperties}>
              <button type="button" className={pill("solid", "auto")} onClick={openChat}>
                Try Gati live
                <PillChip size="auto" icon={MessageCircle} turn={false} />
              </button>
              <a className={pill("ghost", "auto")} href={ASK} target="_blank" rel="noopener noreferrer">
                Ask about Gati
                <PillChip tone="ghost" size="auto" />
              </a>
            </div>

            <div className={cn(s.chat, s.rv)} style={{ "--i": 6 } as CSSProperties} aria-hidden="true">
              <div className={s.chatHead}>
                <span className={s.avatar}>
                  <span className={s.avatarEyes}>
                    <i />
                    <i />
                  </span>
                </span>
                <div>
                  <div className={s.chatName}>Gati</div>
                  <div className={s.chatStatus}>Online · replies instantly</div>
                </div>
              </div>
              <div className={s.chatBody}>
                <div
                  className={cn(s.bubble, s.fromCustomer)}
                  data-show={typed.length > 0 && stage !== "clearing"}
                >
                  {typed}
                  {stage === "asking" && <span className={s.caret} />}
                </div>
                <div
                  className={cn(s.bubble, s.fromGati)}
                  data-show={stage === "typing" || stage === "answered"}
                >
                  {stage === "typing" ? (
                    <span className={s.dots}>
                      <i />
                      <i />
                      <i />
                    </span>
                  ) : (
                    DEMO[pair].a
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ---- Skills ---- */}
        <div
          ref={(el) => {
            screenRefs.current[1] = el;
          }}
          className={s.screen}
          data-in={seen[1]}
        >
          <div
            ref={(el) => {
              colRefs.current[1] = el;
            }}
            className={s.col}
          >
            <Eyebrow className={cn(s.kicker, s.rv)}>What Gati does</Eyebrow>
            <h2 className={s.title}>
              <span {...rv(1)}>Every customer,</span>
              <span className={cn(s.soft, s.rv)} style={{ "--i": 2 } as CSSProperties}>
                answered in seconds.
              </span>
            </h2>
            <ol
              className={cn(s.skills, s.rv)}
              style={{ "--i": 3 } as CSSProperties}
              data-paused={paused}
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
            >
              {SKILLS.map((skill, i) => (
                <li key={skill.name}>
                  <button
                    type="button"
                    className={s.skill}
                    data-on={i === active}
                    aria-expanded={i === active}
                    onClick={() => setActive(i)}
                    onFocus={() => setActive(i)}
                  >
                    <span className={cn(s.skillNum, s.mono)}>{pad(i + 1)}</span>
                    <span className={s.skillName}>{skill.name}</span>
                    <span className={s.skillDesc}>
                      <span>{skill.desc}</span>
                    </span>
                    <span className={s.skillBar} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* ---- Examples ---- */}
        <div
          ref={(el) => {
            screenRefs.current[2] = el;
          }}
          className={s.screen}
          data-in={seen[2]}
        >
          <div
            ref={(el) => {
              colRefs.current[2] = el;
            }}
            className={s.col}
          >
            <Eyebrow className={cn(s.kicker, s.rv)}>See it in action</Eyebrow>
            <h2 className={s.title}>
              <span {...rv(1)}>Real questions,</span>
              <span className={cn(s.soft, s.rv)} style={{ "--i": 2 } as CSSProperties}>
                instant answers.
              </span>
            </h2>

            <div className={cn(s.thread, s.rv)} style={{ "--i": 3 } as CSSProperties}>
              <div className={s.threadHead}>
                <Image
                  key={ex.photo}
                  className={cn(s.biz, s.swap)}
                  data-out={swapping}
                  src={ex.photo}
                  alt={`${ex.who} profile photo`}
                  width={96}
                  height={96}
                />
                <div className={s.swap} data-out={swapping}>
                  <div className={s.bizName}>{ex.who}</div>
                  <div className={cn(s.bizMeta, s.mono)}>{ex.channel}</div>
                </div>
                <span className={cn(s.threadTag, s.mono)}>Example</span>
              </div>
              <div className={cn(s.threadBody, s.swap)} data-out={swapping}>
                <div className={cn(s.bubble, s.fromCustomer)}>{ex.asked}</div>
                <div className={cn(s.bubble, s.fromGati)}>{ex.reply}</div>
              </div>
              <div className={s.threadFoot}>
                <button type="button" className={s.arrow} aria-label="Previous example" onClick={() => showExample(-1)}>
                  <ArrowLeft className="size-4" strokeWidth={1.8} />
                </button>
                <button type="button" className={s.arrow} aria-label="Next example" onClick={() => showExample(1)}>
                  <ArrowRight className="size-4" strokeWidth={1.8} />
                </button>
                <span className={cn(s.counter, s.mono)}>
                  {pad(example + 1)} / {pad(EXAMPLES.length)}
                </span>
                <button type="button" className={pill("solid", "sm", "ml-auto")} onClick={openChat}>
                  Try it yourself
                  <PillChip size="sm" icon={MessageCircle} turn={false} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
