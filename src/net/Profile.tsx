import { lazy, useCallback, useEffect, useRef, useState } from "react";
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
import { HeroAmbient } from "./Ambient";
import { icon, Window } from "./Window";

const PlayerScene = lazy(() => import("../three/PlayerScene"));
const BioScene = lazy(() => import("../three/BioScene"));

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
const POSE_THUMB: Record<string, string> = {
  Saludo: "hola",
  "Player Select": "select",
  Floss: "floss",
  Dab: "dab",
  "Spin 360": "spin",
  "Take the L": "take-the-l",
};
const MODES: { id: RenderMode; label: string }[] = [
  { id: "3d", label: "3D" },
  { id: "ascii", label: "ASCII" },
  { id: "wire", label: "WIRE" },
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
  const deg = Math.round(((((yaw * 180) / Math.PI) % 360) + 360) % 360);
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
        <div className="p01-grid" />
        {mode === "ascii" && (
          <AsciiField
            className="p01-asciibg"
            color="#d7ff3a"
            opacity={0.22}
            reduced={reduced}
          />
        )}
        <div className="dither p01-dither" />
      </div>

      <h1 className="sr-only">EMIACHE — The Creative Network</h1>
      <HeroAmbient host={host} mode={mode} reduced={reduced} />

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
        <div className="p01-turn" role="group" aria-label={t({ en: 'Turntable', es: 'Plataforma giratoria' })}>
          <button
            className="key"
            onClick={() => turn(-1)}
            aria-label={t({ en: 'Turn left', es: 'Girar a la izquierda' })}
          >
            <Glyph name="left" size={12} />
          </button>
          <output className="mono">{String(deg).padStart(3, "0")}°</output>
          <button
            className="key"
            onClick={() => setYaw(0)}
            aria-label={t({ en: 'Back to front', es: 'Volver al frente' })}
          >
            <Glyph name="rotate" size={12} />
          </button>
          <button
            className="key"
            onClick={() => turn(1)}
            aria-label={t({ en: 'Turn right', es: 'Girar a la derecha' })}
          >
            <Glyph name="right" size={12} />
          </button>
        </div>
      </div>

      <div className="p01-side">
        <Window title="render_mode.cfg" icon={icon("cubo-3d")} tone="lime">
          <div className="modes" role="radiogroup" aria-label={t({ en: 'Render mode', es: 'Modo de render' })}>
            {MODES.map((m) => (
              <button
                key={m.id}
                role="radio"
                className="key"
                aria-checked={mode === m.id}
                aria-pressed={mode === m.id}
                onClick={() => changeMode(m.id, mode)}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="hint mono">
            <Glyph name="play" size={9} /> Click the player: Human.exe / ASCII
          </p>
        </Window>
        <Window title="emotes" icon={icon("control")} sunken>
          <ul className="emotes">
            {EMOTES.map((e) => (
              <li key={e}>
                <button aria-pressed={clip === e} onClick={() => pick(e)}>
                  <img src={`/os/poses/pixel/${POSE_THUMB[e]}.png`} alt="" />
                  <span className="px">{e}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="emote-foot px">
            <Glyph name="left" size={9} /> Elige una pose{" "}
            <Glyph name="right" size={9} />
          </p>
        </Window>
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
/** where each discipline chip floats, and whether it passes in front of the character */
const CHIP_AT = [
  [52, 14, 0],
  [78, 22, 1],
  [60, 74, 1],
  [88, 58, 0],
  [70, 40, 1],
  [94, 30, 0],
  [56, 88, 0],
  [82, 84, 1],
] as const;

function Moment({
  m,
  i,
  p,
  reduced,
  layer,
}: {
  m: (typeof MOMENTS)[number];
  i: number;
  p: MotionValue<number>;
  reduced: boolean;
  layer: "back" | "front";
}) {
  const t = useT();
  const lang = useLang();
  const span = 1 / MOMENTS.length;
  const a = i * span;
  const last = i === MOMENTS.length - 1;
  const inA = a + 0.012,
    inB = a + 0.07;
  const outA = a + span - 0.07,
    outB = a + span - 0.012;
  const opacity = useTransform(
    p,
    [inA, inB, outA, outB],
    [i === 0 ? 1 : 0, 1, 1, last ? 1 : 0],
  );
  const y = useTransform(
    p,
    [inA, inB, outA, outB],
    [i === 0 ? "0vh" : "5vh", "0vh", "0vh", last ? "0vh" : "-5vh"],
  );
  const local = useTransform(p, [a, a + span], [0, 1], { clamp: true });
  // masks: big words are revealed by a sweeping inset as the moment plays
  const mask = useTransform(
    local,
    [0.02, 0.4],
    ["inset(0 100% 0 0)", "inset(0 0% 0 0)"],
  );
  const big = useTransform(local, [0, 1], [0.9, 1.12]);
  const drift = useTransform(local, [0, 1], ["6%", "-10%"]);
  const vis = useTransform(opacity, (o) => (o < 0.01 ? "hidden" : "visible"));
  const [on, setOn] = useState(false);
  useMotionValueEvent(p, "change", (v) =>
    setOn(v >= a - 0.02 && v < a + span + 0.01),
  );
  const body = m.body?.[lang];
  const head = m.head?.[lang];
  const hot = body?.filter(([, h]) => h).map(([w]) => w) ?? [];
  const st = (s: object) => (reduced ? undefined : s);
  return (
    <motion.div
      className={`beat b-${m.id} ${layer}` + (on ? " on" : "")}
      style={st({ opacity, visibility: vis })}
      aria-hidden={layer === "back" || undefined}
    >
      {/* behind the character */}
      {layer === "back" && (
        <div className="beat-back">
          {m.id === "height" && (
            <motion.span
              className="bb-5ft"
              style={st({ clipPath: mask, scale: big })}
            >
              5 FT
            </motion.span>
          )}
          {m.id === "intro" && (
            <motion.span className="bb-roles" style={st({ x: drift })}>
              {hot.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </motion.span>
          )}
          {m.id === "disciplines" &&
            hot.map((w, k) =>
              CHIP_AT[k] && !CHIP_AT[k][2] ? (
                <span
                  key={w}
                  className="chip-f"
                  style={{
                    left: CHIP_AT[k][0] + "%",
                    top: CHIP_AT[k][1] + "%",
                    ["--k" as string]: k,
                  }}
                >
                  {w}
                </span>
              ) : null,
            )}
          {m.id === "close" && (
            <motion.span className="bb-none" style={st({ clipPath: mask })}>
              {lang === "es" ? "NINGUNO ES DEFINITIVO" : "NONE IS FINAL"}
            </motion.span>
          )}
        </div>
      )}
      {/* in front of the character */}
      {layer === "front" && (
        <>
          <motion.div className="beat-front" style={st({ y })}>
            {m.pre && <p className="m-pre">{t(m.pre)}</p>}
            {m.id === "height" && head && (
              <h2 className="m-height">
                <span className="ft5">{head[0]}</span>
                <motion.span className="ft10" style={st({ scale: big })}>
                  {head[1]}
                </motion.span>
              </h2>
            )}
            {body && (
              <p className="m-body">
                {body.map(([w, h], k) =>
                  h ? (
                    <mark key={k} style={{ transitionDelay: `${k * 45}ms` }}>
                      {w}
                    </mark>
                  ) : (
                    <span key={k}>{w}</span>
                  ),
                )}
              </p>
            )}
            {m.id === "close" && head && <h2 className="m-close">{head[0]}</h2>}
          </motion.div>
          <div className="beat-over" aria-hidden="true">
            {m.id === "height" && (
              <span className="ruler">
                {Array.from({ length: 11 }, (_, k) => (
                  <i key={k} data-ft={k} />
                ))}
              </span>
            )}
            {m.id === "height" && (
              <motion.span className="bb-10ft" style={st({ clipPath: mask })}>
                10 FT
              </motion.span>
            )}
            {m.id === "disciplines" &&
              hot.map((w, k) =>
                CHIP_AT[k] && CHIP_AT[k][2] ? (
                  <span
                    key={w}
                    className="chip-f front"
                    style={{
                      left: CHIP_AT[k][0] + "%",
                      top: CHIP_AT[k][1] + "%",
                      ["--k" as string]: k,
                    }}
                  >
                    {w}
                  </span>
                ) : null,
              )}
            {m.id === "intro" && <pre className="bb-ascii">{ASCII_WAVE}</pre>}
          </div>
        </>
      )}
    </motion.div>
  );
}

const ASCII_WAVE = String.raw`   _O/
     \
     /\_
     \  \
     /   `;

function AboutLayer({
  p,
  active,
}: {
  p: MotionValue<number>;
  active: boolean;
}) {
  const reduced = useReducedMotion();
  const t = useT();
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  const [beat, setBeat] = useState(0);
  useMotionValueEvent(p, "change", (v) =>
    setBeat(
      Math.min(MOMENTS.length - 1, Math.floor(v * MOMENTS.length + 0.02)),
    ),
  );
  return (
    <div className="about-win" id="about-me">
      <div className="win-title about-title">
        <img className="ico" src={icon("lapiz")} alt="" />
        <span className="t">My Profile — about_me.txt</span>
        <span className="px about-beat">
          {String(beat + 1).padStart(2, "0")}/
          {String(MOMENTS.length).padStart(2, "0")}
        </span>
        <span className="mono about-meter" aria-hidden="true">
          <motion.i style={{ width: bar }} />
        </span>
      </div>
      <div className={"bio-stage beat-" + beat}>
        <AsciiField
          className="about-ascii"
          color="#7f8cff"
          opacity={0.22}
          reduced={reduced}
        />
        <div className="bio-layer bio-back">
          {MOMENTS.map((m, i) => (
            <Moment
              key={m.id}
              m={m}
              i={i}
              p={p}
              reduced={reduced}
              layer="back"
            />
          ))}
        </div>
        <div className="bio-scene">
          <SceneSlot
            fallback={
              <img
                className="about-poster"
                src="/os/poses/pixel/yeah.png"
                alt=""
              />
            }
          >
            <BioScene beat={beat} active={active} reduced={reduced} />
          </SceneSlot>
        </div>
        <div className="bio-layer bio-front">
          {MOMENTS.map((m, i) => (
            <Moment
              key={m.id}
              m={m}
              i={i}
              p={p}
              reduced={reduced}
              layer="front"
            />
          ))}
        </div>
        <p className="sr-only">{t(BIO)}</p>
      </div>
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
