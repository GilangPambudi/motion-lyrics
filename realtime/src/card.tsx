import React from "react";
import { WINDOWS_UI_FONT_FAMILY } from "../../src/engine/fonts";
import { useTheme } from "../../src/engine/portrait/theme";
import { AbsoluteFill, Img } from "./remotion.tsx";

export type CardProps = {
  title: string;
  detail: string;
  cover: string;
  time: number;
  opacity: number;
};

export const Card: React.FC<CardProps> = ({ title, detail, cover, time, opacity }) => {
  const theme = useTheme();
  const size = title.length > 34 ? 72 : title.length > 18 ? 96 : 128;
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <AbsoluteFill
        style={{
          opacity,
          background: theme.musicBackdrop,
          perspective: 1300,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 90,
            maxWidth: 1600,
            fontFamily: WINDOWS_UI_FONT_FAMILY,
            transform: `rotateY(${5 * Math.sin(time / 3.1)}deg) rotateX(${2 * Math.sin(time / 4.3)}deg) scale(${1 + 0.03 * Math.sin(time / 3.7)})`,
          }}
        >
          {cover ? (
            <Img
              src={cover}
              style={{
                width: 520,
                height: 520,
                flexShrink: 0,
                borderRadius: 12,
                objectFit: "cover",
                boxShadow: "0 10px 20px rgba(0, 0, 0, 0.35)",
              }}
            />
          ) : null}
          <div>
            <div
              style={{
                fontSize: size,
                lineHeight: 1.1,
                fontWeight: 700,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                overflowWrap: "anywhere",
              }}
            >
              {title}
            </div>
            <div
              style={{ marginTop: 28, fontSize: 46, lineHeight: 1.3, color: theme.artistText }}
            >
              {detail}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
