import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { lazyPage } from '../lib/lazyPage'
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLang, useT, type L } from "../lib/i18n";
import { usePrefs, useReducedMotion } from "../lib/prefs";
import { SceneSlot } from "../components/SceneSlot";
import { TOUCH } from "../lib/gpu";
import { EMOTES, type Emote, type RenderMode } from "../three/PlayerScene";
import { AsciiField } from "./AsciiField";
import { BIO } from "./copy";
import { SAYS } from "./heroCopy";
import { Glyph } from "./Glyph";
import { DesktopApps } from "./HeroCloud";
import { PillRain, type Pill } from "./PillRain";
import { icon, Window } from "./Window";

const PlayerScene = lazyPage(() => import("../three/PlayerScene"));
const BioScene = lazyPage(() => import("../three/BioScene"));
const GridScan = lazyPage(() => import("../vendor/GridScan"));

/** Status line for each clip — lines from the copy bank, one at a time. */
const CLIP_STATUS: Record<Emote, L> = {
  Idle: { en: "Online & creating", es: "En línea y creando" },
  Saludo: { en: "Welcome to my side of the internet.", es: "Bienvenido a mi lado de internet." },
  "Player Select": { en: "Character selected.", es: "Personaje seleccionado." },
  Floss: { en: "Creative mode: always on.", es: "Modo creativo: siempre encendido." },
  Dab: { en: "GOOD DESIGN. WEIRD BRAIN.", es: "BUEN DISEÑO. CEREBRO RARO." },
  "Spin 360": { en: "CTRL + ALT + CREATE.", es: "CTRL + ALT + CREAR." },
  "Take the L": { en: "NOT A BUG. A CREATIVE FEATURE.", es: "NO ES UN BUG. ES UNA FUNCIÓN CREATIVA." },
};
const MODES: { id: RenderMode; icon: string; name: L }[] = [
  { id: "3d", icon: "cubo-3d", name: { en: "3D mode", es: "Modo 3D" } },
  { id: "ascii", icon: "terminal", name: { en: "ASCII mode", es: "Modo ASCII" } },
  { id: "wire", icon: "web", name: { en: "Wireframe mode", es: "Modo wireframe" } },
];
const POSE_THUMB: Record<string, string> = {
  Saludo: "hola",
  "Player Select": "select",
  Floss: "floss",
  Dab: "dab",
  "Spin 360": "spin",
  "Take the L": "take-the-l",
};

