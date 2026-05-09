import React from "react";
import {
  AbsoluteFill,
  Video,
  useVideoConfig,
  useCurrentFrame,
  interpolate,
  OffthreadVideo,
  staticFile,
} from "remotion";
import { AnimatedSubtitles, SubtitleCue } from "./components/AnimatedSubtitles";
import { ZoomEffect, ZoomCue } from "./components/ZoomEffect";
import { InterviewLabel, LabelCue } from "./components/InterviewLabel";
import { ReactionText, ReactionCue } from "./components/ReactionText";

// ─── EDIT YOUR CONTENT HERE ───────────────────────────────────────────────────

// Drop your video file into the /public folder and update this path:
const VIDEO_SRC = staticFile("placeholder.mp4"); // swap to "IMG_5232.MOV" when ready

// Subtitle cues: each cue appears on screen from startFrame to endFrame.
// Words in highlightWords get the yellow pop treatment.
// 30fps → 1 second = 30 frames
const SUBTITLE_CUES: SubtitleCue[] = [
  { startFrame: 0,   endFrame: 90,  text: "Yo, we're out here on the streets today", highlightWords: ["streets"] },
  { startFrame: 95,  endFrame: 175, text: "asking the REAL questions", highlightWords: ["REAL"] },
  { startFrame: 180, endFrame: 270, text: "What's the most unhinged thing you've done for clout?", highlightWords: ["unhinged", "clout"] },
  { startFrame: 280, endFrame: 360, text: "Bro I literally QUIT my job on TikTok Live", highlightWords: ["QUIT", "TikTok"] },
  { startFrame: 370, endFrame: 450, text: "And it got 2 MILLION views overnight", highlightWords: ["MILLION"] },
  { startFrame: 460, endFrame: 540, text: "No cap that's actually crazy 😭", highlightWords: ["crazy"] },
  { startFrame: 550, endFrame: 640, text: "Would you do it again?", highlightWords: [] },
  { startFrame: 650, endFrame: 750, text: "Every single day bro. No regrets.", highlightWords: ["Every", "No regrets"] },
];

// Zoom cues: smooth zoom-in/out at key dramatic moments.
const ZOOM_CUES: ZoomCue[] = [
  { startFrame: 180, endFrame: 270,  scale: 1.18, originX: 50, originY: 40 }, // question moment
  { startFrame: 370, endFrame: 450,  scale: 1.22, originX: 50, originY: 35 }, // "2 MILLION"
  { startFrame: 650, endFrame: 750,  scale: 1.15, originX: 50, originY: 45 }, // final answer
];

// Interview labels: name/role cards that slide in.
const LABEL_CUES: LabelCue[] = [
  { startFrame: 5,   endFrame: 90,  name: "Interviewer",  role: "Street Reporter",   side: "left" },
  { startFrame: 280, endFrame: 360, name: "Random Guy",   role: "Content Creator",  side: "right" },
  { startFrame: 550, endFrame: 640, name: "Interviewer",  role: "Street Reporter",   side: "left" },
  { startFrame: 650, endFrame: 750, name: "Random Guy",   role: "Content Creator",  side: "right" },
];

// Reaction overlays: emoji + text bursts for viral moments.
const REACTION_CUES: ReactionCue[] = [
  { startFrame: 370, endFrame: 450, emoji: "😱", text: "NO WAY" },
  { startFrame: 460, endFrame: 530, emoji: "💀", text: "DEAD" },
];

// ─────────────────────────────────────────────────────────────────────────────

const PlaceholderBackground: React.FC = () => {
  const { width, height } = useVideoConfig();
  const frame = useCurrentFrame();

  const hue = interpolate(frame, [0, 300], [200, 280], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        width,
        height,
        background: `linear-gradient(160deg, hsl(${hue},60%,15%) 0%, hsl(${hue + 40},70%,8%) 100%)`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
      }}
    >
      <div
        style={{
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.06)",
          border: "3px dashed rgba(255,255,255,0.2)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <span style={{ fontSize: 80 }}>🎥</span>
      </div>
      <div
        style={{
          fontFamily: "'Arial Black', sans-serif",
          fontSize: 36,
          color: "rgba(255,255,255,0.4)",
          textAlign: "center",
          padding: "0 60px",
          lineHeight: 1.4,
        }}
      >
        Drop your video into{"\n"}/public/IMG_5232.MOV
      </div>
      <div
        style={{
          fontFamily: "Arial, sans-serif",
          fontSize: 26,
          color: "rgba(255,230,0,0.5)",
          textAlign: "center",
        }}
      >
        then update VIDEO_SRC in{"\n"}TikTokStreetInterview.tsx
      </div>
    </div>
  );
};

export const TikTokStreetInterview: React.FC = () => {
  const { width, height } = useVideoConfig();

  // Detect if the user has placed the real video
  const useRealVideo = false; // flip to true once you've placed the file in /public

  return (
    <AbsoluteFill style={{ background: "#000", width, height }}>
      <ZoomEffect cues={ZOOM_CUES}>
        <AbsoluteFill>
          {useRealVideo ? (
            <OffthreadVideo
              src={VIDEO_SRC}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <PlaceholderBackground />
          )}

          {/* Dark gradient vignette at bottom for subtitle readability */}
          <div
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              height: 500,
              background:
                "linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 50%, transparent 100%)",
              pointerEvents: "none",
            }}
          />
        </AbsoluteFill>
      </ZoomEffect>

      {/* Layers rendered on top of zoom so they stay sharp */}
      <ReactionText cues={REACTION_CUES} />
      <InterviewLabel cues={LABEL_CUES} />
      <AnimatedSubtitles cues={SUBTITLE_CUES} />

      {/* TikTok-style top handle bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 80,
          background: "linear-gradient(to bottom, rgba(0,0,0,0.6), transparent)",
          display: "flex",
          alignItems: "center",
          padding: "0 40px",
          gap: 16,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: "#ff0050",
            boxShadow: "0 0 8px #ff0050",
          }}
        />
        <div
          style={{
            fontFamily: "'Arial Black', sans-serif",
            fontSize: 26,
            color: "#fff",
            fontWeight: 900,
            letterSpacing: 1,
          }}
        >
          STREET INTERVIEW
        </div>
      </div>
    </AbsoluteFill>
  );
};
