/**
 * Project-specific HTTP client wrapper.
 * All HTTP requests must use this instead of raw fetch().
 */
export async function fetchClient<T = unknown>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });
  if (!res.ok) {
    throw new Error(`fetchClient error: ${res.status} ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}
