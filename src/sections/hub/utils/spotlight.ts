import { SPOTLIGHT_TOOLS, type SpotlightTool } from '@/sections/registry';

export function pickTwoTools(
  excludePaths: string[] = [],
  poolSource: readonly SpotlightTool[] = SPOTLIGHT_TOOLS,
  random: () => number = Math.random,
): [SpotlightTool, SpotlightTool] {
  const pool = [...poolSource];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const fresh = pool.filter((t) => !excludePaths.includes(t.path));
  const ordered = [...fresh, ...pool.filter((t) => excludePaths.includes(t.path))];
  return [ordered[0], ordered[1]];
}
