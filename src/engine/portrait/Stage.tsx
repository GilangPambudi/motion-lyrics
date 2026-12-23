import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { useTheme } from "./theme";

export type StageProps = {
  perspective: number;
  screenX?: number;
  screenY?: number;
  aimX?: number;
  aimY?: number;
  z?: number;
  scale?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  children: React.ReactNode;
};

export const Stage: React.FC<StageProps> = ({
  perspective,
  screenX,
  screenY,
  aimX = 0,
  aimY = 0,
  z = 0,
  scale = 1,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  children,
}) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { sway } = useTheme();
  const yaw = rotateY + sway * 3 * Math.sin(frame / 31);
  const pitch = rotateX + sway * 1.5 * Math.sin(frame / 43 + 1);
  const zoom = scale * (1 + sway * 0.025 * Math.sin(frame / 37 + 2));

  return (
    <AbsoluteFill style={{ perspective, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 0,
          height: 0,
          transformStyle: "preserve-3d",
          transform: `translate3d(${screenX ?? width / 2}px, ${screenY ?? height / 2}px, ${z}px) rotateX(${pitch}deg) rotateY(${yaw}deg) rotateZ(${rotateZ}deg) scale(${zoom}) translate(${-aimX}px, ${-aimY}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
