import { Player, PlayerRef } from "@remotion/player";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PortraitComposition } from "../engine/portrait/PortraitComposition";
import { LyricProjectConfig } from "../engine/types";
import {
  applyTiming,
  moveItem,
  SceneName,
  SCENE_ORDER,
  TimedItem,
  timedItems,
  Timing,
} from "../engine/wordTiming";
import { TEXT } from "./text";

type RenderState = { running: boolean; line: string; file?: string; failed?: boolean };

const post = (address: string, body: unknown) =>
  fetch(address, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });

const TAP_LEAD = 1.5;
const seconds = (value: number) => value.toFixed(2);

const withTiming = (items: TimedItem[], timing: Timing) =>
  items.map((item) => ({ ...item, time: timing[item.path] ?? item.time }));

const changesIn = (items: TimedItem[], original: TimedItem[]): Timing =>
  Object.fromEntries(
    items
      .filter(({ time }, i) => time !== original[i].time)
      .map(({ path, time }) => [path, time])
  );

export const Editor: React.FC<{
  projects: LyricProjectConfig[];
  saved: Timing;
}> = ({ projects, saved }) => {
  const [id, setId] = useState(projects[0].id);
  const base = projects.find((project) => project.id === id) ?? projects[0];
  const original = useMemo(() => timedItems(base), [base]);
  const [items, setItems] = useState(() => withTiming(original, saved));
  const [stored, setStored] = useState(saved);
  const [selected, setSelected] = useState(0);
  const [now, setNow] = useState(0);
  const [tapping, setTapping] = useState(false);
  const [notice, setNotice] = useState("");
  const [render, setRender] = useState<RenderState>();
  const player = useRef<PlayerRef>(null);
  const rows = useRef<(HTMLLIElement | null)[]>([]);

  const timing = useMemo(() => changesIn(items, original), [items, original]);
  const project = useMemo(() => applyTiming(base, timing), [base, timing]);
  const input = useMemo(() => ({ project }), [project]);
  const dirty = JSON.stringify(timing) !== JSON.stringify(stored);
  const current = items.reduce((last, { time }, i) => (time <= now ? i : last), -1);

  useEffect(() => {
    const target = player.current;
    const onFrame = () => setNow((target?.getCurrentFrame() ?? 0) / base.fps);
    target?.addEventListener("frameupdate", onFrame);
    return () => target?.removeEventListener("frameupdate", onFrame);
  }, [base]);

  const followed = tapping ? selected : current;
  useEffect(() => {
    rows.current[followed]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [followed]);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    if (dirty) window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const move = useCallback(
    (index: number, time: number) => {
      setNotice("");
      setItems((list) => moveItem(list, index, time, base.durationSec));
    },
    [base]
  );
  const playFrom = (time: number) => {
    player.current?.seekTo(Math.max(0, Math.round(time * base.fps)));
    player.current?.play();
  };
  const listen = (index: number) => {
    setTapping(false);
    setSelected(index);
    playFrom(items[index].time - 0.7);
  };

  const startTapping = () => {
    setTapping(true);
    playFrom(items[selected].time - TAP_LEAD);
  };
  const stopTapping = () => {
    setTapping(false);
    player.current?.pause();
  };
  const tap = useCallback(() => {
    move(selected, (player.current?.getCurrentFrame() ?? 0) / base.fps);
    if (selected === items.length - 1) setTapping(false);
    else setSelected(selected + 1);
  }, [base, items.length, move, selected]);

  useEffect(() => {
    if (!tapping) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Space" && !event.repeat) {
        event.preventDefault();
        tap();
      }
      if (event.code === "Escape") setTapping(false);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [tapping, tap]);

  const choose = (next: string) => {
    const chosen = projects.find((option) => option.id === next);
    if (!chosen) return;
    setItems(withTiming(timedItems(chosen), timing));
    setSelected(0);
    setTapping(false);
    setId(next);
  };

  const save = async () => {
    const answer = await post("/api/timing", timing).catch(() => null);
    if (answer?.ok) setStored(timing);
    setNotice(answer?.ok ? TEXT.saved : TEXT.notSaved);
    return Boolean(answer?.ok);
  };
  const makeVideo = async () => {
    if (!(await save())) return;
    await post("/api/render", { id: base.id });
    setRender({ running: true, line: "" });
  };

  const running = render?.running;
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(async () => {
      const answer = await fetch("/api/render").catch(() => null);
      if (answer?.ok) setRender(await answer.json());
    }, 1500);
    return () => window.clearInterval(timer);
  }, [running]);

  const groups = SCENE_ORDER.map((scene: SceneName) => ({
    scene,
    rows: items.map((item, i) => ({ item, i })).filter(({ item }) => item.scene === scene),
  }));

  return (
    <main>
      <section className="stage">
        <Player
          ref={player}
          component={PortraitComposition}
          inputProps={input}
          durationInFrames={Math.round(base.durationSec * base.fps)}
          fps={base.fps}
          compositionWidth={base.width}
          compositionHeight={base.height}
          controls
          acknowledgeRemotionLicense
          className="player"
          style={{
            width: `min(100cqw, calc(100cqh * ${base.width / base.height}))`,
          }}
        />
      </section>
      <section className="card">
        <header>
          <div>
            <h1>{base.title}</h1>
            <p>{base.artist}</p>
          </div>
          {projects.length > 1 ? (
            <select
              aria-label={TEXT.platform}
              value={id}
              onChange={(event) => choose(event.target.value)}
            >
              {projects.map((option) => (
                <option key={option.id} value={option.id}>
                  {TEXT.platforms[option.platform]}
                </option>
              ))}
            </select>
          ) : null}
        </header>
        <div className="help">
          {tapping ? TEXT.tapHelp : TEXT.help}
        </div>
        {tapping ? (
          <div className="tap">
            <button className="primary big" onPointerDown={tap}>
              {items[selected].text}
            </button>
            <button onClick={stopTapping}>{TEXT.stop}</button>
          </div>
        ) : null}
        <div className="list">
          {groups.map(({ scene, rows: list }) => (
            <section key={scene}>
              <h2>{TEXT.scenes[scene]}</h2>
              <ul>
                {list.map(({ item, i }) => (
                  <li
                    key={item.path}
                    ref={(node) => {
                      rows.current[i] = node;
                    }}
                    className={i === followed ? "now" : i === selected ? "picked" : undefined}
                  >
                    <button className="word" onClick={() => listen(i)} title={TEXT.listen}>
                      <span>{item.text}</span>
                      {item.role === "typing" ? <small>{TEXT.typing}</small> : null}
                      {item.role === "typingEnd" ? <small>{TEXT.typingEnd}</small> : null}
                      {item.time !== original[i].time ? <small>{TEXT.changed}</small> : null}
                    </button>
                    <div className="move">
                      <button
                        aria-label={`${item.text}: ${TEXT.earlier}`}
                        onClick={() => move(i, item.time - 0.05)}
                      >
                        −
                      </button>
                      <input
                        aria-label={`${item.text}: ${TEXT.time}`}
                        type="number"
                        inputMode="decimal"
                        step={0.05}
                        min={0}
                        max={base.durationSec}
                        value={seconds(item.time)}
                        onChange={(event) =>
                          Number.isFinite(event.target.valueAsNumber) &&
                          move(i, event.target.valueAsNumber)
                        }
                      />
                      <button
                        aria-label={`${item.text}: ${TEXT.later}`}
                        onClick={() => move(i, item.time + 0.05)}
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <footer>
          <p role="status">
            {render
              ? render.failed
                ? `${TEXT.failed} ${render.line}`
                : render.file
                  ? `${TEXT.done} ${render.file}`
                  : render.line || TEXT.starting
              : notice || (dirty ? TEXT.unsaved : "")}
          </p>
          <div className="actions">
            <button onClick={startTapping} disabled={tapping}>
              {TEXT.tap}
            </button>
            <button
              onClick={() => setItems(original)}
              disabled={!Object.keys(timing).length}
            >
              {TEXT.reset}
            </button>
            <button onClick={save} disabled={!dirty}>
              {TEXT.save}
            </button>
            <button className="primary" onClick={makeVideo} disabled={running}>
              {TEXT.render}
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
};
