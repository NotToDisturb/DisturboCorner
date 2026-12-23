import { afterEach, describe, expect, mock, spyOn, test } from 'bun:test';
import { readFeed } from '../../scripts/blog/readFeed';

const URL_UNDER_TEST = 'https://blog.disturbo.me/feed';
const badResponse = () => Promise.resolve(new Response('', { status: 503 }));

afterEach(() => {
  mock.restore();
});

describe('scripts/blog/readFeed', () => {
  test('retries after a failure and returns the parsed value', async () => {
    const fetchFn = mock(() => Promise.resolve(Response.json({ n: 2 }))).mockImplementationOnce(
      badResponse,
    );
    const parse = (data: unknown) => (data as { n: number }).n * 2;
    expect(await readFeed(URL_UNDER_TEST, parse, { fetchFn, retryDelayMs: 0 })).toBe(4);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  test('warns once and returns null when the feed stays down', async () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    const options = { fetchFn: badResponse, retryDelayMs: 0 };
    expect(await readFeed(URL_UNDER_TEST, (data) => data, options)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('HTTP 503');
  });
});