/* ───────────────────────── Player 01 ───────────────────────── */
function PlayerOne({ active, live = true }: { active: boolean; live?: boolean }) {
  const t = useT();
  const reduced = useReducedMotion();
  const { sfx } = usePrefs();
  const [mode, setMode] = useState<RenderMode>("3d");
  const [yaw, setYaw] = useState(0);
  const [clip, setClip] = useState<Emote>("Saludo");
  const [req, setReq] = useState<{ clip: Emote; n: number } | null>(null);
  const n = useRef(0);
  const turned = useRef(false);
  const turn = (d: number) => {
    setYaw((y) => y + (d * Math.PI) / 6);
    sfx("select");
    if (!turned.current) {
      turned.current = true;
      speak(t(SAYS.rotate));
    }
  };
  const emoted = useRef(false);
  const pick = (c: Emote) => {
    setReq({ clip: c, n: ++n.current });
    sfx("select");
    if (!emoted.current) {
      emoted.current = true;
      speak(t(SAYS.emote));
    }
  };
  const host = useRef<HTMLDivElement>(null);
  // bubble: the character comments on what the visitor does
  const [say, setSay] = useState<string | null>(null);
  const sayT = useRef<number>(0);
  const pokes = useRef<number[]>([]);
  const speak = useCallback((line: string) => {
    setSay(line);
    clearTimeout(sayT.current);
    sayT.current = window.setTimeout(() => setSay(null), 3200);
  }, []);
  useEffect(() => {
    // idle: nobody touched anything for a while
    let idle = 0;
    const reset = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => speak(t(SAYS.idle)), 15000);
    };
    reset();
    addEventListener("pointermove", reset);
    return () => {
      clearTimeout(idle);
      removeEventListener("pointermove", reset);
    };
  }, [speak, t]);
  const changeMode = useCallback(
    (next: RenderMode, from: RenderMode) => {
      if (next === from) return;
      setMode(next);
      sfx("whoosh");
      speak(
        t(
          next === "3d"
            ? from === "3d"
              ? SAYS["3d"]
              : SAYS.back3d
            : SAYS[next],
        ),
      );
    },
    [sfx, speak, t],
  );
  const toggleAscii = useCallback(() => {
    // clicking the character too often gets a reaction
    const now = performance.now();
    pokes.current = [...pokes.current.filter((x) => now - x < 2500), now];
    if (pokes.current.length >= 4) {
      pokes.current = [];
      speak(t(SAYS.poke));
      return;
    }
    setMode((m) => {
      const next = m === "ascii" ? "3d" : "ascii";
      sfx("whoosh");
      speak(t(next === "ascii" ? SAYS.ascii : SAYS.back3d));
      return next;
    });
  }, [sfx, speak, t]);

  return (
    <div
      className={"p01 mode-" + mode}
      ref={host}
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLElement &&
          e.target.closest(".p01-stage-3d")
        ) {
          if (e.key === "ArrowLeft") turn(-1);
          if (e.key === "ArrowRight") turn(1);
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            toggleAscii();
          }
        }
      }}
    >
      <div className="p01-bg" aria-hidden="true">
        {!reduced && (
          <Suspense fallback={null}>
            <GridScan
              className="p01-scan"
              linesColor={mode === "wire" ? "#d7ff3a" : "#5560ff"}
              scanColor="#d7ff3a"
              cells={9}
              depth={3.2}
              depthFade={0.55}
              parallax={0.8}
              reflection={0.3}
              glow={0.7}
              scanDuration={2.8}
              scanDelay={2.2}
              clickEffect="none"
              dpr={TOUCH ? 1 : 1.5}
            />
          </Suspense>
        )}
        {reduced && <div className="p01-grid" />}
        {mode === "ascii" && (
          <AsciiField
            className="p01-asciibg"
            color="#d7ff3a"
            opacity={0.22}
            reduced={reduced}
          />
        )}
      </div>

      <h1 className="sr-only">{t({ en: "EMIACHE — The Creative Network", es: "EMIACHE — La red creativa" })}</h1>
      <DesktopApps host={host} reduced={reduced} dim={mode !== "3d"} />

      <div className="p01-side">
        <Window title="render_mode.cfg" icon={icon("cubo-3d")} tone="lime">
          <div className="modes2" role="radiogroup" aria-label={t({ en: "Render mode", es: "Modo de render" })}>
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                role="radio"
                className={"mode2 mode2-" + m.id}
                aria-checked={mode === m.id}
                onClick={() => changeMode(m.id, mode)}
              >
                <span className="mode2-prev" aria-hidden="true">
                  <img src="/os/poses/pixel/idle.png" alt="" />
                </span>
                <span className="mode2-name">{m.id === "3d" ? "3D" : m.id === "ascii" ? "ASCII" : t({ en: "MESH", es: "MALLA" })}</span>
              </button>
            ))}
          </div>
          <p className="hint mono">
            <Glyph name="play" size={9} /> {t({ en: "Click the player to switch Human.exe / ASCII", es: "Haz clic en el personaje: Human.exe / ASCII" })}
          </p>
        </Window>
        <Window title="emotes.exe" icon={icon("control")} sunken>
          <ul className="emotes">
            {EMOTES.map((e) => (
              <li key={e}>
                <button type="button" aria-pressed={clip === e} onClick={() => pick(e)}>
                  <img src={`/os/poses/pixel/${POSE_THUMB[e]}.png`} alt="" />
                  <span>{e}</span>
                </button>
              </li>
            ))}
          </ul>
          <div className="p01-turn2" role="group" aria-label={t({ en: "Turntable", es: "Plataforma giratoria" })}>
            <button type="button" className="key" onClick={() => turn(-1)} aria-label={t({ en: "Turn left", es: "Girar a la izquierda" })}>
              <Glyph name="left" size={12} />
            </button>
            <button type="button" className="key" onClick={() => setYaw(0)}>
              {t({ en: "Front", es: "Frente" })}
            </button>
            <button type="button" className="key" onClick={() => turn(1)} aria-label={t({ en: "Turn right", es: "Girar a la derecha" })}>
              <Glyph name="right" size={12} />
            </button>
          </div>
        </Window>
      </div>

      <div
        className="p01-stage-3d"
        tabIndex={0}
        aria-label={t({ en: 'EMIACHE 3D: arrows to turn, Enter to switch to ASCII', es: 'EMIACHE 3D: flechas para girar, Enter para cambiar a ASCII' })}
      >
        <div className={"p01-canvas mode-" + mode}>
          <SceneSlot
            enabled={live}
            fallback={
              <img
                className="p01-poster"
                src="/os/poses/pixel/idle.png"
                alt="EMIACHE"
              />
            }
          >
            <PlayerScene
              mode={mode}
              yaw={yaw}
              onYaw={setYaw}
              request={req}
              onClip={setClip}
              onToggleAscii={toggleAscii}
              active={active}
              reduced={reduced}
            />
          </SceneSlot>
        </div>
        <div className="p01-bubble" aria-live="polite">
          <Glyph name="fish" size={12} /> {say ?? t(CLIP_STATUS[clip])}
        </div>
      </div>

      <a className="p01-next px" href="#about-me">
        {t({ en: "Scroll · about me", es: "Baja · sobre mí" })}{" "}
        <Glyph name="down" size={10} />
      </a>
    </div>
  );
}

