export function inferenceSessionExpired(
  nowMs: number,
  lastSeenAtMs: number,
  absoluteExpiresAtMs: number,
  idleTtlMs: number,
): boolean {
  if (![nowMs, lastSeenAtMs, absoluteExpiresAtMs, idleTtlMs].every(Number.isFinite) || idleTtlMs < 0) {
    return true;
  }

  return nowMs < lastSeenAtMs || nowMs >= absoluteExpiresAtMs || nowMs - lastSeenAtMs >= idleTtlMs;
}
