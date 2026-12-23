import React from "react";
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { CameraRig } from "../CameraRig";
import { EASE_EXPO_OUT, EASE_WHIP } from "../easing";
import { POPPINS_FONT_FAMILY } from "../fonts";
import {
  beatPulseScale,
  progressBetween,
  secToFrame,
  whipBlurAmount,
} from "../timing";
import { KineticFinaleSceneConfig, TimedWord } from "../types";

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

export const KineticFinaleScene: React.FC<{
  config: KineticFinaleSceneConfig;
}> = ({ config }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const isPortrait = height >= width;

  const startFrame = secToFrame(config.startSec, fps);
  const entryStartFrame = startFrame - secToFrame(0.3, fps);
  const entryEndFrame = startFrame + secToFrame(0.15, fps);
  const entryP = progressBetween(frame, entryStartFrame, entryEndFrame, EASE_WHIP);
  const entryLinearP = progressBetween(frame, entryStartFrame, entryEndFrame);
  const entryY = interpolate(entryP, [0, 1], [-height * 1.05, 0]);
  const entryBlurY = whipBlurAmount(entryLinearP, 26);

  const flipStartFrame = secToFrame(config.flipStartSec, fps);
  const flipEndFrame =
    flipStartFrame + secToFrame(config.flipDurationSec ?? 0.45, fps);
  const flipP = progressBetween(frame, flipStartFrame, flipEndFrame, EASE_WHIP);
  const flipLinearP = progressBetween(frame, flipStartFrame, flipEndFrame);

  const cameraRollZ = interpolate(flipP, [0, 1], [0, 180]);
  const flipBlur = whipBlurAmount(flipLinearP, 9);
  const flipDimOpacity = interpolate(flipP, [0, 1], [1, 0.32]);

  const openerFadeOut =
    frame >= flipStartFrame
      ? 1 -
        progressBetween(
          frame,
          flipStartFrame,
          flipStartFrame + secToFrame(0.22, fps),
          EASE_EXPO_OUT
        )
      : 1;

  const closingAppearP = progressBetween(
    frame,
    flipStartFrame + 5,
    flipEndFrame
  );

  const postFlipEndFrame = secToFrame(33.4, fps);
  const preFlipP = progressBetween(frame, startFrame, flipStartFrame);
  const postFlipP = progressBetween(frame, flipEndFrame, postFlipEndFrame);

  let camScale = 0.94;
  let trackPanX = isPortrait ? 28 : 42;
  if (frame < flipStartFrame) {
    camScale = interpolate(preFlipP, [0, 1], [0.94, 1.1]);
    trackPanX = interpolate(
      preFlipP,
      [0, 0.45, 1],
      isPortrait ? [28, -18, 12] : [42, -24, 16]
    );
  } else if (frame < flipEndFrame) {
    camScale = interpolate(flipP, [0, 1], [1.1, 1.06]);
    trackPanX = interpolate(flipP, [0, 1], [isPortrait ? 12 : 16, 38]);
  } else {
    camScale = interpolate(postFlipP, [0, 1], [1.06, 1.14]);
    trackPanX = interpolate(postFlipP, [0, 1], [38, -34]);
  }

  const pulseScale = beatPulseScale(
    frame,
    fps,
    config.pulseBeatsSec ?? [],
    0.024
  );

  const flipWorldY = isPortrait ? 148 : 205;
  const openerWorldY = flipWorldY - (isPortrait ? 225 : 295);
  const closingWorldY = isPortrait ? -158 : -215;

  const camFocusY = (1 - flipP) * (-flipWorldY * camScale);

  const fontSize = isPortrait ? 132 : 186;
  const maxContentWidth = width - (isPortrait ? 48 : 120);
  const flipLines = groupWordsIntoLines(config.flipLineWords);
  const wordRampFrames = 4.5;

  const wordAlpha = (wordStartSec: number): number => {
    const wStart = secToFrame(wordStartSec, fps);
    const wEnd = wStart + wordRampFrames;
    const p = progressBetween(frame, wStart, wEnd, EASE_EXPO_OUT);
    return frame < wStart ? 0.24 : interpolate(p, [0, 1], [0.24, 1]);
  };

  return (
    <AbsoluteFill>
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 65% 42%, #3E0F11 0%, #1C0607 52%, #0E0304 100%)",
          opacity: frame >= startFrame ? 1 : 0,
        }}
      />
      <CameraRig
        perspective={1400}
        x={trackPanX}
        y={entryY + camFocusY}
        scale={camScale * pulseScale}
        rotateZ={cameraRollZ}
        blurX={flipBlur}
        blurY={entryBlurY + flipBlur}
      >
        <AbsoluteFill
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transformStyle: "preserve-3d",
            transform: "rotateY(-8deg)",
          }}
        >
          <div
            style={{
              position: "relative",
              width: maxContentWidth,
              height: height * 0.85,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transformStyle: "preserve-3d",
            }}
          >
            {config.openerWords && openerFadeOut > 0.005 ? (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: 0,
                  right: 0,
                  transform: `translate3d(0, calc(-50% + ${openerWorldY}px), 0) scaleX(0.84)`,
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "center",
                  gap: "0.24em",
                  fontFamily: POPPINS_FONT_FAMILY,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.94,
                  letterSpacing: "-0.035em",
                  textTransform: "uppercase",
                  color: "#FFFFFF",
                  opacity: openerFadeOut,
                }}
              >
                {config.openerWords.map((word, idx) => (
                  <span
                    key={`opener-${idx}-${word.startSec}`}
                    style={{
                      display: "inline-block",
                      opacity: wordAlpha(word.startSec),
                    }}
                  >
                    {word.text}
                  </span>
                ))}
              </div>
            ) : null}

            <div
              style={{
                position: "absolute",
                top: "50%",
                left: 0,
                right: 0,
                transform: `translate3d(0, calc(-50% + ${flipWorldY}px), 0)`,
                opacity: flipDimOpacity,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  transform: "scaleX(0.84)",
                  fontFamily: POPPINS_FONT_FAMILY,
                  fontWeight: 900,
                  fontSize,
                  lineHeight: 0.94,
                  letterSpacing: "-0.035em",
                  textTransform: "uppercase",
                  color: "#FFFFFF",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.04em",
                }}
              >
                {flipLines.map((lineWords, lineIdx) => (
                  <div
                    key={`flip-line-${lineIdx}`}
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "center",
                      gap: "0.24em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {lineWords.map((word, wordIdx) => (
                      <span
                        key={`flip-word-${lineIdx}-${wordIdx}`}
                        style={{
                          display: "inline-block",
                          opacity: wordAlpha(word.startSec),
                        }}
                      >
                        {word.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {closingAppearP > 0.005 ? (
              <div
                style={{
                  position: "absolute",
                  top: "50%",
                  left: 0,
                  right: 0,
                  transform: `translate3d(0, calc(-50% + ${closingWorldY}px), 0) rotateZ(180deg)`,
                  opacity: closingAppearP,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: isPortrait ? 14 : 10,
                }}
              >
                {config.closingGroups.map((group, groupIdx) => (
                  <div
                    key={`closing-group-${groupIdx}`}
                    style={{
                      transform: "scaleX(0.84)",
                      fontFamily: POPPINS_FONT_FAMILY,
                      fontWeight: 900,
                      fontSize,
                      lineHeight: 0.94,
                      letterSpacing: "-0.035em",
                      textTransform: "uppercase",
                      color: "#FFFFFF",
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "center",
                      gap: "0.24em",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {group.words.map((word, wordIdx) => (
                      <span
                        key={`closing-word-${groupIdx}-${wordIdx}`}
                        style={{
                          display: "inline-block",
                          opacity: wordAlpha(word.startSec),
                        }}
                      >
                        {word.text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </AbsoluteFill>
      </CameraRig>
    </AbsoluteFill>
  );
};
