export interface ReadFeedOptions {
  fetchFn?: (url: string, init?: RequestInit) => Promise<Response>;
  attempts?: number;
  retryDelayMs?: number;
  timeoutMs?: number;
}

/** Fetches and parses a Blogger JSON feed with retries; resolves to `null` if it stays down. */
export async function readFeed<T>(
  url: string,
  parse: (data: unknown) => T,
  { fetchFn = fetch, attempts = 3, retryDelayMs = 2_000, timeoutMs = 10_000 }: ReadFeedOptions,
): Promise<T | null> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetchFn(url, { signal: AbortSignal.timeout(timeoutMs) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parse(await response.json());
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((done) => setTimeout(done, retryDelayMs));
    }
  }
  console.warn(`[blog-feed] Could not read ${url}: ${lastError}`);
  return null;
}
