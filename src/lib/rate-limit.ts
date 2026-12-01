import "server-only";
import { headers } from "next/headers";

/**
 * Small in-memory sliding-window rate limiter.
 * Fine for a single Node.js instance; use Redis (e.g. Upstash) when running
 * several instances behind a load balancer.
 */
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): { ok: boolean; retryAfterMs: number } {
  // Only for automated end-to-end test runs — never set this in production.
  if (process.env.DISABLE_RATE_LIMIT === "1" && process.env.NODE_ENV !== "production") {
    return { ok: true, retryAfterMs: 0 };
  }
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfterMs: windowMs - (now - hits[0]) };
  }
  hits.push(now);
  buckets.set(key, hits);

  // Opportunistic clean-up so the map can't grow forever.
  if (buckets.size > 10_000) {
    for (const [k, v] of buckets) {
      if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
    }
  }
  return { ok: true, retryAfterMs: 0 };
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

/** Test helper. */
export function resetRateLimits() {
  buckets.clear();
}
