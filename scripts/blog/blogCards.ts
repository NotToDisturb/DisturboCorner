import { BLOG_URL, SITE_URL } from '../../src/sections/registry';
import { type ReadFeedOptions, readFeed } from './readFeed';

export interface BlogCard {
  title: string;
  /** Picture inside the card: the post's `data-art`, or else its first visible picture */
  art: string | null;
  /** Path under dist/ and SITE_URL, chosen by the post */
  path: string;
}

export const CARD_URL_PREFIX = `${SITE_URL}/blog/og/`;
const FULL_FEED_URL = `${BLOG_URL}/feeds/posts/default?alt=json&max-results=150`;

function attribute(tag: string, name: string): string {
  const value = tag.match(new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i'));
  return (value?.[1] ?? value?.[2] ?? '').replaceAll('&amp;', '&').trim();
}

/** Blogger embeds downsized pictures; ask its image host for a large one instead. */
function largeImage(src: string): string {
  if (!/^https:\/\/[^/]+\.(googleusercontent|blogspot)\.com\//.test(src)) return src;
  return src
    .replace(/\/[swh]\d+[^/]*\/([^/]+)$/, '/s1600/$1')
    .replace(/=[swh]\d+[^/=]*$/, '=s1600');
}

/**
 * A post asks for a card with a hidden picture that points at the address it wants:
 * `<img src="https://disturbo.me/blog/og/my-card.jpg" style="display:none" />`.
 * Posts without one get no card.
 */
export function parseBlogCards(data: unknown): BlogCard[] {
  const { feed } = data as {
    feed: { entry?: { title: { $t: string }; content?: { $t: string } }[] };
  };
  return (feed.entry ?? []).flatMap((entry) => {
    const title = entry.title.$t.trim();
    const tags = entry.content?.$t.match(/<img\b[^>]*>/gi) ?? [];
    const cardTag = tags.find((tag) => attribute(tag, 'src').startsWith(CARD_URL_PREFIX));
    if (!cardTag) return [];

    const name = attribute(cardTag, 'src').slice(CARD_URL_PREFIX.length);
    if (!/^[\w-]+(\/[\w-]+)*\.jpg$/.test(name)) {
      console.warn(
        `[blog-cards] "${title}" asks for "${name}". Use letters, numbers, - and _, ending in .jpg`,
      );
      return [];
    }

    const firstPicture = tags
      .map((tag) => attribute(tag, 'src'))
      .find((src) => src && !src.startsWith(CARD_URL_PREFIX));
    const art = attribute(cardTag, 'data-art') || firstPicture;
    return [{ title, art: art ? largeImage(art) : null, path: `blog/og/${name}` }];
  });
}

/** Full posts can embed megabytes of pictures, hence the longer timeout. */
export async function fetchBlogCards(options: ReadFeedOptions): Promise<BlogCard[]> {
  return (await readFeed(FULL_FEED_URL, parseBlogCards, { timeoutMs: 60_000, ...options })) ?? [];
}
