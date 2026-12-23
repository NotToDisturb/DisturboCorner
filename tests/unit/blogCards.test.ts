import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { fetchBlogCards, parseBlogCards } from '../../scripts/blog/blogCards';

const CARD = '<img src="https://disturbo.me/blog/og/my-card.jpg" style="display:none" />';
const feed = (content?: string) => ({
  feed: {
    entry: [
      { title: { $t: ' My post ' }, content: content === undefined ? content : { $t: content } },
    ],
  },
});
const artOf = (content: string) => parseBlogCards(feed(content))[0].art;

afterEach(() => {
  mock.restore();
});

describe('scripts/blog/blogCards', () => {
  test('draws a card at the address the post asks for', () => {
    expect(parseBlogCards(feed(CARD))).toEqual([
      { title: 'My post', art: null, path: 'blog/og/my-card.jpg' },
    ]);
    const nested = "<img style='display:none' src='https://disturbo.me/blog/og/2026/omen_2.jpg'>";
    expect(parseBlogCards(feed(nested))[0].path).toBe('blog/og/2026/omen_2.jpg');
  });

  test('draws nothing for posts that do not ask', () => {
    expect(parseBlogCards(feed('<img src="https://a.test/x.png">'))).toEqual([]);
    expect(parseBlogCards(feed())).toEqual([]);
    expect(parseBlogCards({ feed: {} })).toEqual([]);
  });

  test('warns and skips unsafe or unsupported card names', () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const names = ['../../index.jpg', 'a/../b.jpg', 'card.png', 'my card.jpg', '/x.jpg', ''];
    for (const name of names) {
      const tag = `<img src="https://disturbo.me/blog/og/${name}">`;
      expect(parseBlogCards(feed(tag))).toEqual([]);
    }
    expect(warn).toHaveBeenCalledTimes(names.length);
  });

  test('uses data-art when given, or else the first visible picture', () => {
    const picture = '<p><img alt="" src="https://a.test/x.png?a=1&amp;b=2"></p>';
    expect(artOf(CARD + picture)).toBe('https://a.test/x.png?a=1&b=2');
    const withArt = CARD.replace('<img', '<img data-art="/assets/disturbo.png"');
    expect(artOf(withArt + picture)).toBe('/assets/disturbo.png');
  });

  test('asks the Blogger image host for a large version', () => {
    const host = 'https://blogger.googleusercontent.com/img';
    expect(artOf(`${CARD}<img src="${host}/b/abc/w595-h251/test.png">`)).toBe(
      `${host}/b/abc/s1600/test.png`,
    );
    expect(artOf(`${CARD}<img src="${host}/a/abc=w640-h270">`)).toBe(`${host}/a/abc=s1600`);
  });

  test('fetchBlogCards returns cards, or none when the feed is down', async () => {
    spyOn(console, 'warn').mockImplementation(() => {});
    const ok = () => Promise.resolve(Response.json(feed(CARD)));
    const bad = () => Promise.resolve(new Response('', { status: 503 }));
    expect(await fetchBlogCards({ fetchFn: ok })).toHaveLength(1);
    expect(await fetchBlogCards({ fetchFn: bad, retryDelayMs: 0 })).toEqual([]);
  });
});
