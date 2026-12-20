import { describe, expect, test } from 'bun:test';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT_DIR = join(import.meta.dir, '..', '..');

function walkFiles(dir: string, exts: string[]): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      results.push(...walkFiles(full, exts));
    } else if (exts.some((ext) => full.endsWith(ext))) {
      results.push(full);
    }
  }
  return results;
}

describe('Repository invariants', () => {
  test('Blogger compatibility assets, blog generator sources, and CNAME remain intact', () => {
    const preserved = [
      'public/CNAME',
      'public/assets/icons/icon.png',
      'public/assets/icons/twitch.png',
      'public/assets/icons/twitter.png',
      'public/assets/icons/youtube.png',
      'scripts/blog/buildBlogAssets.ts',
      'scripts/blog/contempo-overrides.css',
    ];
    for (const rel of preserved) {
      expect(existsSync(join(ROOT_DIR, rel))).toBe(true);
    }
  });

  test('src/ and blog CSS contain zero rounded-* classes, blur box-shadows, or border-radius > 0', () => {
    const files = [
      ...walkFiles(join(ROOT_DIR, 'src'), ['.ts', '.tsx', '.css']),
      join(ROOT_DIR, 'scripts', 'blog', 'contempo-overrides.css'),
    ];
    const forbidden = /rounded-|box-shadow:(?!\s*none)|border-radius:(?!\s*0px)/g;
    const violations: string[] = [];

    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      const matches = content.match(forbidden);
      if (matches) {
        violations.push(`${file}: ${matches.join(', ')}`);
      }
    }

    expect(violations).toEqual([]);
  });
});
