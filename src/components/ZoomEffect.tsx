import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export interface ZoomCue {
  startFrame: number;
  endFrame: number;
  scale: number;
  originX?: number;
  originY?: number;
}

interface Props {
  cues: ZoomCue[];
  children: React.ReactNode;
}

export const ZoomEffect: React.FC<Props> = ({ cues, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame);

  let scale = 1;
  let originX = 50;
  let originY = 50;

  if (activeCue) {
    const relFrame = frame - activeCue.startFrame;
    const duration = activeCue.endFrame - activeCue.startFrame;
    const halfDuration = duration / 2;

    const zoomIn = spring({
      frame: relFrame,
      fps,
      config: { damping: 20, stiffness: 80, mass: 1 },
    });

    const zoomOut = spring({
      frame: relFrame - halfDuration,
      fps,
      config: { damping: 20, stiffness: 80, mass: 1 },
    });

    const inScale = interpolate(zoomIn, [0, 1], [1, activeCue.scale]);
    const outScale = interpolate(zoomOut, [0, 1], [activeCue.scale, 1]);

    scale = relFrame < halfDuration ? inScale : outScale;
    originX = activeCue.originX ?? 50;
    originY = activeCue.originY ?? 50;
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        transform: `scale(${scale})`,
        transformOrigin: `${originX}% ${originY}%`,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  );
};
