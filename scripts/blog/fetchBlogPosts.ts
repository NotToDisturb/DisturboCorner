import { BLOG_URL, type BlogPost } from '../../src/sections/registry';

/** Newest posts baked into the Hub Spotlight; capped so posts never crowd out the tools. */
export const MAX_BLOG_POSTS = 4;
export const BLOG_FEED_URL = `${BLOG_URL}/feeds/posts/summary?alt=json&max-results=${MAX_BLOG_POSTS}`;

const MAX_DESC_LENGTH = 160;
const REQUEST_TIMEOUT_MS = 10_000;

interface FeedText {
  $t?: string;
}

interface FeedEntry {
  title?: FeedText;
  summary?: FeedText;
  link?: { rel: string; href: string }[];
}

interface FetchBlogPostsOptions {
  /** Throw when the feed stays unreachable (deploys) instead of building without posts. */
  required?: boolean;
  fetchFn?: (url: string, init?: RequestInit) => Promise<Response>;
  attempts?: number;
  retryDelayMs?: number;
}

function cleanText(value = ''): string {
  return value.replace(/\s+/g, ' ').trim();
}

function shorten(text: string): string {
  if (text.length <= MAX_DESC_LENGTH) return text;
  return `${text.slice(0, MAX_DESC_LENGTH).replace(/\s+\S*$/, '')}…`;
}

export function parseBlogFeed(data: unknown): BlogPost[] {
  const feed = (data as { feed?: { entry?: FeedEntry[] } } | null)?.feed;
  if (!feed) throw new Error('Blogger feed response has no "feed" object');

  const posts = (feed.entry ?? []).flatMap((entry) => {
    const title = cleanText(entry.title?.$t);
    const url = entry.link?.find((link) => link.rel === 'alternate')?.href;
    if (!title || !url?.startsWith(`${BLOG_URL}/`)) return [];
    return [{ title, url, desc: shorten(cleanText(entry.summary?.$t)) }];
  });
  return posts.slice(0, MAX_BLOG_POSTS);
}

export async function fetchBlogPosts({
  required = false,
  fetchFn = fetch,
  attempts = 3,
  retryDelayMs = 2_000,
}: FetchBlogPostsOptions): Promise<BlogPost[]> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetchFn(BLOG_FEED_URL, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return parseBlogFeed(await response.json());
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await new Promise((done) => setTimeout(done, retryDelayMs));
    }
  }

  const message = `[blog-posts] Could not read ${BLOG_FEED_URL}: ${lastError}`;
  if (required) throw new Error(message);
  console.warn(`${message}. Building without blog posts in the Spotlight.`);
  return [];
}
