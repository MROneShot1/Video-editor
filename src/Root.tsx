import React from "react";
import { Composition } from "remotion";
import { TikTokStreetInterview } from "./TikTokStreetInterview";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="TikTokStreetInterview"
        component={TikTokStreetInterview}
        durationInFrames={780}   // ~26 seconds at 30fps — adjust to match your video
        fps={30}
        width={1080}
        height={1920}            // Vertical 9:16 for TikTok
      />
    </>
  );
};
