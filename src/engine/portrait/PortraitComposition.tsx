import React from "react";
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { LyricCompositionProps, LyricProjectConfig } from "../types";
import { BrowserWorld } from "./BrowserWorld";
import { FinaleWorld } from "./FinaleWorld";
import { MessagesWorld } from "./MessagesWorld";
import { ramp, WHIP_ACROSS } from "./motion";
import { MusicWorld } from "./MusicWorld";
import { PaperWorld } from "./PaperWorld";
import { PLATFORM_PROFILES } from "./platforms";
import { ShutterBlur } from "./ShutterBlur";
import { DEFAULT_THEME, ThemeContext, useTheme } from "./theme";
import { YouTubeWorld } from "./YouTubeWorld";

const anchors = ({ scenes, platform }: LyricProjectConfig, fps: number) => {
  const desktop = PLATFORM_PROFILES[platform].formFactor === "desktop";
  const appSwitch = desktop
    ? scenes.google.typingStartSec * fps - 14
    : (scenes.notes.transitionOutSec ?? scenes.notes.endSec - 0.45) * fps;
  const alert = scenes.google.notification.appearSec * fps;
  const messages = scenes.imessage.startSec * fps;
  const music = scenes.musicPlayer.startSec * fps;
  const paper = scenes.notebook.startSec * fps;
  const youtube = scenes.youtube.startSec * fps;
  const pull = scenes.youtube.zoomOutStartSec * fps;
  const finale = scenes.finale.startSec * fps;
  const flip = scenes.finale.flipStartSec * fps;
  return { appSwitch, alert, messages, music, paper, youtube, pull, finale, flip };
};

const World: React.FC<LyricCompositionProps> = ({ project }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { scenes, platform } = project;
  const { finaleBackdrop } = useTheme();
  const { messages, music, paper, youtube, finale } = anchors(project, fps);
  const profile = PLATFORM_PROFILES[platform];
  const desktop = profile.formFactor === "desktop";
  const DeviceWorld = profile.DeviceWorld;
  const whipDistance = profile.whipDistance;
  const nowPlaying = profile.passNowPlaying
    ? {
        coverSrc: scenes.musicPlayer.albumCoverSrc,
        title: scenes.musicPlayer.title,
        accentColor: scenes.musicPlayer.albumAccentColor,
      }
    : undefined;

  const phoneExit = messages - 15;
  const messagesEnter = messages - 10;
  const whip = music - 21;
  const across = ramp(frame, whip, 33, WHIP_ACROSS);
  const youtubeEnter = youtube - 19;
  const youtubeExit = finale - 16;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {frame < messagesEnter + 10 ? (
        <DeviceWorld
          notes={scenes.notes}
          google={scenes.google}
          iconStyle={project.iconStyle}
          exitFrame={phoneExit}
          nowPlaying={nowPlaying}
        />
      ) : null}
      {frame >= messagesEnter && frame < whip + 33 ? (
        <MessagesWorld
          config={scenes.imessage}
          enterFrame={messagesEnter}
          exitFrame={whip}
          shiftX={-whipDistance * across}
          platform={platform}
        />
      ) : null}
      {frame >= whip && frame < paper ? (
        <MusicWorld
          config={scenes.musicPlayer}
          shiftX={whipDistance * (1 - across)}
          backdrop={ramp(frame, whip + 9, 18)}
          platform={platform}
        />
      ) : null}
      {frame >= paper && frame < youtube + 10 ? (
        <PaperWorld config={scenes.notebook} />
      ) : null}
      {frame >= youtube + 4 ? (
        <AbsoluteFill
          style={{
            opacity: ramp(frame, youtube + 4, 30),
            background: finaleBackdrop,
          }}
        />
      ) : null}
      {frame >= finale - 6 ? <FinaleWorld config={scenes.finale} /> : null}
      {frame >= youtubeEnter && frame < youtubeExit + 31 ? (
        desktop ? (
          <BrowserWorld
            config={scenes.youtube}
            enterFrame={youtubeEnter}
            exitFrame={youtubeExit}
            platform={platform}
          />
        ) : (
          <YouTubeWorld
            config={scenes.youtube}
            enterFrame={youtubeEnter}
            exitFrame={youtubeExit}
            platform={platform}
            statusTime={
              profile.passStatusToYouTube ? scenes.notes.statusTime : undefined
            }
            batteryPercent={
              profile.passStatusToYouTube
                ? scenes.notes.batteryPercent
                : undefined
            }
            nowPlaying={nowPlaying}
          />
        )
      ) : null}
      <AbsoluteFill
        style={{
          backgroundColor: "#000000",
          opacity: ramp(
            frame,
            scenes.finale.visualFadeOutStartSec * fps,
            (scenes.finale.visualFadeOutEndSec -
              scenes.finale.visualFadeOutStartSec) *
              fps
          ),
        }}
      />
    </AbsoluteFill>
  );
};

export const PortraitComposition: React.FC<LyricCompositionProps> = ({
  project,
}) => {
  const { fps } = useVideoConfig();
  const a = anchors(project, fps);
  const fadeStart = project.audioFadeOutStartSec;
  const fadeEnd = project.audioFadeOutEndSec;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Audio
        src={staticFile(project.audioSrc)}
        volume={(f) =>
          fadeStart === undefined || fadeEnd === undefined
            ? 1
            : interpolate(f / fps, [fadeStart, fadeEnd], [1, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
        }
      />
      <ShutterBlur
        ranges={[
          [3, 14],
          [a.appSwitch - 11, a.appSwitch + 22],
          [a.alert - 6, a.alert + 12],
          [a.messages - 12, a.messages - 4, 5],
          [a.messages - 15, a.messages + 8],
          [a.music - 5, a.music + 3, 4],
          [a.music - 44, a.music + 18],
          [a.paper - 4, a.paper + 2, 4],
          [a.paper - 15, a.paper + 12],
          [a.youtube - 14, a.youtube + 6],
          [a.pull - 2, a.pull + 20],
          [a.finale - 12, a.finale + 4, 4],
          [a.flip + 2, a.flip + 11, 4],
          [a.finale - 14, a.flip + 20],
          [a.flip + 21, a.flip + 62],
        ]}
      >
        <ThemeContext.Provider
          value={{ ...DEFAULT_THEME, ...project.portraitTheme }}
        >
          <World project={project} />
        </ThemeContext.Provider>
      </ShutterBlur>
    </AbsoluteFill>
  );
};
