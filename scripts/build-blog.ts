import { join } from 'node:path';
import { writeBlogAssets } from './blog/buildBlogAssets';

const OUT_DIR = join(import.meta.dir, '..', 'dist', 'blog');
const written = await writeBlogAssets(OUT_DIR);
console.log(`[build:blog] Generated ${written.length} Blogger assets in ${OUT_DIR}`);
