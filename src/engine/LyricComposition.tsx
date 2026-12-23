import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "./CameraRig";
import { EASE_EXPO_OUT, EASE_WHIP } from "./easing";
import { UI_FONT_FAMILY } from "./fonts";
import {
  DesktopNotificationBanner,
  GoogleSearchScene,
} from "./scenes/GoogleSearchScene";
import { IMessageScene } from "./scenes/IMessageScene";
import { KineticFinaleScene } from "./scenes/KineticFinaleScene";
import { MusicPlayerScene } from "./scenes/MusicPlayerScene";
import { NotebookPaperScene } from "./scenes/NotebookPaperScene";
import { NotesScene } from "./scenes/NotesScene";
import { WaterDesktop } from "./scenes/WaterDesktop";
import { YouTubeScene } from "./scenes/YouTubeScene";
import {
  clamp01,
  progressBetween,
  secToFrame,
  whipBlurAmount,
} from "./timing";
import { FadeToBlackOverlay } from "./TransitionOverlay";
import { LyricCompositionProps, PlatformStyle } from "./types";

export const LyricComposition: React.FC<LyricCompositionProps> = ({
  project,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;
  const resolvedPlatform: PlatformStyle =
    project.platform ?? (isPortrait ? "ios" : "macos");
  const isIOS = resolvedPlatform === "ios";
  const { scenes } = project;

  const notesExitStartFrame = secToFrame(
    scenes.notes.transitionOutSec ?? scenes.notes.endSec - 0.45,
    fps
  );

  const googleMountFrame = secToFrame(scenes.google.startSec - 0.25, fps);
  const googleStartFrame = secToFrame(scenes.google.startSec, fps);
  const googleExitStartFrame = secToFrame(
    scenes.google.transitionOutSec ?? scenes.google.endSec - 0.3,
    fps
  );
  const googleEndFrame = secToFrame(scenes.google.endSec, fps);

  const notifAppearFrame = secToFrame(scenes.google.notification.appearSec, fps);
  const notifFocusEndFrame = notifAppearFrame + secToFrame(0.38, fps);

  const imessageExitStartFrame = secToFrame(
    scenes.imessage.transitionOutSec ?? scenes.imessage.endSec - 0.35,
    fps
  );
  const imessageEndFrame = secToFrame(scenes.imessage.endSec, fps);

  const musicEndFrame = secToFrame(scenes.musicPlayer.endSec, fps);

  const notebookStartFrame = secToFrame(scenes.notebook.startSec, fps);
  const notebookExitStartFrame = secToFrame(
    scenes.notebook.transitionOutSec ?? scenes.notebook.endSec - 0.35,
    fps
  );
  const notebookEndFrame = secToFrame(scenes.notebook.endSec, fps);

  const youtubeExitStartFrame = secToFrame(
    scenes.youtube.transitionOutSec ?? scenes.youtube.endSec - 0.35,
    fps
  );
  const youtubeEndFrame = secToFrame(scenes.youtube.endSec, fps);

  const fadeStartFrame = secToFrame(scenes.finale.visualFadeOutStartSec, fps);
  const fadeEndFrame = secToFrame(scenes.finale.visualFadeOutEndSec, fps);

  const waterWhipOutProgress = progressBetween(
    frame,
    googleExitStartFrame,
    googleEndFrame
  );
  const waterWhipOutEased = progressBetween(
    frame,
    googleExitStartFrame,
    googleEndFrame,
    EASE_WHIP
  );
  const showLilies = frame >= notesExitStartFrame;
  const useGoogleStatus = frame >= googleStartFrame;

  const holdEndFrame = secToFrame(0.16, fps);
  const notesMacroEndFrame = secToFrame(0.68, fps);
  const zoomOutStartFrame = notesExitStartFrame - secToFrame(0.1, fps);
  const zoomOutEndFrame = googleStartFrame + secToFrame(0.15, fps);
  const googleMacroEndFrame = secToFrame(5.35, fps);

  const notifFocusP = progressBetween(
    frame,
    notifAppearFrame,
    notifFocusEndFrame,
    EASE_EXPO_OUT
  );

  let camScale = 1.0;
  let camX = 0;
  let camY = 0;
  let camRotateZ = 0;

  if (frame <= holdEndFrame) {
    camScale = 1.0;
    camX = 0;
    camY = 0;
    camRotateZ = 0;
  } else if (frame <= notesMacroEndFrame) {
    const p = progressBetween(frame, holdEndFrame, notesMacroEndFrame, EASE_EXPO_OUT);
    camScale = interpolate(p, [0, 1], [1.0, isIOS ? 1.56 : 2.15]);
    camX = interpolate(p, [0, 1], [0, isIOS ? 112 : 450]);
    camY = interpolate(p, [0, 1], [0, isIOS ? 285 : 210]);
    camRotateZ = interpolate(p, [0, 1], [0, isIOS ? 1.2 : 1.4]);
  } else if (frame <= zoomOutStartFrame) {
    const p = progressBetween(frame, notesMacroEndFrame, zoomOutStartFrame);
    camScale = interpolate(p, [0, 1], isIOS ? [1.56, 1.62] : [2.15, 2.28]);
    camX = interpolate(p, [0, 1], isIOS ? [112, 130] : [450, 390]);
    camY = interpolate(p, [0, 1], isIOS ? [285, 115] : [210, 50]);
    camRotateZ = interpolate(p, [0, 1], isIOS ? [1.2, -2.4] : [1.4, -2.8]);
  } else if (frame <= zoomOutEndFrame) {
    const p = progressBetween(frame, zoomOutStartFrame, zoomOutEndFrame, EASE_EXPO_OUT);
    camScale = interpolate(p, [0, 1], [isIOS ? 1.62 : 2.28, 1.0]);
    camX = interpolate(p, [0, 1], [isIOS ? 130 : 390, 0]);
    camY = interpolate(p, [0, 1], [isIOS ? 115 : 50, 0]);
    camRotateZ = interpolate(p, [0, 1], [isIOS ? -2.4 : -2.8, 0]);
  } else if (frame <= googleMacroEndFrame) {
    const p = progressBetween(frame, zoomOutEndFrame, googleMacroEndFrame, EASE_EXPO_OUT);
    camScale = interpolate(p, [0, 1], [1.0, isIOS ? 1.66 : 1.98]);
    camX = interpolate(p, [0, 1], [0, isIOS ? -110 : -210]);
    camY = interpolate(p, [0, 1], [0, isIOS ? -10 : -40]);
    camRotateZ = interpolate(p, [0, 1], [0, isIOS ? -2.6 : -2.8]);
  } else if (frame <= notifAppearFrame) {
    const p = progressBetween(frame, googleMacroEndFrame, notifAppearFrame);
    camScale = interpolate(p, [0, 1], isIOS ? [1.66, 1.74] : [1.98, 2.08]);
    camX = interpolate(p, [0, 1], isIOS ? [-110, -205] : [-210, -290]);
    camY = interpolate(p, [0, 1], isIOS ? [-10, -30] : [-40, -60]);
    camRotateZ = isIOS ? -2.6 : -2.8;
  } else {
    camScale = interpolate(notifFocusP, [0, 1], isIOS ? [1.74, 1.88] : [2.08, 2.42]);
    camX = interpolate(notifFocusP, [0, 1], isIOS ? [-205, 58] : [-290, -72]);
    camY = interpolate(notifFocusP, [0, 1], isIOS ? [-30, 810] : [-60, 570]);
    camRotateZ = interpolate(notifFocusP, [0, 1], isIOS ? [-2.6, -3.0] : [-2.8, -3.1]);
  }

  const whipY = -height * 1.05 * waterWhipOutEased;
  const camBlurY = whipBlurAmount(waterWhipOutProgress, 28);

  const audioVolume = (f: number): number => {
    if (
      project.audioFadeOutStartSec === undefined ||
      project.audioFadeOutEndSec === undefined
    ) {
      return 1;
    }
    const fadeStart = secToFrame(project.audioFadeOutStartSec, fps);
    const fadeEnd = secToFrame(project.audioFadeOutEndSec, fps);
    if (f <= fadeStart) {
      return 1;
    }
    if (f >= fadeEnd || fadeEnd <= fadeStart) {
      return 0;
    }
    return 1 - clamp01((f - fadeStart) / (fadeEnd - fadeStart));
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        fontFamily: UI_FONT_FAMILY,
      }}
    >
      <Audio src={staticFile(project.audioSrc)} volume={audioVolume} />

      {frame >= imessageExitStartFrame &&
      frame < notebookStartFrame &&
      frame <= musicEndFrame ? (
        <MusicPlayerScene
          config={scenes.musicPlayer}
          platform={project.platform}
          glass={project.glass}
        />
      ) : null}

      {frame >= googleExitStartFrame && frame <= imessageEndFrame ? (
        <IMessageScene
          config={scenes.imessage}
          platform={project.platform}
          glass={project.glass}
        />
      ) : null}

      {frame >= notebookStartFrame && frame <= notebookEndFrame ? (
        <NotebookPaperScene config={scenes.notebook} />
      ) : null}

      {frame >= notebookExitStartFrame && frame <= youtubeEndFrame ? (
        <YouTubeScene
          config={scenes.youtube}
          platform={project.platform}
          glass={project.glass}
        />
      ) : null}

      {frame >= youtubeExitStartFrame ? (
        <KineticFinaleScene config={scenes.finale} />
      ) : null}

      {frame <= googleEndFrame ? (
        <CameraRig
          perspective={1400}
          x={camX}
          y={camY + whipY}
          scale={camScale}
          rotateZ={camRotateZ}
          blurY={camBlurY}
        >
          <AbsoluteFill
            style={{
              filter:
                notifFocusP > 0.01
                  ? `blur(${(notifFocusP * 4.2).toFixed(2)}px) brightness(${(1 - notifFocusP * 0.26).toFixed(3)})`
                  : undefined,
            }}
          >
            <WaterDesktop
              statusTime={
                useGoogleStatus
                  ? scenes.google.statusTime
                  : scenes.notes.statusTime
              }
              statusDate={
                useGoogleStatus
                  ? scenes.google.statusDate
                  : scenes.notes.statusDate
              }
              batteryPercent={
                useGoogleStatus
                  ? scenes.google.batteryPercent
                  : scenes.notes.batteryPercent
              }
              activeAppName={useGoogleStatus ? "Safari" : "Notes"}
              whipOutProgress={waterWhipOutProgress}
              showLilies={showLilies}
              platform={project.platform}
              iconStyle={project.iconStyle}
              glass={project.glass}
              externalCamera={true}
            />

            <NotesScene
              config={scenes.notes}
              platform={project.platform}
              iconStyle={project.iconStyle}
              glass={project.glass}
              externalCamera={true}
              keepPlantedLeft={true}
            />

            {frame >= googleMountFrame ? (
              <GoogleSearchScene
                config={scenes.google}
                platform={project.platform}
                iconStyle={project.iconStyle}
                glass={project.glass}
                externalCamera={true}
                renderNotification={false}
              />
            ) : null}
          </AbsoluteFill>

          {frame >= googleMountFrame ? (
            <DesktopNotificationBanner
              config={scenes.google}
              platform={project.platform}
              iconStyle={project.iconStyle}
              glass={project.glass}
            />
          ) : null}
        </CameraRig>
      ) : null}

      {project.watermark ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: isPortrait ? 120 : 48,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <span
            style={{
              fontFamily: UI_FONT_FAMILY,
              fontWeight: 500,
              fontSize: isPortrait ? 20 : 18,
              color: "rgba(255, 255, 255, 0.45)",
              letterSpacing: "0.02em",
            }}
          >
            {project.watermark}
          </span>
        </div>
      ) : null}

      <FadeToBlackOverlay
        frame={frame}
        startFrame={fadeStartFrame}
        endFrame={fadeEndFrame}
      />
    </AbsoluteFill>
  );
};