/* ───────────────────────── About me: editorial choreography ───────────────────────── */
type Seg = [string, number?];
const MOMENTS: {
  id: string;
  pre?: L;
  head?: { es: string[]; en: string[] };
  body?: { es: Seg[]; en: Seg[] };
}[] = [
  {
    id: "height",
    pre: {
      es: "¡Hey! Soy Marco Emilio Higuita, también conocido en internet como EMIACHE.",
      en: "Hey! I'm Marco Emilio Higuita, also known on the internet as EMIACHE.",
    },
    head: {
      es: ["5 ft de altura,", "10 ft de creatividad."],
      en: ["5 ft tall,", "10 ft of creativity."],
    },
  },
  {
    id: "intro",
    body: {
      es: [
        ["Soy "],
        ["diseñador interactivo", 1],
        [", "],
        ["artista digital", 1],
        [" y un "],
        ["curioso por naturaleza", 1],
        [" que disfruta mezclando arte, diseño y tecnología."],
      ],
      en: [
        ["I'm an "],
        ["interactive designer", 1],
        [", a "],
        ["digital artist", 1],
        [" and "],
        ["curious by nature", 1],
        [", someone who enjoys mixing art, design and technology."],
      ],
    },
  },
  {
    id: "disciplines",
    body: {
      es: [
        ["Mi trabajo va desde la creación de "],
        ["identidades visuales", 1],
        [", "],
        ["ilustraciones", 1],
        [" y "],
        ["piezas gráficas", 1],
        [" hasta la "],
        ["dirección de arte", 1],
        [", la "],
        ["animación", 1],
        [", la "],
        ["programación creativa", 1],
        [" y el desarrollo de "],
        ["experiencias interactivas e inmersivas", 1],
        [". Incluso puedo ser "],
        ["estilista", 1],
        [
          " de vez en cuando, porque la moda también es una de mis grandes pasiones.",
        ],
      ],
      en: [
        ["My work goes from "],
        ["visual identities", 1],
        [", "],
        ["illustrations", 1],
        [" and "],
        ["graphic pieces", 1],
        [" to "],
        ["art direction", 1],
        [", "],
        ["animation", 1],
        [", "],
        ["creative coding", 1],
        [" and building "],
        ["interactive and immersive experiences", 1],
        [". I can even be a "],
        ["stylist", 1],
        [" now and then, because fashion is one of my great passions too."],
      ],
    },
  },
  {
    id: "close",
    body: {
      es: [
        [
          "Me gusta experimentar, descubrir nuevas formas de crear y hacer cosas que no solo se vean bien, sino que también provoquen algo.",
        ],
      ],
      en: [
        [
          "I like to experiment, find new ways of making, and make things that don't just look good but also make you feel something.",
        ],
      ],
    },
    head: {
      es: [
        "Mi creatividad tiene muchos formatos y, por suerte, ninguno es definitivo.",
      ],
      en: [
        "My creativity comes in many formats and, luckily, none of them is final.",
      ],
    },
  },
];
/** Each beat paints the whole stage: full-bleed colour, huge condensed type, words that pile up. */
const TONES = ["blue", "lime", "pink", "night"] as const;
const PILL_TONES: Pill["tone"][] = ["lime", "white", "pink", "blue", "ink"];
/** Pixel objects that tumble in with each beat. */
/** Huge words that drift behind each beat. */
const BEAT_BG = [
  ["5FT", "10FT", "EMIACHE"],
  ["DISEÑO", "ARTE", "TECH"],
  ["MOTION", "3D", "BRAND", "FASHION"],
  ["EXPERIMENT", "PLAY", "CREATE"],
];
const BEAT_BG_ES = [
  ["5FT", "10FT", "EMIACHE"],
  ["DISEÑO", "ARTE", "TECH"],
  ["MOTION", "3D", "MARCA", "MODA"],
  ["EXPERIMENTAR", "JUGAR", "CREAR"],
];
const CLOSE_WORDS = {
  es: ["Experimentar", "Descubrir", "Crear", "Provocar algo"],
  en: ["Experiment", "Discover", "Make", "Make you feel"],
};

