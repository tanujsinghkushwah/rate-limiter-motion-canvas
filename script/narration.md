# Spoken Narration & On-Screen Copy (Aligned to 90s Timeline)

> **Voice:** `en-US-BrianNeural` (natural `+0%` pace, mastered to `48 kHz` stereo WAV `-16 LUFS`)  
> **Audio File:** `audio/voiceover.wav` (copied to `motion/public/voiceover.wav` for editor preview)  
> **Audacity Labels:** `audio/audacity-labels.txt`

---

## Scene-Aligned Script & Timestamps

### Scene 01 — Hook (`0:00.00 – 0:08.00`, 8s)
- **`0:00.45 – 0:04.31`:** *"What happens if one user sends ten thousand requests to your server?"*
- **`0:04.80 – 0:07.70`:** *"Without limits, one client floods your API."*
- **On-screen:** `What if one user sends 10,000 requests?` • `1 client • no limits`

### Scene 02 — Problem (`0:08.00 – 0:20.00`, 12s)
- **`0:08.50 – 0:11.14`:** *"Your CPU spikes to one hundred percent."*
- **`0:12.10 – 0:15.82`:** *"The server throws a five-oh-three, and every other user times out."*
- **On-screen:** `Your backend gets overwhelmed.` • `CPU: 100%` • `Database stalled` • `Every other user suffers`

### Scene 03 — Solution (`0:20.00 – 0:30.00`, 10s)
- **`0:20.45 – 0:24.96`:** *"The fix is a rate limiter, a lightweight gatekeeper in front of your service..."*
- **`0:25.45 – 0:27.66`:** *"...that decides which requests get through."*
- **On-screen:** `Add a Rate Limiter.` • `Client → Rate Limiter → Backend Service`

### Scene 04 — Token Bucket (`0:30.00 – 1:00.00`, 30s)
- **`0:30.45 – 0:37.17` (Rules):** *"One popular approach is the token bucket. It holds up to five tokens, and refills one token every second."*
- **`0:37.90 – 0:43.20` (Burst):** *"Each request spends one token to pass, so short bursts still get a two hundred OK."*
- **`0:46.70 – 0:49.80` (Refill):** *"Pause for a moment, and the bucket steadily refills."*
- **`0:51.30 – 0:55.62` (Drain):** *"Send too many requests too fast, and the bucket drains down to zero."*
- **On-screen:** `How it works: Token Bucket` • `Capacity: 5 tokens` • `Refill: +1 / sec` • `1 req = 1 token`

### Scene 05 — Rejection (`1:00.00 – 1:15.00`, 15s)
- **`1:00.45 – 1:06.07` (Rejection):** *"When the bucket is empty, extra requests bounce back with a four twenty-nine, Too Many Requests."*
- **`1:08.50 – 1:14.38` (Recovery):** *"Floods stop at the gate, your server stays healthy, and traffic recovers as soon as a token refills."*
- **On-screen:** `Bucket empty = Rejected` • `429 Too Many Requests` • `Floods stop at the gate. Server stays healthy.`

### Scene 06 — Recap (`1:15.00 – 1:30.00`, 15s)
- **`1:15.70 – 1:19.06` (Pillars):** *"That keeps your system fair, protected, and predictable."*
- **`1:20.70 – 1:26.00` (Takeaway):** *"A rate limiter decides which requests get through, so one client can't overwhelm your service."*
- **On-screen:** `Fair. Protected. Predictable.` • `Token Bucket • HTTP 429`
