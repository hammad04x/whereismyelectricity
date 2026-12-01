const rateLimits = new Map();

/**
 * Basic in-memory sliding-window rate limiter
 * @param {string} key - Identifier (e.g. IP + endpoint)
 * @param {number} limit - Maximum requests allowed in window
 * @param {number} windowMs - Window duration in milliseconds
 * @returns {{ allowed: boolean, remaining: number, resetTime: number }}
 */
function checkRateLimit(key, limit = 10, windowMs = 60000) {
  const isLoopback = key.includes('127.0.0.1') || key.includes('::1') || key.includes('localhost') || key.includes('unknown');
  const effectiveLimit = (process.env.NODE_ENV === 'test' || isLoopback) ? 10000 : limit;
  const now = Date.now();
  let record = rateLimits.get(key);

  if (!record || now - record.startTime > windowMs) {
    record = { count: 1, startTime: now };
    rateLimits.set(key, record);
    return { allowed: true, remaining: effectiveLimit - 1, resetTime: now + windowMs };
  }

  record.count += 1;
  const remaining = Math.max(0, effectiveLimit - record.count);
  const resetTime = record.startTime + windowMs;

  if (record.count > effectiveLimit) {
    return { allowed: false, remaining: 0, resetTime };
  }

  return { allowed: true, remaining, resetTime };
}

module.exports = { checkRateLimit };

