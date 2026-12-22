import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';
import {
  BLOG_FEED_URL,
  fetchBlogPosts,
  MAX_BLOG_POSTS,
  parseBlogFeed,
} from '../../scripts/blog/fetchBlogPosts';

function entry(title: string, href: string, summary = 'Summary.') {
  return {
    title: { $t: title },
    summary: { $t: summary },
    link: [
      { rel: 'self', href: 'https://www.blogger.com/feeds/1' },
      { rel: 'alternate', href },
    ],
  };
}

const POST_URL = 'https://blog.disturbo.me/2023/01/post.html';
const FEED = { feed: { entry: [entry('Post', POST_URL)] } };
const okResponse = () => Promise.resolve(Response.json(FEED));
const badResponse = () => Promise.resolve(new Response('', { status: 503 }));

afterEach(() => {
  mock.restore();
});

describe('scripts/blog/fetchBlogPosts', () => {
  test('parseBlogFeed maps entries, collapses whitespace, and shortens long summaries', () => {
    const [post] = parseBlogFeed({
      feed: { entry: [entry('  A \n title ', POST_URL, 'word '.repeat(80))] },
    });
    expect(post.title).toBe('A title');
    expect(post.url).toBe(POST_URL);
    expect(post.desc.length).toBeLessThanOrEqual(161);
    expect(post.desc.endsWith('word…')).toBe(true);
  });

  test('parseBlogFeed skips untitled, linkless, and off-blog entries and caps the count', () => {
    expect(
      parseBlogFeed({
        feed: {
          entry: [
            {},
            entry('', POST_URL),
            entry('Off-site', 'https://blog.disturbo.me.example.com/post.html'),
            entry('Script', 'javascript:alert(1)'),
          ],
        },
      }),
    ).toEqual([]);
    const many = Array.from({ length: MAX_BLOG_POSTS + 2 }, (_, i) => entry(`P${i}`, POST_URL));
    expect(parseBlogFeed({ feed: { entry: many } })).toHaveLength(MAX_BLOG_POSTS);
  });

  test('parseBlogFeed accepts an empty blog but rejects a malformed response', () => {
    expect(parseBlogFeed({ feed: {} })).toEqual([]);
    expect(() => parseBlogFeed({})).toThrow(/no "feed" object/);
    expect(() => parseBlogFeed(null)).toThrow(/no "feed" object/);
  });

  test('fetchBlogPosts retries after a failure and returns the parsed posts', async () => {
    const fetchFn = mock(okResponse).mockImplementationOnce(badResponse);
    const posts = await fetchBlogPosts({ fetchFn, retryDelayMs: 0 });
    expect(posts).toEqual([{ title: 'Post', url: POST_URL, desc: 'Summary.' }]);
    expect(fetchFn).toHaveBeenCalledTimes(2);
    expect((fetchFn.mock.calls as unknown[][])[0][0]).toBe(BLOG_FEED_URL);
  });

  test('fetchBlogPosts warns and returns no posts when the feed is optional', async () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    expect(await fetchBlogPosts({ fetchFn: badResponse, retryDelayMs: 0 })).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  test('fetchBlogPosts throws when the feed is required', async () => {
    const run = fetchBlogPosts({ fetchFn: badResponse, retryDelayMs: 0, required: true });
    await expect(run).rejects.toThrow(/HTTP 503/);
  });
});
