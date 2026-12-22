import { describe, expect, test } from 'bun:test';
import { buildSpotlightPool, SPOTLIGHT_POOL } from '@/sections/hub/data/spotlightPool';
import { SPOTLIGHT_TOOLS } from '@/sections/registry';

describe('hub/data/spotlightPool', () => {
  test('falls back to live tools only when no posts were baked into the build', () => {
    expect(SPOTLIGHT_POOL).toEqual(SPOTLIGHT_TOOLS);
  });

  test('appends blog posts as external [BLOG] items after the live tools', () => {
    const url = 'https://blog.disturbo.me/2023/01/post.html';
    const pool = buildSpotlightPool([{ title: 'Post', url, desc: 'First line.' }]);
    expect(pool).toHaveLength(SPOTLIGHT_TOOLS.length + 1);
    expect(pool.at(-1)).toEqual({
      sectionTag: '[BLOG]',
      accentClass: 'theme-sys',
      name: 'Post',
      path: url,
      desc: 'First line.',
      external: true,
    });
  });
});
