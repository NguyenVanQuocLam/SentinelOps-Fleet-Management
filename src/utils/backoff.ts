export const RETRY_LIMIT = 8
export const BACKOFF_BASE_MS = 1000
export const BACKOFF_MAX_MS = 30_000

export function nextDelay(
  attempt: number,
  base = BACKOFF_BASE_MS,
  max = BACKOFF_MAX_MS,
): number {
  const safeAttempt = Math.max(0, attempt)
  return Math.min(max, base * 2 ** safeAttempt)
}
