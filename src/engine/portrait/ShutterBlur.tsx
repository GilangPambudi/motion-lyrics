import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";

export type ShutterBlurProps = {
  ranges: Array<[start: number, end: number, depth?: number]>;
  children: React.ReactNode;
};

const Average: React.FC<{
  frame: number;
  shutter: number;
  depth: number;
  children: React.ReactNode;
}> = ({ frame, shutter, depth, children }) => {
  if (depth === 0) {
    return <Freeze frame={frame}>{children}</Freeze>;
  }
  const half = shutter / 2;
  return (
    <>
      <AbsoluteFill>
        <Average frame={frame} shutter={half} depth={depth - 1}>
          {children}
        </Average>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.5 }}>
        <Average frame={frame + half} shutter={half} depth={depth - 1}>
          {children}
        </Average>
      </AbsoluteFill>
    </>
  );
};

export const ShutterBlur: React.FC<ShutterBlurProps> = ({
  ranges,
  children,
}) => {
  const frame = useCurrentFrame();
  const active = ranges.find(([start, end]) => frame >= start && frame <= end);

  return (
    <AbsoluteFill>
      <Average frame={frame} shutter={0.5} depth={active ? (active[2] ?? 3) : 0}>
        {children}
      </Average>
    </AbsoluteFill>
  );
};
