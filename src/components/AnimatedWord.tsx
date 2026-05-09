import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

interface Props {
  word: string;
  startFrame: number;
  highlight?: boolean;
}

export const AnimatedWord: React.FC<Props> = ({ word, startFrame, highlight = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 12, stiffness: 200, mass: 0.6 },
  });

  const opacity = interpolate(frame - startFrame, [0, 4], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const scale = interpolate(progress, [0, 1], [0.6, 1]);
  const translateY = interpolate(progress, [0, 1], [20, 0]);

  if (frame < startFrame) return null;

  return (
    <span
      style={{
        display: "inline-block",
        opacity,
        transform: `scale(${scale}) translateY(${translateY}px)`,
        transformOrigin: "bottom center",
        color: highlight ? "#FFE600" : "#FFFFFF",
        textShadow: highlight
          ? "0 0 20px rgba(255,230,0,0.8), 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000"
          : "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 0 4px 12px rgba(0,0,0,0.9)",
        marginRight: "0.18em",
        fontWeight: 900,
      }}
    >
      {word}
    </span>
  );
};
