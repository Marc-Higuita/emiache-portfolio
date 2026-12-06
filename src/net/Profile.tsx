import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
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
import { EMOTES, type Emote, type RenderMode } from "../three/PlayerScene";
import { AsciiField } from "./AsciiField";
import { BIO, PROFILE } from "./copy";
import { ENTRY, FIELDS, MSN, SAYS } from "./heroCopy";
import { Glyph } from "./Glyph";
import { Dock, FileCloud } from "./HeroCloud";
import { PillRain, type Pill } from "./PillRain";
import { icon, Window } from "./Window";

const PlayerScene = lazy(() => import("../three/PlayerScene"));
const BioScene = lazy(() => import("../three/BioScene"));
const GridScan = lazy(() => import("../vendor/GridScan"));

/** Status line for each clip — lines from the copy bank, one at a time. */
const CLIP_STATUS: Record<Emote, string> = {
  Idle: "Online & creating",
  Saludo: "Welcome to my side of the internet.",
  "Player Select": "Character selected.",
  Floss: "Creative mode: always on.",
  Dab: "GOOD DESIGN. WEIRD BRAIN.",
  "Spin 360": "CTRL + ALT + CREATE.",
  "Take the L": "NOT A BUG. A CREATIVE FEATURE.",
};
const MODES: { id: RenderMode; icon: string; name: L }[] = [
  { id: "3d", icon: "cubo-3d", name: { en: "3D mode", es: "Modo 3D" } },
  { id: "ascii", icon: "terminal", name: { en: "ASCII mode", es: "Modo ASCII" } },
  { id: "wire", icon: "web", name: { en: "Wireframe mode", es: "Modo wireframe" } },
];
const TOOL_DOCK: { icon: string; label: L }[] = [
  { icon: "app-retro-photoshop", label: { en: "Photoshop", es: "Photoshop" } },
  { icon: "app-retro-illustrator", label: { en: "Illustrator", es: "Illustrator" } },
  { icon: "app-retro-after-effects", label: { en: "After Effects", es: "After Effects" } },
  { icon: "app-retro-premiere", label: { en: "Premiere Pro", es: "Premiere Pro" } },
  { icon: "app-retro-figma", label: { en: "Figma", es: "Figma" } },
  { icon: "app-retro-blender", label: { en: "Blender", es: "Blender" } },
];
const SECTION_DOCK: { icon: string; label: L; href: string }[] = [
  { icon: "foto", label: { en: "Creative World", es: "Mundo creativo" }, href: "#world" },
  { icon: "botella", label: { en: "Sticker Playground", es: "Sticker Playground" }, href: "#stickers" },
  { icon: "carpeta", label: { en: "My Creative Files", es: "Mis archivos creativos" }, href: "#files" },
  { icon: "camiseta", label: { en: "My Wardrobe", es: "Mi clóset" }, href: "#wardrobe" },
  { icon: "mail", label: { en: "Send a Message", es: "Enviar un mensaje" }, href: "#message" },
];

