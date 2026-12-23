import { OG_IMAGES } from '../../src/sections/registry';
import { fetchBlogCards } from '../blog/blogCards';
import { type OpenCards, saveCard, withCardBrowser } from './cardPage';

// Last step of `bun run build`: draws the link preview pictures from scripts/og/cards.tsx into
// dist/. A page card that fails stops the build; blog cards only warn (see docs/BLOGGER.md).
async function renderBlogCards(open: OpenCards): Promise<number> {
  try {
    const cards = await fetchBlogCards({});
    if (cards.length === 0) return 0;
    const page = await open(cards);
    for (const [index, card] of cards.entries()) {
      await saveCard(page, `blog-${index}`, card.path);
    }
    return cards.length;
  } catch (error) {
    console.warn(`[og] Building without some blog cards: ${error}`);
    return 0;
  }
}

await withCardBrowser(async (open) => {
  const page = await open();
  for (const name of OG_IMAGES) {
    await saveCard(page, name, `assets/og/${name}.jpg`);
  }
  const blogCount = await renderBlogCards(open);
  console.log(`[og] Drew ${OG_IMAGES.length} page cards + ${blogCount} blog cards in dist/`);
});
