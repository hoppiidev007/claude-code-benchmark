import { logger } from "./logger";

/**
 * Wrapper for async error handling.
 * All async operations must be wrapped with this.
 */
export async function handleAsyncError<T>(
  fn: () => Promise<T>,
  fallback?: T
): Promise<T | undefined> {
  try {
    return await fn();
  } catch (error) {
    logger.error("Async operation failed", error);
    return fallback;
  }
}
