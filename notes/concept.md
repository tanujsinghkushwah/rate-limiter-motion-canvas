# Rate Limiters & the Token Bucket Algorithm — Concept Draft

> **Status:** Draft for human technical review (Step 2)  
> **Target Audience:** Junior to mid-level backend developers  
> **Core Takeaway:** *A rate limiter decides which requests get through, so one client can't overwhelm your service.*  
> **Production Note:** Video will have **no voiceover audio** — explanations in later steps will rely on clean visuals, motion, and concise on-screen text.

---

## 1. Why Rate Limiters Exist

Without a limit on how often a client can call your API, a single client can degrade the system for everyone—either maliciously or by accident (for example, a buggy retry loop on a frontend or mobile app).

Rate limiters solve three main problems:

1. **Abuse & Overload Prevention:** Stop brute-force attempts, scraping, and request floods before they exhaust server CPU, worker threads, or database connections.
2. **Fairness (Noisy Neighbor Protection):** Prevent one heavy user or tenant from consuming all capacity and slowing down responses for every other user.
3. **Predictable Backend Health:** Keep traffic within what your downstream services and databases can safely handle, avoiding cascading timeouts and crashes.

---

## 2. Where a Rate Limiter Sits

A rate limiter acts as a gatekeeper **in front of** your application logic:

```text
Client  ──▶  API Gateway / Rate Limiter  ──▶  Backend Service  ──▶  Database
                   │
                   └── (if over limit) ──▶ Reject early: HTTP 429 Too Many Requests
```

Because rejected requests are stopped at the edge/gateway before hitting your handlers or database, the cost of rejecting excess traffic stays very small.

---

## 3. How the Token Bucket Algorithm Works

The **Token Bucket** is one of the most common rate-limiting algorithms because it enforces a steady long-term rate while still allowing short bursts of legitimate traffic.

Each client (tracked by IP address, API key, or user ID) has a logical bucket with three simple rules:

1. **Fixed Capacity:** The bucket can hold at most $N$ tokens (for example, **5 tokens**).
2. **Constant Refill Rate:** Tokens are added at a steady rate (for example, **1 token per second**). If the bucket is already full, extra tokens are discarded—the count never exceeds capacity.
3. **Consume on Request:**
   - **Token available ($\ge 1$):** Remove 1 token and let the request pass to the backend (`200 OK`).
   - **Bucket empty ($0$ tokens):** Reject the request immediately with **`HTTP 429 Too Many Requests`** (commonly paired with a `Retry-After` header indicating when the client can retry).

### Why developers like Token Bucket
- **Short bursts are allowed:** If a client is idle and their bucket fills to 5 tokens, they can send 5 requests immediately without getting blocked.
- **Sustained floods are capped:** Once those 5 tokens are spent, requests can only succeed at the refill rate (1 per second); anything faster gets `429` rejections.

---

## 4. Real-World Analogy

Imagine a **ticket jar at a popular coffee counter** (or ride booth):

- The jar holds **at most 5 tickets** (bucket capacity = 5).
- Every second, a staff member drops **1 new ticket** into the jar—unless it's already full (refill rate = 1/sec).
- Every customer who wants to place an order must **take 1 ticket** from the jar:
  - If 5 friends walk up together when the jar is full, all 5 get served right away (a short burst).
  - If 20 more people rush in immediately after, the jar is empty—they are politely turned away (`HTTP 429 Too Many Requests`) until new tickets are added.

---

## 5. Out of Scope for This Video

To keep the explainer focused and under 90 seconds, these topics are reserved for future videos:
- Sliding window / fixed window counters
- Leaky bucket vs. token bucket comparison
- Distributed rate limiting across multiple servers (e.g., with Redis)
