# TikTok Street Interview Video Editor

A Remotion-powered video editor that styles your footage as a TikTok street interview.

## Features
- Word-by-word animated subtitles (yellow highlight on key words)
- Smooth zoom-in/out at dramatic moments
- Slide-in name/role labels (interviewer + subject)
- Emoji reaction overlays
- Vertical 9:16 format (1080×1920) — ready for TikTok

## Quick Start

```bash
npm install
npm start        # Opens Remotion Studio in your browser
npm run render   # Renders out/output.mp4
```

## Adding Your Video

1. Copy `IMG_5232.MOV` into the `/public` folder
2. Open `src/TikTokStreetInterview.tsx`
3. Change `const useRealVideo = false` → `true`
4. Update `VIDEO_SRC` if needed: `staticFile("IMG_5232.MOV")`

## Customising the Edit

All edits live at the top of `src/TikTokStreetInterview.tsx`:

| Constant | What it controls |
|---|---|
| `SUBTITLE_CUES` | Text captions — timing, content, highlighted words |
| `ZOOM_CUES` | When & how much to zoom, and where (originX/Y) |
| `LABEL_CUES` | Name cards that slide in from left/right |
| `REACTION_CUES` | Emoji + text reaction overlays |

Frames are at **30fps** → 1 second = 30 frames.
The composition is set to **780 frames (26 s)**; change `durationInFrames` in `src/Root.tsx` to match your video length.
