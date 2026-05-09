import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export interface ReactionCue {
  startFrame: number;
  endFrame: number;
  emoji: string;
  text?: string;
}

interface Props {
  cues: ReactionCue[];
}

export const ReactionText: React.FC<Props> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!activeCue) return null;

  const relFrame = frame - activeCue.startFrame;
  const bounce = spring({
    frame: relFrame,
    fps,
    config: { damping: 8, stiffness: 300, mass: 0.5 },
  });

  const scale = interpolate(bounce, [0, 1], [0.1, 1]);
  const opacity = interpolate(
    frame,
    [activeCue.endFrame - 10, activeCue.endFrame],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
  );

  return (
    <div
      style={{
        position: "absolute",
        top: 80,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        opacity,
        transform: `scale(${scale})`,
        pointerEvents: "none",
      }}
    >
      <div style={{ fontSize: 120, lineHeight: 1 }}>{activeCue.emoji}</div>
      {activeCue.text && (
        <div
          style={{
            fontFamily: "'Arial Black', sans-serif",
            fontSize: 52,
            fontWeight: 900,
            color: "#FFE600",
            textShadow: "2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000",
            marginTop: 8,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {activeCue.text}
        </div>
      )}
    </div>
  );
};
