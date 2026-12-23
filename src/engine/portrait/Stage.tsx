import React from "react";
import { AbsoluteFill } from "remotion";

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
  screenX = 540,
  screenY = 960,
  aimX = 0,
  aimY = 0,
  z = 0,
  scale = 1,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  children,
}) => {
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
          transform: `translate3d(${screenX}px, ${screenY}px, ${z}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale}) translate(${-aimX}px, ${-aimY}px)`,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};
