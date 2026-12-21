import { useEffect, useRef, useState } from "react";
import { chapters, holes, hues } from "./game/holes";
import { layout, renderer, type Frame } from "./game/render";
import { simulate } from "./game/engine";
import { load, stars, store } from "./game/save";
import { activate, play } from "./game/audio";
import { AdBanner } from "./game/ads";

const paths = {
  sound: "M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3z M16 9l6 6m0-6-6 6",
  settings:
    "M10 2h4l.7 2.5 2 .9L19 4.3l2.6 3-1.4 2.2.5 2.1 2 1.5-1.2 3.7-2.7.1-1.5 1.6-.2 2.6-3.8 1-1.4-2-2.3-.3-2 1.3-3-2.5.9-2.4-.9-2.1L2 13V9.5l2.5-.7 1-2-.7-2.2 3-1.9 1.5 1.4z M15.6 12a3.6 3.6 0 1 1-7.2 0 3.6 3.6 0 1 1 7.2 0",
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.83q-1 .5-1 2 M12 17v.1",
  play: "M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z",
  pause: "M6 4h3v16H6z M15 4h3v16h-3z",
  back: "M20 12H4m7-7-7 7 7 7",
  lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4",
  star: "M12 2l3 6.4 7 1-5 5 .9 7-5.9-3.3-6 3.3 1-7-5-5 7-1z",
  next: "M5 12h14m-6-6 6 6-6 6",
};
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={["play", "star", "pause"].includes(name) ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Stars({ count }: { count: number }) {
  return (
    <span className="stars" aria-label={`${count} stars`}>
      {[1, 2, 3].map((n) => (
        <span key={n} className={n <= count ? "lit" : ""}>
          <Icon name="star" />
        </span>
      ))}
    </span>
  );
}
type Screen =
  | "home"
  | "select"
  | "play"
  | "pause"
  | "help"
  | "settings"
  | "win"
  | "chapter"
  | "finish";
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const fresh = (): Frame => ({
  flight: null,
  step: 0,
  burst: 0,
  aim: null,
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
});
const hints = [
  "Drag back to aim · Release to shoot",
  "Drag farther for more power",
  "Gravity bends the shot in Orbit Basics",
  "Slingshots give free speed around active wells",
];
export default function App() {
  const [save, setSave] = useState(load),
    [screen, setScreen] = useState<Screen>("home"),
    [tab, setTab] = useState(save.chapter),
    [power, setPower] = useState<number | null>(null),
    [notice, setNotice] = useState(""),
    [shared, setShared] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null),
    frame = useRef(fresh()),
    draw = useRef<ReturnType<typeof renderer> | null>(null),
    angle = useRef(0),
    switching = useRef(false);
  const index = save.current,
    hole = holes[index],
    group = Math.floor(index / 9),
    strokes = save.strokes,
    home = screen === "home",
    menu = home || ["select", "settings", "help"].includes(screen);
  const total = sum(save.run) - save.run[index] + strokes;
  const sound = (name: Parameters<typeof play>[0], p = 1) => {
    if (save.sound) play(name, p);
  };
  useEffect(() => store(save), [save]);
  function start(i: number, resume = false, newRun = false) {
    if (switching.current) return;
    switching.current = true;
    canvas.current!.style.opacity = "0";
    setTimeout(() => {
      frame.current = fresh();
      angle.current = 0;
      setNotice("");
      setPower(null);
      setSave((s) => ({
        ...s,
        run: newRun ? Array(36).fill(0) : s.run,
        current: i,
        pending: false,
        started: true,
        strokes: resume ? s.strokes : 0,
      }));
      setScreen("play");
      requestAnimationFrame(() => {
        canvas.current!.style.opacity = "1";
        switching.current = false;
      });
    }, 200);
  }
  function complete() {
    const run = [...save.run],
      scores = [...save.scores];
    run[index] = strokes;
    scores[index] = Math.min(scores[index] || Infinity, strokes);
    const unlocked = Math.min(35, Math.max(index + 1, save.unlocked)),
      best = run.every(Boolean)
        ? Math.min(save.best || Infinity, sum(run))
        : save.best;
    setSave({
      ...save,
      pending: true,
      run,
      scores,
      unlocked,
      chapter: Math.floor(unlocked / 9),
      best,
    });
    sound("star", stars(strokes, hole.par));
    setScreen("win");
  }
  function back() {
    if (screen === "pause") setScreen("play");
    else if (screen === "play") setScreen("pause");
    else if (menu) setScreen("home");
  }
  useEffect(() => {
    const el = canvas.current!,
      render = (draw.current ??= renderer(el)),
      state = frame.current;
    let painted = false,
      raf = 0,
      last = performance.now(),
      charge: number | null = null,
      drag: { x: number; y: number; id: number } | null = null,
      turn = 0,
      done = false;
    const active = screen === "play",
      ready = () => active && !state.flight && !switching.current;
    function aim(a: number, p: number) {
      angle.current = a;
      state.aim = { angle: a, power: Math.min(1, p) };
      setPower(Math.round(state.aim.power * 100));
      setNotice("");
    }
    function cancel() {
      state.aim = null;
      charge = null;
      drag = null;
      setPower(null);
    }
    function fire() {
      const shot = state.aim;
      cancel();
      if (!shot || shot.power < 0.035 || !ready()) return;
      state.flight = simulate(hole, shot.angle, shot.power);
      sound("launch", shot.power);
      setSave((s) => ({ ...s, strokes: s.strokes + 1 }));
    }
    function down(e: PointerEvent) {
      if (!ready() || drag || e.button !== 0) return;
      activate();
      el.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId };
      charge = null;
      aim(angle.current, 0);
    }
    function move(e: PointerEvent) {
      if (!drag || drag.id !== e.pointerId) return;
      const dx = drag.x - e.clientX,
        dy = drag.y - e.clientY;
      aim(
        Math.atan2(dy, dx) +
          (layout(el.clientWidth, el.clientHeight).vertical ? Math.PI / 2 : 0),
        Math.hypot(dx, dy) /
          Math.min(155, el.clientWidth * 0.34, el.clientHeight * 0.34),
      );
    }
    function up(e: PointerEvent) {
      if (drag?.id === e.pointerId) {
        move(e);
        fire();
      }
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && !e.repeat) back();
      if (!active) return;
      if (e.code === "KeyR" && !e.repeat) start(index);
      if (!ready() || drag) return;
      if (e.code === "Space") {
        e.preventDefault();
        activate();
        if (!e.repeat) charge = performance.now();
      }
      if (e.key.startsWith("Arrow")) {
        e.preventDefault();
        if (!e.repeat) {
          turn = ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 1;
          aim(angle.current + turn * 0.008, state.aim?.power || 1);
        }
      }
    }
    function release(e: KeyboardEvent) {
      if (e.key.startsWith("Arrow")) turn = 0;
      if (e.code === "Space" && charge !== null) {
        e.preventDefault();
        fire();
      }
    }
    function blur() {
      if (active) setScreen("pause");
    }
    function tick(now: number) {
      const dt = Math.min(0.08, (now - last) / 1000);
      last = now;
      if (active && !done) {
        if (ready() && (charge !== null || turn))
          aim(
            angle.current + turn * dt * 0.65,
            charge === null
              ? (state.aim?.power ?? 1)
              : Math.max(0.07, (now - charge) / 1050),
          );
        const f = state.flight;
        if (f) {
          const end = f.path.length - 1,
            sink = f.outcome === "sink";
          if (!state.burst) {
            state.step = Math.min(
              end,
              state.step +
                dt *
                  60 *
                  (sink && !state.reduced && end - state.step <= 18 ? 0.46 : 1),
            );
            if (state.step >= end) {
              state.burst = 0.001;
              sound(sink ? "sink" : "crash");
              if (!sink)
                setNotice(
                  {
                    orbit: "Caught in orbit",
                    lost: "Out of bounds",
                    crash: "Planet impact",
                  }[f.outcome as "orbit" | "lost" | "crash"],
                );
            }
          } else {
            state.burst += dt;
            if (state.burst > 0.62) {
              if (sink) {
                done = true;
                complete();
              } else {
                state.flight = null;
                state.step = state.burst = 0;
              }
            }
          }
        }
      }
      if (
        active ||
        !painted ||
        (!state.reduced && menu && screen === "home") ||
        el.width !==
          Math.round(el.clientWidth * Math.min(devicePixelRatio, 2)) ||
        el.height !==
          Math.round(el.clientHeight * Math.min(devicePixelRatio, 2))
      ) {
        render(now, hole, index, state, menu);
        painted = true;
      }
      raf = requestAnimationFrame(tick);
    }
    raf = requestAnimationFrame(tick);
    el.onpointerdown = down;
    el.onpointermove = move;
    el.onpointerup = up;
    el.onpointercancel = cancel;
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(raf);
      el.onpointerdown =
        el.onpointermove =
        el.onpointerup =
        el.onpointercancel =
          null;
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", blur);
      if (active) cancel();
    };
  }, [screen, index, save]);
  const finish = screen === "finish",
    from = finish ? 0 : group * 9,
    to = finish ? 36 : from + 9,
    played = save.run.slice(from, to),
    par = sum(holes.slice(from, to).map((h) => h.par)),
    earned = sum(played.map((n, i) => stars(n, holes[from + i].par)));
  const message = `I finished Orbit Golf in ${sum(save.run)} strokes with ${earned}/108 stars!`;
  const toggle = () => setSave({ ...save, sound: !save.sound });
  function next() {
    if (index % 9 === 8) setScreen(index === 35 ? "finish" : "chapter");
    else start(index + 1);
  }
  return (
    <main
      onClickCapture={(e) => {
        if ((e.target as Element).closest("button")) {
          activate();
          sound("tap");
        }
      }}
    >
      <canvas ref={canvas} aria-label="Orbit Golf playfield" />
      {(home || screen === "play") && <AdBanner />}
      {home && (
        <>
          <header>
            <div className="brand">
              <svg
                viewBox="0 0 40 40"
                width="39"
                height="39"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.8"
              >
                <circle cx="20" cy="20" r="12" />
                <ellipse
                  cx="20"
                  cy="20"
                  rx="20"
                  ry="5"
                  transform="rotate(-35 20 20)"
                />
                <circle cx="31" cy="7" r="2.7" fill="currentColor" />
              </svg>
              Nightforge
            </div>
            <div className="row">
              <button
                aria-label={save.sound ? "Mute" : "Unmute"}
                onClick={toggle}
              >
                <Icon name={save.sound ? "sound" : "mute"} />
              </button>
              <button
                aria-label="Settings"
                onClick={() => setScreen("settings")}
              >
                <Icon name="settings" />
              </button>
            </div>
          </header>
          <div className="title">
            <h1>
              ORBIT
              <br />
              <span>GOLF</span>
            </h1>
            <div className="actions">
              <button
                className="primary launch"
                onClick={() =>
                  save.pending
                    ? setScreen("win")
                    : start(index, save.started, !save.started)
                }
              >
                <Icon name="play" />
                {save.started ? "Continue" : save.best ? "Play Again" : "Play"}
              </button>
              <div className="row">
                <button
                  onClick={() => {
                    setTab(save.chapter);
                    setScreen("select");
                  }}
                >
                  <Icon name="grid" />
                  Hole Select
                </button>
                <button onClick={() => setScreen("help")}>
                  <Icon name="help" />
                  How to Play
                </button>
              </div>
            </div>
          </div>
          <footer>
            <i />
            {save.started || save.best
              ? `${sum(save.scores.map((n, i) => stars(n, holes[i].par)))} / 108 STARS`
              : "36 HOLES"}
            <b />4 CHAPTERS
            <i />
          </footer>
        </>
      )}
      {screen === "play" && (
        <>
          <div className="hud">
            <div>
              <small>Hole {String(index + 1).padStart(2, "0")} / 36</small>
              <strong>{hole.name}</strong>
            </div>
            <div className="stats">
              <span>
                Par <b>{hole.par}</b>
              </span>
              <span>
                Strokes <b>{strokes}</b>
              </span>
              <span>
                Total <b>{total}</b>
              </span>
              <Stars count={stars(Math.max(1, strokes), hole.par)} />
            </div>
            <button aria-label="Pause" onClick={back}>
              <Icon name="pause" />
            </button>
          </div>
          <div className="hint">
            {power !== null
              ? `Power · ${power}%`
              : notice || hints[index] || chapters[group]}
          </div>
        </>
      )}
      {!home && screen !== "play" && (
        <section>
          <article className={screen === "select" ? "wide" : ""}>
            {menu && (
              <button className="back" aria-label="Back" onClick={back}>
                <Icon name="back" />
              </button>
            )}
            {screen === "select" && (
              <>
                <h2>Hole Select</h2>
                <div className="tabs">
                  {chapters.map((ch, i) => (
                    <button
                      key={ch}
                      aria-label={ch}
                      aria-pressed={tab === i}
                      onClick={() => setTab(i)}
                    >
                      {i + 1}
                    </button>
                  ))}
                </div>
                <small style={{ color: `hsl(${hues[tab]},100%,82%)` }}>
                  {chapters[tab]}
                </small>
                <div className="grid">
                  {holes.map(
                    (h, i) =>
                      Math.floor(i / 9) === tab && (
                        <button
                          key={i}
                          disabled={i > save.unlocked}
                          onClick={() => start(i)}
                          aria-label={`Hole ${i + 1}: ${h.name}`}
                        >
                          {i + 1}
                          {i > save.unlocked ? (
                            <Icon name="lock" />
                          ) : (
                            <Stars count={stars(save.scores[i], h.par)} />
                          )}
                        </button>
                      ),
                  )}
                </div>
              </>
            )}
            {screen === "settings" && (
              <>
                <h2>Settings</h2>
                <button onClick={toggle}>
                  <Icon name={save.sound ? "sound" : "mute"} />
                  Sound: {save.sound ? "On" : "Off"}
                </button>
                <p>Motion follows your device preferences.</p>
                <small>Best course · {save.best || "—"} strokes</small>
              </>
            )}
            {screen === "help" && (
              <>
                <h2>How to Play</h2>
                <p>
                  Drag anywhere, opposite the direction you want to shoot. Pull
                  farther for more power. Release to launch.
                </p>
                <p>
                  Aim for the mint ring. Gravity around marked planets bends
                  your path. Impacts, escapes and stalled orbits cost a stroke.
                </p>
                <p>Beat par for 3 stars, match it for 2, or finish for 1.</p>
                <p>
                  Arrows aim · Hold Space to charge, release to fire · R
                  restarts · Esc pauses
                </p>
                <button className="primary" onClick={back}>
                  Got it
                </button>
              </>
            )}
            {screen === "pause" && (
              <>
                <small>
                  Hole {index + 1} · {hole.name}
                </small>
                <h2>Paused</h2>
                <button className="primary" onClick={back}>
                  Resume
                </button>
                <button onClick={() => start(index)}>Restart Hole</button>
                <button onClick={() => setScreen("home")}>Quit to Menu</button>
              </>
            )}
            {screen === "win" && (
              <>
                <small>
                  Hole {index + 1} · {hole.name}
                </small>
                <h2>{strokes === 1 ? "Hole in One!" : "Hole Complete"}</h2>
                <div className="big">
                  <Stars count={stars(strokes, hole.par)} />
                </div>
                <p>
                  {strokes} {strokes === 1 ? "stroke" : "strokes"} · Par{" "}
                  {hole.par}
                </p>
                <button className="primary" onClick={next}>
                  {index % 9 === 8 ? "Results" : "Next Hole"}
                  <Icon name="next" />
                </button>
                <button onClick={() => start(index)}>Replay Hole</button>
              </>
            )}
            {(finish || screen === "chapter") && (
              <>
                <small>{finish ? "Orbit Golf" : chapters[group]}</small>
                <h2>{finish ? "Course" : "Chapter"} Complete</h2>
                <p>
                  {sum(played)} strokes · Par {par}
                  <br />
                  {earned} / {played.length * 3} stars
                </p>
                {finish ? (
                  <>
                    <button
                      className="primary"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(message);
                          setShared("Copied!");
                        } catch {
                          setShared(message);
                        }
                      }}
                    >
                      Share Result
                    </button>
                    {shared && <p className="copy">{shared}</p>}
                  </>
                ) : (
                  <button className="primary" onClick={() => start(index + 1)}>
                    Next Chapter
                  </button>
                )}
                <button
                  onClick={() => {
                    setSave({
                      ...save,
                      pending: false,
                      current: finish ? 0 : index + 1,
                      strokes: 0,
                      started: !finish,
                    });
                    setScreen("home");
                  }}
                >
                  Main Menu
                </button>
              </>
            )}
          </article>
        </section>
      )}
    </main>
  );
}
