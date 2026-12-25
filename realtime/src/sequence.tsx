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
import { localTime } from "./pace.ts";
import { AbsoluteFill, FPS, FrameProvider } from "./remotion.tsx";
import type { Run, Scene, SceneId } from "./show.ts";

const PLATFORM = "windows";
const { DeviceWorld, whipDistance } = PLATFORM_PROFILES[PLATFORM];
const WHIP_FRAMES = 33;
const FALL_FRAMES = 30;
const NEVER = 1e4;

const IDLE_GOOGLE: GoogleSearchSceneConfig = {
  startSec: NEVER,
  endSec: NEVER,
  statusTime: "",
  statusDate: "",
  batteryPercent: 0,
  domain: "google.com",
  queryText: " ",
  typingStartSec: NEVER,
  typingEndSec: NEVER + 1,
  notification: { sender: "", message: "", timeLabel: "", appearSec: NEVER },
};

const frameOf = (scene: Scene, time: number) => localTime(scene.pace, time) * FPS;

export const Sequence: React.FC<{ run: Run; time: number }> = ({ run, time }) => {
  const { finaleBackdrop } = useTheme();
  const google = run.scenes.find((scene) => scene.id === "google");
  const shown: Scene[] = run.scenes.filter((scene) => scene.id !== "google");

  const layer = (scene: Scene): React.ReactNode => {
    const next = shown[shown.indexOf(scene) + 1] as Scene | undefined;
    const frame = frameOf(scene, time);
    const leave = scene.id === "notes" && google ? google.leave : scene.leave;
    const exit = frameOf(scene, leave);
    const covered = next ? Math.max(next.settled, next.enter + 0.3) + 0.2 : Infinity;
    if (time < scene.enter || time >= covered) return null;

    switch (scene.id) {
      case "notes":
        return (
          <DeviceWorld
            notes={scene.config}
            google={google?.id === "google" ? google.config : IDLE_GOOGLE}
            exitFrame={exit}
          />
        );
      case "chat": {
        const across =
          next?.id === "music" ? ramp(frameOf(next, time), 0, WHIP_FRAMES, WHIP_ACROSS) : 0;
        return across < 1 ? (
          <MessagesWorld
            config={scene.config}
            enterFrame={0}
            exitFrame={exit}
            shiftX={-whipDistance * across}
            platform={PLATFORM}
          />
        ) : null;
      }
      case "music":
        return (
          <MusicWorld
            config={scene.config}
            shiftX={whipDistance * (1 - ramp(frame, 0, WHIP_FRAMES, WHIP_ACROSS))}
            backdrop={ramp(frame, 6, 14)}
            platform={PLATFORM}
          />
        );
      case "paper":
        return <PaperWorld config={scene.config} />;
      case "finale":
        return <FinaleWorld config={scene.config} />;
      case "youtube":
        return frame < exit + FALL_FRAMES ? (
          <BrowserWorld
            config={scene.config}
            enterFrame={0}
            exitFrame={exit}
            platform={PLATFORM}
          />
        ) : null;
      default:
        return null;
    }
  };

  const draw = (ids: SceneId[]) =>
    ids.map((id) => {
      const scene = shown.find((item) => item.id === id);
      return scene ? (
        <FrameProvider key={id} value={frameOf(scene, time)}>
          {layer(scene)}
        </FrameProvider>
      ) : null;
    });

  const stage = shown.find((scene) => scene.id === "youtube" || scene.id === "finale");
  const backdrop = !stage
    ? 0
    : stage.id === "finale"
      ? ramp(time, stage.enter, 0.15)
      : ramp(time, stage.settled - 0.1, 0.4);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000", overflow: "hidden" }}>
      {draw(["notes", "chat", "music", "paper"])}
      {backdrop > 0 ? (
        <AbsoluteFill style={{ opacity: backdrop, background: finaleBackdrop }} />
      ) : null}
      {draw(["finale", "youtube"])}
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          opacity: ramp(time, run.end - run.fade, run.fade),
        }}
      />
    </AbsoluteFill>
  );
};
