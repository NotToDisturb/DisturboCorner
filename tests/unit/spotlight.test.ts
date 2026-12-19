import { describe, expect, test } from 'bun:test';
import { pickTwoTools } from '@/sections/hub/utils/spotlight';
import { SPOTLIGHT_TOOLS } from '@/sections/registry';

describe('pickTwoTools', () => {
  test('returns two distinct tools from the spotlight pool', () => {
    const [first, second] = pickTwoTools([], SPOTLIGHT_TOOLS, () => 0.5);
    expect(first.path).not.toBe(second.path);
  });

  test('prioritizes tools not in excludePaths when rerolling', () => {
    const excluded = [SPOTLIGHT_TOOLS[0].path, SPOTLIGHT_TOOLS[1].path];
    const [first, second] = pickTwoTools(excluded, SPOTLIGHT_TOOLS, () => 0);
    expect(excluded).not.toContain(first.path);
    expect(excluded).not.toContain(second.path);
  });
});
