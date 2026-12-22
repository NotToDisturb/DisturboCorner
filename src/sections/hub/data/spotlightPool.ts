import { type BlogPost, SPOTLIGHT_TOOLS, type SpotlightItem } from '@/sections/registry';

// Replaced at build time by `define` in vite.config.ts; absent under `bun test`.
declare const __BLOG_POSTS__: readonly BlogPost[] | undefined;

const BLOG_POSTS = typeof __BLOG_POSTS__ === 'undefined' ? [] : __BLOG_POSTS__;

export function buildSpotlightPool(posts: readonly BlogPost[] = BLOG_POSTS): SpotlightItem[] {
  return [
    ...SPOTLIGHT_TOOLS,
    ...posts.map((post) => ({
      sectionTag: '[BLOG]',
      accentClass: 'theme-sys',
      name: post.title,
      path: post.url,
      desc: post.desc,
      external: true,
    })),
  ];
}

export const SPOTLIGHT_POOL: readonly SpotlightItem[] = buildSpotlightPool();