/* ───────────────────────── Player 01 ───────────────────────── */
function PlayerOne({ active }: { active: boolean }) {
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
  const [scatter, setScatter] = useState(0);
  // the profile "updates itself": MSN-style status and a few rotating fields
  const [live, setLive] = useState(0);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const t = setInterval(() => {
      setBusy(true);
      setTimeout(() => {
        setLive((v) => v + 1);
        setBusy(false);
      }, 900);
    }, 5200);
    return () => clearInterval(t);
  }, [reduced]);
  const rot = FIELDS.slice(1);
  const shown = [
    FIELDS[0],
    ...[0, 1, 2, 3, 4].map((k) => rot[(live * 2 + k * 3) % rot.length]),
  ];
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
              dpr={1.5}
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

      <h1 className="sr-only">EMIACHE — The Creative Network</h1>
      <FileCloud host={host} reduced={reduced} scatter={scatter} layer="back" />
      <FileCloud host={host} reduced={reduced} scatter={scatter} layer="front" />

      <Window
        className="p01-card"
        title={`${PROFILE.handle} — profile.exe`}
        icon={icon("perfil")}
        as="aside"
        labelledBy="p01-card-t"
      >
        <div className="card-top">
          <div className="card-avatar">
            <img src="/os/poses/pixel/head.png" alt="Marco Higuita" />
            <span className="game">001</span>
          </div>
          <div>
            <p className="card-user px">{t(ENTRY.user)}</p>
            <p className="card-name">{PROFILE.name}</p>
            <p className="card-handle mono">
              {PROFILE.handle} · {PROFILE.place}
            </p>
            <span className={"net-chip" + (busy ? " busy" : "")}>
              <span className="led" aria-hidden="true" />
              <span className="chip-t">{t(MSN[live % MSN.length])}</span>
            </span>
          </div>
        </div>
        <p className="card-tag game">{t(ENTRY.tagline)}</p>
        <p className="card-about">{t(ENTRY.about)}</p>
        <dl className="card-rows">
          {shown.map((f, i) => (
            <div key={i} className={busy && i > 0 ? "updating" : ""}>
              <dt>{t(f.k)}:</dt>
              <dd>{t(f.v)}</dd>
            </div>
          ))}
        </dl>
        <p className="card-upd mono">
          <span className="led" aria-hidden="true" />{" "}
          {busy
            ? t({ en: "Updating profile...", es: "Actualizando perfil..." })
            : t({
                en: "Last updated: just now",
                es: "Última actualización: ahora",
              })}
        </p>
      </Window>

      <div
        className="p01-stage-3d"
        tabIndex={0}
        aria-label={t({ en: 'EMIACHE 3D: arrows to turn, Enter to switch to ASCII', es: 'EMIACHE 3D: flechas para girar, Enter para cambiar a ASCII' })}
      >
        <div className={"p01-canvas mode-" + mode}>
          <SceneSlot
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
          <Glyph name="fish" size={12} /> {say ?? CLIP_STATUS[clip]}
        </div>
      </div>

      <Dock
        items={[
          ...TOOL_DOCK.map((d) => ({ id: d.icon, icon: d.icon, label: d.label, href: "#inventory" })),
          "sep",
          ...SECTION_DOCK.map((d) => ({ id: d.href, icon: d.icon, label: d.label, href: d.href })),
          "sep",
          ...MODES.map((m) => ({
            id: m.id,
            icon: m.icon,
            label: m.name,
            on: mode === m.id,
            act: () => changeMode(m.id, mode),
          })),
          {
            id: "pose",
            icon: "dado",
            label: { en: "Random pose", es: "Pose al azar" },
            act: () => pick(EMOTES[(n.current + 1 + Math.floor(Math.random() * (EMOTES.length - 1))) % EMOTES.length]),
          },
          {
            id: "trash",
            icon: "papelera",
            label: scatter % 2 ? { en: "Restore files", es: "Restaurar archivos" } : { en: "Empty my head", es: "Vaciar mi cabeza" },
            act: () => {
              setScatter((v) => v + 1);
              sfx(scatter % 2 ? "confirm" : "close");
            },
          },
        ]}
      />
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
}: {
  p: MotionValue<number>;
  active: boolean;
}) {
  const reduced = useReducedMotion();
  const t = useT();
  const lang = useLang();
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const [beat, setBeat] = useState(0);
  useMotionValueEvent(p, "change", (v) =>
    setBeat(Math.min(MOMENTS.length - 1, Math.floor(v * MOMENTS.length + 0.02))),
  );
  const words = MOMENTS.map((m, i) =>
    i === 0
      ? ["5 FT", "10 FT", "EMIACHE"]
      : i === MOMENTS.length - 1
        ? CLOSE_WORDS[lang]
        : (m.body?.[lang] ?? []).filter(([, h]) => h).map(([w]) => w),
  );
  let n = 0;
  const pills: Pill[] = words.slice(0, beat + 1).flatMap((ws, b) =>
    ws.map((w, k) => ({ key: `${lang}-${b}-${k}`, label: w, tone: PILL_TONES[n++ % PILL_TONES.length] })),
  ).slice(-12); // keep the pile low so it never climbs into the text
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
      <div className="bio2-scene">
        <SceneSlot fallback={<img className="about-poster" src="/os/poses/pixel/yeah.png" alt="" />}>
          <BioScene beat={beat} active={active} reduced={reduced} />
        </SceneSlot>
      </div>
      <div className="bio2-text">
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
    const top = 56 * (1 - e);
    const side = 30 * (1 - e);
    return `inset(${top}% ${side}% ${Math.max(0, 6 * (1 - e))}% ${side}% round ${10 * (1 - e)}px)`;
  });
  const aboutOpacity = useTransform(open, [0, 0.04], [0, 1]);
  const heroScale = useTransform(open, [0, 1], [1, 0.9]);
  const heroDim = useTransform(open, [0, 1], [1, 0.35]);
  const heroBlur = useTransform(open, [0, 1], ["blur(0px)", "blur(3px)"]);
  const story = useTransform(scrollYProgress, [0.3, 0.98], [0, 1], {
    clamp: true,
  });
  const [phase, setPhase] = useState<"hero" | "about">("hero");
  useMotionValueEvent(open, "change", (o) =>
    setPhase(o > 0.92 ? "about" : "hero"),
  );
  const [inView, setInView] = useState(true);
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
          style={{ scale: heroScale, opacity: heroDim, filter: heroBlur }}
        >
          <PlayerOne active={inView && phase === "hero"} />
        </motion.div>
        <motion.div
          className="about-layer"
          style={{ clipPath: clip, opacity: aboutOpacity }}
        >
          <AboutLayer p={story} active={inView && phase === "about"} />
        </motion.div>
      </div>
    </section>
  );
}
