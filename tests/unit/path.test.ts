import { describe, expect, test } from 'bun:test';
import { normalizePath } from '@/common/utils/path';

describe('normalizePath', () => {
  test('strips trailing slashes while preserving the root path', () => {
    expect(normalizePath('/about/')).toBe('/about');
    expect(normalizePath('/valorant/emails//')).toBe('/valorant/emails');
    expect(normalizePath('/about')).toBe('/about');
    expect(normalizePath('/')).toBe('/');
  });
});
