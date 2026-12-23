import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "../CameraRig";
import { EASE_EXPO_OUT, EASE_HINGE, EASE_WHIP } from "../easing";
import { POPPINS_FONT_FAMILY } from "../fonts";
import { progressBetween, secToFrame } from "../timing";
import {
  NotebookPaperSceneConfig,
  NotebookPhrase,
  TimedWord,
} from "../types";

const groupWordsIntoLines = (words: TimedWord[]): TimedWord[][] => {
  const lines: TimedWord[][] = [];
  let current: TimedWord[] = [];
  for (const word of words) {
    if (word.lineBreakBefore && current.length > 0) {
      lines.push(current);
      current = [word];
    } else {
      current.push(word);
    }
  }
  if (current.length > 0) {
    lines.push(current);
  }
  return lines;
};

type PhraseBlockProps = {
  phrase: NotebookPhrase;
  phraseIndex: number;
  frame: number;
  fps: number;
  fontSize: number;
  accentColor: string;
};

const PhraseBlock: React.FC<PhraseBlockProps> = ({
  phrase,
  phraseIndex,
  frame,
  fps,
  fontSize,
  accentColor,
}) => {
  const startFrame = secToFrame(phrase.startSec, fps);
  const isVisible = frame >= startFrame;

  const unfoldEndFrame = startFrame + secToFrame(0.24, fps);
  const unfoldProgress = isVisible
    ? progressBetween(frame, startFrame, unfoldEndFrame, EASE_HINGE)
    : 0;

  const hasFold =
    phrase.foldSec !== undefined && phrase.foldDirection !== undefined;
  const foldStartFrame = hasFold
    ? secToFrame(phrase.foldSec as number, fps)
    : 0;
  const foldEndFrame = foldStartFrame + secToFrame(0.28, fps);
  const foldProgress = hasFold
    ? progressBetween(frame, foldStartFrame, foldEndFrame, EASE_HINGE)
    : 0;

  let rotateX = 0;
  let opacity = isVisible ? 1 : 0;
  let transformOrigin = "50% 100%";

  if (phraseIndex === 0) {
    transformOrigin = "50% 100%";
    rotateX =
      hasFold && frame >= foldStartFrame
        ? interpolate(foldProgress, [0, 1], [0, 82])
        : 0;
    opacity = isVisible
      ? hasFold && frame >= foldStartFrame
        ? interpolate(foldProgress, [0, 1], [1, 0.85])
        : 1
      : 0;
  } else if (phraseIndex === 1) {
    transformOrigin = "50% 100%";
    if (!isVisible) {
      opacity = 0;
    } else if (hasFold && frame >= foldStartFrame) {
      rotateX = interpolate(foldProgress, [0, 1], [0, 83]);
      opacity = interpolate(foldProgress, [0, 1], [1, 0.85]);
    } else {
      rotateX = 0;
      opacity = 1;
    }
  } else {
    transformOrigin = "50% 0%";
    rotateX = isVisible ? interpolate(unfoldProgress, [0, 1], [-72, 0]) : -72;
    opacity = isVisible ? interpolate(unfoldProgress, [0, 0.35], [0.15, 1], { extrapolateRight: "clamp" }) : 0;
  }

  const wordLines = phrase.words ? groupWordsIntoLines(phrase.words) : null;

  return (
    <div
      style={{
        width: "100%",
        marginBottom: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        transformOrigin,
        transform: `rotateX(${rotateX.toFixed(3)}deg)`,
        opacity,
        transformStyle: "preserve-3d",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: POPPINS_FONT_FAMILY,
          fontWeight: 900,
          fontStyle: phrase.italic ? "italic" : "normal",
          fontSize,
          lineHeight: 0.96,
          letterSpacing: "-0.03em",
          textTransform: "uppercase",
          color: accentColor,
          textAlign: "center",
          transform: "scaleX(0.88)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.06em",
        }}
      >
        {wordLines
          ? wordLines.map((lineWords, lineIdx) => (
              <div
                key={`line-${phraseIndex}-${lineIdx}`}
                style={{
                  display: "flex",
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "baseline",
                  gap: "0.24em",
                  whiteSpace: "nowrap",
                }}
              >
                {lineWords.map((word, wordIdx) => {
                  const wordStartFrame = secToFrame(word.startSec, fps);
                  const wordEndFrame = wordStartFrame + secToFrame(0.16, fps);
                  const wordP = progressBetween(
                    frame,
                    wordStartFrame,
                    wordEndFrame,
                    EASE_EXPO_OUT
                  );
                  const wordOpacity =
                    frame < wordStartFrame
                      ? 0.1
                      : interpolate(wordP, [0, 1], [0.1, 1]);
                  return (
                    <span
                      key={`word-${phraseIndex}-${lineIdx}-${wordIdx}`}
                      style={{
                        display: "inline-block",
                        opacity: wordOpacity,
                      }}
                    >
                      {word.text}
                    </span>
                  );
                })}
              </div>
            ))
          : phrase.lines.map((lineText, lineIdx) => (
              <div
                key={`raw-${phraseIndex}-${lineIdx}`}
                style={{ whiteSpace: "nowrap" }}
              >
                {lineText}
              </div>
            ))}
      </div>
    </div>
  );
};

