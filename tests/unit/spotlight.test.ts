import { describe, expect, test } from 'bun:test';
import { pickTwoItems } from '@/sections/hub/utils/spotlight';
import { SPOTLIGHT_TOOLS } from '@/sections/registry';

describe('pickTwoItems', () => {
  test('returns two distinct items from the spotlight pool', () => {
    const [first, second] = pickTwoItems(SPOTLIGHT_TOOLS, [], () => 0.5);
    expect(first.path).not.toBe(second.path);
  });

  test('prioritizes items not in excludePaths when rerolling', () => {
    const excluded = [SPOTLIGHT_TOOLS[0].path, SPOTLIGHT_TOOLS[1].path];
    const [first, second] = pickTwoItems(SPOTLIGHT_TOOLS, excluded, () => 0);
    expect(excluded).not.toContain(first.path);
    expect(excluded).not.toContain(second.path);
  });
});
