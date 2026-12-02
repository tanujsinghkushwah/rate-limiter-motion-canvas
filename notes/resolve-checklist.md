# DaVinci Resolve & Rendering Checklist (Step 6)

> **Video Spec:** 1920 × 1080, 30 fps, 90 seconds, **Voiceover (`audio/voiceover.wav`)**

---

## 1. Export Scenes from Motion Canvas (`renders/`)

The Motion Canvas Vite config (`motion/vite.config.ts`) is already configured to output renders directly to `rate-limiter-video/renders/`, and `motion/src/project.meta` is set to **1920×1080 @ 30 fps**.

1. Open `http://localhost:9000/` in your browser.
2. Scrub through all 6 scenes in the timeline (`scene01Hook` → `scene06Recap`) and tweak any timing or easing if desired.
3. Open the **Video Settings / Render** panel on the right:
   - **Resolution:** `1920 × 1080` (scale `1`)
   - **Frame Rate:** `30 fps`
   - **Exporter:** Choose either:
     - **Video (FFmpeg)** (`@motion-canvas/ffmpeg`) to render `.mp4` directly into `renders/`, **or**
     - **Image Sequence** (`image/png`, `groupByScene: true`) if you want per-scene PNG sequences in `renders/`.
4. Click **Render** and wait for export to finish in `rate-limiter-video/renders/`.

---

## 2. Assemble in DaVinci Resolve

1. **Create Project & Set Timeline Settings:**
   - Open DaVinci Resolve → New Project (`rate-limiter-video`).
   - **File → Project Settings → Master Settings**:
     - Timeline resolution: `1920 × 1080 HD`
     - Timeline frame rate: `30 fps`
2. **Import Media:**
   - Drag the rendered files from `rate-limiter-video/renders/` into the Media Pool.
   - Drag `rate-limiter-video/audio/voiceover.wav` into the Media Pool.
3. **Timeline Assembly (Edit Page):**
   - Place scenes in order (`01 Hook` → `06 Recap`) on `Video 1`.
   - Place `voiceover.wav` on `Audio 1` starting at `00:00:00:00` (all speech cues are pre-aligned to the Motion Canvas timeline).
   - Trim any extra dead frames at scene boundaries only if needed so audio alignment stays intact.
   - Optional: add a subtle `6–10 frame` **Cross Dissolve** between scenes.
4. **Optional Background Music (Free / Zero-Budget):**
   - If you add subtle ambient music (e.g., from **YouTube Audio Library**), place it on `Audio 2` around `-24 dB` to `-28 dB` (well below the `-16 LUFS` voiceover) with a gentle fade-in (`1s`) and fade-out (`2s`).
5. **Captions:**
   - Add a Subtitle Track in Resolve (or auto-captions from `voiceover.wav`) if you want spoken subtitles alongside the on-screen titles.

---

## 3. Final Export (Deliver Page)

1. Go to the **Deliver** page and choose **H.264 Master** (or **YouTube 1080p** preset):
   - **Format:** `MP4`
   - **Codec:** `H.264`
   - **Resolution:** `1920 × 1080`
   - **Frame Rate:** `30 fps`
   - **Quality:** `Automatic` / `High` (or `12,000–15,000 Kb/s`)
   - **Audio:** AAC, `48000 Hz`, Stereo, `192–320 Kb/s`
2. Export final video to `rate-limiter-video/renders/rate-limiter-final.mp4`.
3. Watch the final `.mp4` end-to-end on both desktop and phone screen size to verify text legibility.
