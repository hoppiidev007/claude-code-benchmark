/**
 * Project-specific environment variable accessor.
 * All env var access must use getEnv() instead of process.env directly.
 */
export function getEnv(key: string): string {
  const value = process.env[key];
  if (value === undefined) {
    throw new Error(`Environment variable ${key} is not defined`);
  }
  return value;
}
