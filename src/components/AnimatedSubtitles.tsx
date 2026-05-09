import React from "react";
import { useCurrentFrame } from "remotion";
import { AnimatedWord } from "./AnimatedWord";

export interface SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  highlightWords?: string[];
}

interface Props {
  cues: SubtitleCue[];
}

export const AnimatedSubtitles: React.FC<Props> = ({ cues }) => {
  const frame = useCurrentFrame();

  const activeCue = cues.find((c) => frame >= c.startFrame && frame <= c.endFrame);
  if (!activeCue) return null;

  const words = activeCue.text.split(" ");
  const highlightSet = new Set((activeCue.highlightWords ?? []).map((w) => w.toLowerCase()));

  // Stagger words 3 frames apart
  const wordFrames = words.map((_, i) => activeCue.startFrame + i * 3);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 220,
        left: 0,
        right: 0,
        padding: "0 60px",
        textAlign: "center",
        fontFamily: "'Arial Black', 'Impact', sans-serif",
        fontSize: 72,
        lineHeight: 1.15,
        letterSpacing: "-0.5px",
        pointerEvents: "none",
      }}
    >
      {words.map((word, i) => (
        <AnimatedWord
          key={`${activeCue.startFrame}-${i}`}
          word={word}
          startFrame={wordFrames[i]}
          highlight={highlightSet.has(word.replace(/[^a-z]/gi, "").toLowerCase())}
        />
      ))}
    </div>
  );
};
