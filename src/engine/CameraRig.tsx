import React, { useId } from "react";
import { AbsoluteFill } from "remotion";

export type CameraRigProps = {
  perspective?: number;
  x?: number;
  y?: number;
  z?: number;
  scale?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  blurX?: number;
  blurY?: number;
  opacity?: number;
  transformOrigin?: string;
  backgroundColor?: string;
  children: React.ReactNode;
};

export const CameraRig: React.FC<CameraRigProps> = ({
  perspective = 1400,
  x = 0,
  y = 0,
  z = 0,
  scale = 1,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  blurX = 0,
  blurY = 0,
  opacity = 1,
  transformOrigin = "50% 50%",
  backgroundColor,
  children,
}) => {
  const rawId = useId();
  const filterId = `cam-blur-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const hasBlur = blurX > 0.08 || blurY > 0.08;

  return (
    <AbsoluteFill
      style={{
        perspective,
        perspectiveOrigin: "50% 50%",
        overflow: "hidden",
        backgroundColor,
        opacity,
      }}
    >
      {hasBlur ? (
        <svg
          width="0"
          height="0"
          style={{ position: "absolute", pointerEvents: "none" }}
        >
          <defs>
            <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation={`${blurX.toFixed(2)} ${blurY.toFixed(2)}`} />
            </filter>
          </defs>
        </svg>
      ) : null}
      <AbsoluteFill
        style={{
          transformStyle: "preserve-3d",
          transformOrigin,
          transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg) rotateZ(${rotateZ.toFixed(3)}deg) scale(${scale.toFixed(4)})`,
          filter: hasBlur ? `url(#${filterId})` : undefined,
          willChange: "transform",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
