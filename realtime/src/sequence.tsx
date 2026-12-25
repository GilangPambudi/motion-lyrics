import React from "react";
import { BrowserWorld } from "../../src/engine/portrait/BrowserWorld";
import { FinaleWorld } from "../../src/engine/portrait/FinaleWorld";
import { MessagesWorld } from "../../src/engine/portrait/MessagesWorld";
import { ramp, WHIP_ACROSS } from "../../src/engine/portrait/motion";
import { MusicWorld } from "../../src/engine/portrait/MusicWorld";
import { PaperWorld } from "../../src/engine/portrait/PaperWorld";
import { PLATFORM_PROFILES } from "../../src/engine/portrait/platforms";
import { useTheme } from "../../src/engine/portrait/theme";
import type { GoogleSearchSceneConfig } from "../../src/engine/types";
import { AbsoluteFill, FPS, useCurrentFrame } from "./remotion.tsx";
import type { Run, Scene, SceneId } from "./show.ts";

const PLATFORM = "windows";
const { DeviceWorld, whipDistance } = PLATFORM_PROFILES[PLATFORM];

const idleGoogle = (tail: number): GoogleSearchSceneConfig => ({
  startSec: tail,
  endSec: tail + 1,
  statusTime: "",
  statusDate: "",
  batteryPercent: 0,
  domain: "google.com",
  queryText: " ",
  typingStartSec: tail + 10,
  typingEndSec: tail + 11,
  notification: { sender: "", message: "", timeLabel: "", appearSec: tail + 12 },
});

export const Sequence: React.FC<{ run: Run }> = ({ run }) => {
  const frame = useCurrentFrame();
  const { finaleBackdrop } = useTheme();
  const tail = run.tail * FPS;
  const google = run.scenes.find((scene) => scene.id === "google");
  const shown: Scene[] = run.scenes.filter((scene) => scene.id !== "google");
  const nextOf = (scene: Scene) => shown[shown.indexOf(scene) + 1];

  const layer = (scene: Scene): React.ReactNode => {
    const start = scene.start * FPS;
    const following = nextOf(scene);
    const next = following ? following.start * FPS : tail;
    const covered = following?.id === "youtube" ? next + 45 : next;

    switch (scene.id) {
      case "notes":
        return frame < next ? (
          <DeviceWorld
            notes={scene.config}
            google={google?.id === "google" ? google.config : idleGoogle(run.tail)}
            exitFrame={next - 15}
          />
        ) : null;
      case "chat": {
        const whip = next - 21;
        const toMusic = following?.id === "music";
        const until = toMusic ? whip + 33 : covered;
        return frame >= start - 10 && frame < until ? (
          <MessagesWorld
            config={scene.config}
            enterFrame={start - 10}
            exitFrame={whip}
            shiftX={toMusic ? -whipDistance * ramp(frame, whip, 33, WHIP_ACROSS) : 0}
            platform={PLATFORM}
          />
        ) : null;
      }
      case "music": {
        const whip = start - 21;
        return frame >= whip && frame < covered ? (
          <MusicWorld
            config={scene.config}
            shiftX={whipDistance * (1 - ramp(frame, whip, 33, WHIP_ACROSS))}
            backdrop={ramp(frame, whip + 9, 18)}
            platform={PLATFORM}
          />
        ) : null;
      }
      case "paper":
        return frame >= start && frame < next + 10 ? <PaperWorld config={scene.config} /> : null;
      case "finale":
        return frame >= start - 6 ? <FinaleWorld config={scene.config} /> : null;
      case "youtube":
        return frame >= start - 19 && frame < next + 15 ? (
          <BrowserWorld
            config={scene.config}
            enterFrame={start - 19}
            exitFrame={next - 16}
            platform={PLATFORM}
          />
        ) : null;
      default:
        return null;
    }
  };

  const stage = shown.find((scene) => scene.id === "youtube" || scene.id === "finale");
  const stageStart = stage ? stage.start * FPS + (stage.id === "youtube" ? 4 : -10) : Infinity;
  const end = (run.end - run.start) * FPS;
  const draw = (ids: SceneId[]) =>
    ids.map((id) => {
      const scene = shown.find((item) => item.id === id);
      return scene ? <React.Fragment key={id}>{layer(scene)}</React.Fragment> : null;
    });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {draw(["notes", "chat", "music", "paper"])}
      {stage && frame >= stageStart ? (
        <AbsoluteFill
          style={{ opacity: ramp(frame, stageStart, 30), background: finaleBackdrop }}
        />
      ) : null}
      {draw(["finale", "youtube"])}
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          opacity: ramp(frame, end - run.fade * FPS, run.fade * FPS),
        }}
      />
    </AbsoluteFill>
  );
};
