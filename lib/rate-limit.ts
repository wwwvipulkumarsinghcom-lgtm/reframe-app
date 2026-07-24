// In-memory rate limiter with automatic bucket cleanup to prevent memory leaks.
// Good for single-instance deployments (capstone). For multi-instance production,
// replace with a Redis-backed solution like Upstash.

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

// Clean up expired buckets every 5 minutes to prevent unbounded memory growth
// (important for a long-running server receiving many unique IPs)
setInterval(() => {
  const now = Date.now();
  for (const [key, bucket] of buckets.entries()) {
    if (now > bucket.resetAt) buckets.delete(key);
  }
}, 5 * 60 * 1000);

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { success: boolean; remaining: number } {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || now > bucket.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1 };
  }

  if (bucket.count >= limit) {
    return { success: false, remaining: 0 };
  }

  bucket.count += 1;
  return { success: true, remaining: limit - bucket.count };
}
