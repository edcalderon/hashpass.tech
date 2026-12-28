// Older rows can contain timestamps written by PostgreSQL while the app host clock lagged.
const MAX_FUTURE_LAST_SEEN_SKEW_MS = 60_000;

export function inferenceSessionExpired(
  nowMs: number,
  lastSeenAtMs: number,
  absoluteExpiresAtMs: number,
  idleTtlMs: number,
): boolean {
  if (![nowMs, lastSeenAtMs, absoluteExpiresAtMs, idleTtlMs].every(Number.isFinite) || idleTtlMs < 0) {
    return true;
  }

  if (nowMs >= absoluteExpiresAtMs) return true;
  if (lastSeenAtMs - nowMs > MAX_FUTURE_LAST_SEEN_SKEW_MS) return true;

  const idleElapsedMs = Math.max(0, nowMs - lastSeenAtMs);
  return idleElapsedMs >= idleTtlMs;
}