export const NotebookPaperScene: React.FC<{
  config: NotebookPaperSceneConfig;
}> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;

  const startFrame = secToFrame(config.startSec, fps);
  const endFrame = secToFrame(config.endSec, fps);
  const transitionOutFrame = secToFrame(
    config.transitionOutSec ?? config.endSec - 0.35,
    fps
  );

  const rotDecelEndFrame = startFrame + secToFrame(0.65, fps);
  const decelP = progressBetween(
    frame,
    startFrame,
    rotDecelEndFrame,
    EASE_EXPO_OUT
  );
  const driftP = progressBetween(frame, rotDecelEndFrame, transitionOutFrame);
  const rotateZ = -142 + 106 * decelP + 46 * driftP;

  const entryBlurEndFrame = startFrame + 8;
  const entryBlurP = progressBetween(frame, startFrame, entryBlurEndFrame);
  const entryBlur =
    frame < entryBlurEndFrame ? interpolate(entryBlurP, [0, 1], [9, 0]) : 0;

  const zoomOutP = progressBetween(frame, startFrame, transitionOutFrame);
  const scale = interpolate(zoomOutP, [0, 0.5, 1], [1.85, 1.32, 0.94]);

  const phrase1Frame =
    config.phrases[1] !== undefined
      ? secToFrame(config.phrases[1].startSec, fps)
      : startFrame + secToFrame(0.9, fps);
  const phrase2Frame =
    config.phrases[2] !== undefined
      ? secToFrame(config.phrases[2].startSec, fps)
      : startFrame + secToFrame(2.3, fps);

  const trackP1 = progressBetween(
    frame,
    phrase1Frame - secToFrame(0.15, fps),
    phrase1Frame + secToFrame(0.35, fps),
    EASE_EXPO_OUT
  );
  const trackP2 = progressBetween(
    frame,
    phrase2Frame - secToFrame(0.15, fps),
    phrase2Frame + secToFrame(0.45, fps),
    EASE_EXPO_OUT
  );
  const camY = isPortrait
    ? 140 - 110 * trackP1 - 120 * trackP2
    : 120 - 95 * trackP1 - 110 * trackP2;

  const exitP = progressBetween(frame, transitionOutFrame, endFrame, EASE_WHIP);
  const exitX = interpolate(exitP, [0, 1], [0, -140]);
  const exitBrightness = interpolate(exitP, [0, 1], [1.0, 0.06]);
  const exitOpacity = interpolate(exitP, [0, 1], [1.0, 0]);

  const paperWidth = isPortrait ? 2600 : 3200;
  const paperHeight = isPortrait ? 3200 : 2600;
  const accentColor = config.accentColor ?? "#BA161B";
  const fontSize = isPortrait ? 76 : 82;

  return (
    <CameraRig
      perspective={1400}
      x={exitX}
      y={camY}
      scale={scale}
      rotateZ={rotateZ}
      blurX={entryBlur}
      blurY={entryBlur}
      opacity={exitOpacity}
    >
      <AbsoluteFill>
        <div
          style={{
            position: "absolute",
            left: (width - paperWidth) / 2,
            top: (height - paperHeight) / 2,
            width: paperWidth,
            height: paperHeight,
            backgroundColor: "#F7F5EE",
            backgroundImage:
              "repeating-linear-gradient(to bottom, transparent 0px, transparent 54px, #DCD9CE 54px, #DCD9CE 56px)",
            boxShadow: "0 24px 80px rgba(0, 0, 0, 0.45)",
            overflow: "hidden",
            filter:
              exitP > 0.005
                ? `brightness(${exitBrightness.toFixed(3)})`
                : undefined,
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "radial-gradient(ellipse at 50% 50%, rgba(247, 245, 238, 0) 56%, rgba(208, 200, 180, 0.36) 100%)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              left: (paperWidth - width) / 2,
              top: (paperHeight - height) / 2,
              width,
              height,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              perspective: 1200,
              perspectiveOrigin: "50% 50%",
              transformStyle: "preserve-3d",
            }}
          >
            {config.phrases.map((phrase, idx) => (
              <PhraseBlock
                key={`phrase-${idx}-${phrase.startSec}`}
                phrase={phrase}
                phraseIndex={idx}
                frame={frame}
                fps={fps}
                fontSize={fontSize}
                accentColor={accentColor}
              />
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </CameraRig>
  );
};
