# Storyboard — "Rate Limiter" Explainer Video

- **Resolution / FPS:** 1920 × 1080, 30 fps
- **Total Duration:** 90 seconds (6 scenes)
- **Audio:** None (silent visual explainer; pacing relies on clear visual hierarchy, concise on-screen text, and deliberate holds for reading)
- **Visual Style:** Dark background, clean vector shapes (boxes, arrows, packets, counters), consistent 4–5 color palette, single clean sans-serif/mono font pairing, smooth ease-in-out motion.

---

## Scene Overview

| Scene | File | Start – End | Duration | Core Idea |
|---|---|---|---|---|
| 01 Hook | `scene01Hook.tsx` | 0:00 – 0:08 | 8s | One client can flood your server |
| 02 Problem | `scene02Problem.tsx` | 0:08 – 0:20 | 12s | Overload hurts CPU, DB, and other users |
| 03 Solution | `scene03Solution.tsx` | 0:20 – 0:30 | 10s | Place a Rate Limiter in front of the server |
| 04 Token Bucket | `scene04TokenBucket.tsx` | 0:30 – 0:60 | 30s | Capacity 5, refill 1/s, 1 req = 1 token (`200 OK`) |
| 05 Rejection | `scene05Rejection.tsx` | 0:60 – 0:75 | 15s | Empty bucket rejects with `429 Too Many Requests` |
| 06 Recap | `scene06Recap.tsx` | 0:75 – 0:90 | 15s | *Fair. Protected. Predictable.* |

---

## Detailed Scene Breakdown

### Scene 01 — Hook (`0:00 – 0:08`, 8s)
- **Visual:**
  - Single `Client` box on the left, `Server` box on the right.
  - A rapid stream of glowing request arrows/packets shoots from the single `Client` toward the `Server`, piling up around it.
  - Large title fades/slides in above: **"What if one user sends 10,000 requests?"**
- **Beat Timings:**
  - `0–2s`: Client + Server appear; initial normal request passes.
  - `2–5s`: Flood of packets accelerates; request counter ticks rapidly (`100` → `1,000` → `10,000`).
  - `5–8s`: Title locks cleanly; hold for viewer to read.

### Scene 02 — Problem (`0:08 – 0:20`, 12s)
- **Visual:**
  - Focus shifts to the `Server` box with a `CpuBar` gauge underneath and a second normal `Client` trying to connect.
  - `CpuBar` climbs from green (`35%`) → amber (`75%`) → red (`100%`).
  - Server shakes subtly, turns red-accented, and displays an alert/crash icon (`503 / Timeout`).
  - Normal client's request stalls/fades out.
  - On-screen text: **"CPU spikes. Other users suffer."**
- **Beat Timings:**
  - `0–4s`: CPU bar surges to 100% red under continued request flood.
  - `4–8s`: Crash/overload indicator appears; normal user packet fails.
  - `8–12s`: Hold on damaged state with concise callout text.

### Scene 03 — Solution (`0:20 – 0:30`, 10s)
- **Visual:**
  - Scene resets cleanly: `Client` on left, `Server` on right (`CpuBar` back to healthy green).
  - A glowing shield/gatekeeper `Rate Limiter` box drops/scales into the center between `Client` and `Server`, connected by clean arrows (`Client → Rate Limiter → Server`).
  - Title above: **"Add a Rate Limiter"**
  - Subtitle below: **"A gatekeeper in front of your service."**
- **Beat Timings:**
  - `0–3s`: Clean layout of Client → Server.
  - `3–6s`: `Rate Limiter` inserts into the middle; arrows snap into place.
  - `6–10s`: One sample request passes smoothly through the gatekeeper; hold on title/subtitle.

### Scene 04 — Token Bucket (`0:30 – 0:60`, 30s)
- **Visual:**
  - Zoom/focus on the `Rate Limiter`, revealing the **Token Bucket** inside:
    - A `Bucket` container labeled **`Capacity: 5`** holding **5 stacked `Token` pills** (`5 / 5`).
    - A refill indicator at the top: **`+1 token / sec`**.
  - **Phase A — Rules (`0–7s`):** Bucket highlights capacity `5` and steady `+1/s` tick.
  - **Phase B — Burst Consumption (`7–19s`):** 4 requests arrive in quick succession. Each request pulls 1 token out (`5 → 4 → 3 → 2 → 1`), passes to the `Server`, and flashes a **`200 OK`** `StatusBadge`.
  - **Phase C — Refill & Drain to Zero (`19–30s`):** Brief 2-second pause lets 2 tokens visibly refill (`1 → 2 → 3`), showing recovery; then 3 rapid requests consume the remaining tokens (`3 → 2 → 1 → 0`), leaving the bucket visibly at **`0 / 5`** right as Scene 05 begins.
- **On-screen text:**
  - Top label: **"Token Bucket: 5 max, +1/sec"**
  - Bottom callout: **"1 request = 1 token → 200 OK"**

### Scene 05 — Rejection (`0:60 – 0:75`, 15s)
- **Visual:**
  - Continues seamlessly from the empty `Bucket` (`0 / 5`, highlighted amber/red outline).
  - Incoming requests arrive from the `Client`, hit the empty `Rate Limiter`, and bounce back with a crisp red **`429 Too Many Requests`** `StatusBadge`.
  - Meanwhile, the `Server` on the right remains green and calm (`CPU: 18%`).
  - After a 1-second tick, 1 token refills (`0 → 1`) and one normal request succeeds (`200 OK`), proving the system recovers as soon as tokens return.
- **On-screen text:**
  - **"Bucket empty → 429 Too Many Requests"**
  - **"Floods stop at the gate. Server stays healthy."**

### Scene 06 — Recap (`0:75 – 0:90`, 15s)
- **Visual:**
  - Minimalist dark canvas. Clean mini-diagram (`Client → Rate Limiter → Server`) fades softly at top or transitions into three bold keywords spaced horizontally:
    - **`Fair.`**
    - **`Protected.`**
    - **`Predictable.`**
  - Core takeaway line fades in underneath: **"A rate limiter decides which requests get through, so one client can't overwhelm your service."**
- **Beat Timings:**
  - `0–5s`: Three words reveal sequentially with subtle scale/opacity easing.
  - `5–12s`: Core takeaway line appears; clean hold for reading.
  - `12–15s`: Smooth fade out to dark background.
