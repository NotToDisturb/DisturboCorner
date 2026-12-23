import { BLOG_URL, type BlogPost } from '../../src/sections/registry';
import { type ReadFeedOptions, readFeed } from './readFeed';

/** Newest posts baked into the Hub Spotlight; capped so posts never crowd out the tools. */
export const MAX_BLOG_POSTS = 4;
export const BLOG_FEED_URL = `${BLOG_URL}/feeds/posts/summary?alt=json&max-results=${MAX_BLOG_POSTS}`;

const MAX_DESC_LENGTH = 160;

interface FeedText {
  $t?: string;
}

interface FeedEntry {
  title?: FeedText;
  summary?: FeedText;
  link?: { rel: string; href: string }[];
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

/** Never throws: if the feed stays unreachable, the site builds without blog posts. */
export async function fetchBlogPosts(options: ReadFeedOptions): Promise<BlogPost[]> {
  return (await readFeed(BLOG_FEED_URL, parseBlogFeed, options)) ?? [];
}