function Beat({
  m,
  i,
  p,
  reduced,
}: {
  m: (typeof MOMENTS)[number];
  i: number;
  p: MotionValue<number>;
  reduced: boolean;
}) {
  const t = useT();
  const lang = useLang();
  const span = 1 / MOMENTS.length;
  const a = i * span;
  const last = i === MOMENTS.length - 1;
  const inA = a + 0.01,
    inB = a + 0.06;
  const outA = a + span - 0.06,
    outB = a + span - 0.01;
  const opacity = useTransform(p, [inA, inB, outA, outB], [i === 0 ? 1 : 0, 1, 1, last ? 1 : 0]);
  const y = useTransform(p, [inA, inB, outA, outB], [i === 0 ? "0vh" : "12vh", "0vh", "0vh", last ? "0vh" : "-12vh"]);
  const local = useTransform(p, [a, a + span], [0, 1], { clamp: true });
  const big = useTransform(local, [0, 1], [0.94, 1.06]);
  const vis = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const body = m.body?.[lang];
  const head = m.head?.[lang];
  const st = (x: object) => (reduced ? undefined : x);
  return (
    <motion.div className={`beat2 b2-${m.id}`} style={st({ opacity, y, visibility: vis })}>
      {m.pre && <p className="b2-pre">{t(m.pre)}</p>}
      {m.id === "height" && head && (
        <motion.h2 className="b2-huge" style={st({ scale: big })}>
          <span>{head[0]}</span>
          <span className="alt">{head[1]}</span>
        </motion.h2>
      )}
      {body && (
        <p className={"b2-body" + (m.id === "disciplines" || m.id === "close" ? " long" : "")}>
          {body.map(([w, h], k) => (h ? <mark key={k}>{w}</mark> : <span key={k}>{w}</span>))}
        </p>
      )}
      {m.id === "close" && head && <h2 className="b2-close">{head[0]}</h2>}
    </motion.div>
  );
}

