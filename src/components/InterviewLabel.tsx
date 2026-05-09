import React from "react";
import { useCurrentFrame, interpolate, spring, useVideoConfig } from "remotion";

export interface LabelCue {
  startFrame: number;
  endFrame: number;
  name: string;
  role?: string;
  side?: "left" | "right";
}

interface Props {
  cues: LabelCue[];
}

export const InterviewLabel: React.FC<Props> = ({ cues }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame < c.endFrame);
  if (!activeCue) return null;

  const relFrame = frame - activeCue.startFrame;
  const slideIn = spring({
    frame: relFrame,
    fps,
    config: { damping: 18, stiffness: 160, mass: 0.8 },
  });

  const side = activeCue.side ?? "left";
  const xOffset = interpolate(slideIn, [0, 1], [side === "left" ? -400 : 400, 0]);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 100,
        left: side === "left" ? 40 : undefined,
        right: side === "right" ? 40 : undefined,
        transform: `translateX(${xOffset}px)`,
        background: "rgba(0,0,0,0.75)",
        borderLeft: side === "left" ? "6px solid #FFE600" : "none",
        borderRight: side === "right" ? "6px solid #FFE600" : "none",
        padding: "14px 22px",
        backdropFilter: "blur(6px)",
        maxWidth: 420,
      }}
    >
      <div
        style={{
          color: "#FFE600",
          fontFamily: "'Arial Black', sans-serif",
          fontSize: 36,
          fontWeight: 900,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {activeCue.name}
      </div>
      {activeCue.role && (
        <div
          style={{
            color: "#ffffff",
            fontFamily: "Arial, sans-serif",
            fontSize: 26,
            fontWeight: 400,
            marginTop: 4,
            opacity: 0.85,
          }}
        >
          {activeCue.role}
        </div>
      )}
    </div>
  );
};
