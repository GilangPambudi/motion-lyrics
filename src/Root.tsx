import React from "react";
import { Composition } from "remotion";
import { SONG_PROJECTS } from "../projects/registry";
import { LyricComposition } from "./engine/LyricComposition";
import { PortraitComposition } from "./engine/portrait/PortraitComposition";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {SONG_PROJECTS.map((project) => (
        <Composition
          key={project.id}
          id={project.id}
          component={
            project.platform === "ios" ? PortraitComposition : LyricComposition
          }
          durationInFrames={Math.round(project.durationSec * project.fps)}
          fps={project.fps}
          width={project.width}
          height={project.height}
          defaultProps={{ project }}
        />
      ))}
    </>
  );
};
