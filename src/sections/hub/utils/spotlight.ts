import type { SpotlightItem } from '@/sections/registry';

export function pickTwoItems(
  poolSource: readonly SpotlightItem[],
  excludePaths: string[] = [],
  random: () => number = Math.random,
): [SpotlightItem, SpotlightItem] {
  const pool = [...poolSource];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const fresh = pool.filter((t) => !excludePaths.includes(t.path));
  const ordered = [...fresh, ...pool.filter((t) => excludePaths.includes(t.path))];
  return [ordered[0], ordered[1]];
}