function AboutLayer({
  p,
  active,
  live = true,
}: {
  p: MotionValue<number>;
  active: boolean;
  live?: boolean;
}) {
  const reduced = useReducedMotion();
  const t = useT();
  const lang = useLang();
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const [beat, setBeat] = useState(0);
  const textRef = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && matchMedia("(max-width: 1100px)").matches);
  useEffect(() => {
    const mq = matchMedia("(max-width: 1100px)");
    const on = () => setNarrow(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useMotionValueEvent(p, "change", (v) => {
    if (!narrow) setBeat(Math.min(MOMENTS.length - 1, Math.floor(v * MOMENTS.length + 0.02)));
  });
  // phones and tablets: the model stays pinned and each text block that scrolls over it drives the beat
  useEffect(() => {
    if (!narrow || !textRef.current) return;
    const els = [...textRef.current.querySelectorAll<HTMLElement>(".beat2")];
    // the beat is the last text block whose top has passed the middle of the screen,
    // so a jump (wordmark, reload, fast fling) always lands on the right colour and pose
    let raf = 0;
    const pick = () => {
      raf = 0;
      const mid = innerHeight * 0.55;
      let b = 0;
      els.forEach((el, i) => { if (el.getBoundingClientRect().top < mid) b = i; });
      setBeat(b);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(pick); };
    pick();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [narrow]);
  const words = MOMENTS.map((m, i) =>
    i === 0
      ? ["5 FT", "10 FT", "EMIACHE"]
      : i === MOMENTS.length - 1
        ? CLOSE_WORDS[lang]
        : (m.body?.[lang] ?? []).filter(([, h]) => h).map(([w]) => w),
  );
  let n = 0;
  const pills: Pill[] = words.slice(0, beat + 1).flatMap((ws, b) => [
    ...ws.map((w, k) => ({ key: `${lang}-${b}-${k}`, label: w, tone: PILL_TONES[n++ % PILL_TONES.length] })),
  ]).slice(-20); // keep the pile low so it never climbs into the text
  return (
    <div className={"bio2 tone-" + TONES[beat] + " at-" + beat} id="about-me">
      <div className="bio2-meta mono" aria-hidden="true">
        <span>about_me.txt</span>
        <span>
          {String(beat + 1).padStart(2, "0")} / {String(MOMENTS.length).padStart(2, "0")}
        </span>
        <span className="bio2-meter">
          <motion.i style={{ width: bar }} />
        </span>
      </div>
      <div className="bio2-bg" aria-hidden="true">
        {[0, 1, 2].map((r) => (
          <div key={r} className={"bio2-row r" + r}>
            <span>
              {Array.from({ length: 6 }, (_, k) => (lang === "es" ? BEAT_BG_ES : BEAT_BG)[beat][(k + r) % BEAT_BG[beat].length]).join(" · ")}
            </span>
            <span>
              {Array.from({ length: 6 }, (_, k) => (lang === "es" ? BEAT_BG_ES : BEAT_BG)[beat][(k + r) % BEAT_BG[beat].length]).join(" · ")}
            </span>
          </div>
        ))}
        <AsciiField className="bio2-ascii" color="#ffffff" opacity={0.07} cell={16} reduced={reduced} />
      </div>
      <div className="bio2-scene">
        <SceneSlot enabled={live} fallback={<img className="about-poster" src="/os/poses/pixel/yeah.png" alt="" />}>
          <BioScene beat={beat} active={active} reduced={reduced} />
        </SceneSlot>
      </div>
      <div className="bio2-text" ref={textRef}>
        {MOMENTS.map((m, i) => (
          <Beat key={m.id} m={m} i={i} p={p} reduced={reduced} />
        ))}
      </div>
      <PillRain pills={pills} active={active} reduced={reduced} />
      <p className="sr-only">{t(BIO)}</p>
    </div>
  );
}

/* ───────────────────────── Section: hero → about ───────────────────────── */
export function ProfileSection() {
  const track = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: track,
    offset: ["start start", "end end"],
  });
  // 0 → .16: hero · .16 → .32: the about window opens over it · .32 → 1: editorial moments
  const open = useTransform(scrollYProgress, [0.12, 0.3], [0, 1], {
    clamp: true,
  });
  const clip = useTransform(open, (o) => {
    const e = 1 - Math.pow(1 - o, 3);
    // a small square in the very middle of the screen that grows to full bleed
    const W = innerWidth, H = innerHeight;
    const s0 = Math.min(W, H) * 0.12;
    const v = ((H - s0) / 2) * (1 - e);
    const h = ((W - s0) / 2) * (1 - e);
    return `inset(${v.toFixed(1)}px ${h.toFixed(1)}px ${v.toFixed(1)}px ${h.toFixed(1)}px round ${18 * (1 - e)}px)`;
  });
  const aboutOpacity = useTransform(open, [0, 0.04], [0, 1]);
  const heroScale = useTransform(open, [0, 1], [1, 0.9]);
  const heroDim = useTransform(open, [0, 1], [1, 0.35]);
  const heroBlur = useTransform(open, [0, 1], ["blur(0px)", "blur(3px)"]);
  const story = useTransform(scrollYProgress, [0.3, 0.98], [0, 1], {
    clamp: true,
  });
  const [phase, setPhase] = useState<"hero" | "about">("hero");
  // touch screens with the pinned layout (iPad landscape): only one 3D scene holds a WebGL context at a time
  const [heroLive, setHeroLive] = useState(true);
  const [aboutLive, setAboutLive] = useState(!TOUCH);
  useMotionValueEvent(open, "change", (o) => {
    setPhase(o > 0.92 ? "about" : "hero");
    if (TOUCH) {
      setHeroLive(o < 0.97);
      setAboutLive(o > 0.03);
    }
  });
  const [inView, setInView] = useState(true);
  // up to tablets the hero and the about block are stacked, not pinned: both stay live while on screen,
  // so the about scene is already running (no late pop-in) when it scrolls up
  const [stacked, setStacked] = useState(() => typeof window !== "undefined" && matchMedia("(max-width: 1100px)").matches);
  useEffect(() => {
    const mq = matchMedia("(max-width: 1100px)");
    const on = () => setStacked(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    if (track.current) io.observe(track.current);
    return () => io.disconnect();
  }, []);

  if (reduced) {
    return (
      <section id="profile" className="profile-static">
        <div className="p01-pin static">
          <PlayerOne active={inView} />
        </div>
        <div className="about-static">
          <AboutLayer p={story} active={inView} />
        </div>
      </section>
    );
  }
  return (
    <section id="profile" ref={track} className="profile-track">
      <div className="p01-pin">
        <motion.div
          className="p01-layer"
          style={{ scale: heroScale, opacity: heroDim, filter: TOUCH ? undefined : heroBlur }}
        >
          <PlayerOne active={inView && (stacked || phase === "hero")} live={stacked || heroLive} />
        </motion.div>
        <motion.div
          className="about-layer"
          style={{ clipPath: clip, opacity: aboutOpacity }}
        >
          <AboutLayer p={story} active={inView && (stacked || phase === "about")} live={stacked || aboutLive} />
        </motion.div>
      </div>
    </section>
  );
}
