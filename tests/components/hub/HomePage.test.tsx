import { describe, expect, test } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { buildSpotlightPool } from '@/sections/hub/data/spotlightPool';
import { HomePage } from '@/sections/hub/pages/HomePage';
import { SECTIONS } from '@/sections/registry';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('HomePage', () => {
  test('renders Telemetry, Spotlight with REROLL, Section Matrix with same-tab Blog card, fillers, and AI disclaimer', async () => {
    renderWithRouter(<HomePage />, '/');

    await waitFor(() => expect(screen.getByText("DISTURBO'S CORNER")).toBeTruthy());
    expect(screen.getByText('Dungeons & Dragons')).toBeTruthy();
    expect(screen.getByText('Nintendo DS')).toBeTruthy();
    expect(screen.getAllByText('LOCKED')).toHaveLength(2);
    const blogCard = screen.getByRole('link', { name: /\[BLOG\]/i });
    expect(blogCard.getAttribute('href')).toBe('https://blog.disturbo.me');
    expect(blogCard.getAttribute('target')).toBeNull();
    expect(screen.getByText('GITHUB_REPO')).toBeTruthy();
    expect(screen.getByText('[NOTE // AI_ASSISTED_BUILD]')).toBeTruthy();
    expect(screen.getByText('READ_AI_STANCE')).toBeTruthy();
    expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy();
    expect(screen.getByText('503 // SERVICE_UNAVAILABLE')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /REROLL/i }));
    expect(screen.getByText('// SPOTLIGHT · RANDOMIZED MODULES')).toBeTruthy();
  });

  test('renders blog posts in the Spotlight as same-tab links', async () => {
    const url = 'https://blog.disturbo.me/2023/01/post.html';
    const pool = buildSpotlightPool([{ title: 'Test Post', url, desc: 'First line.' }]);
    renderWithRouter(<HomePage spotlightPool={pool.slice(-2)} />, '/');

    const postCard = await screen.findByRole('link', { name: /Test Post/ });
    expect(postCard.getAttribute('href')).toBe(url);
    expect(postCard.getAttribute('target')).toBeNull();
    expect(postCard.textContent).toContain('[BLOG]');
    expect(postCard.textContent).toContain('First line.');
  });

  test('omits desktop fillers when section count fills complete 3-column rows', async () => {
    renderWithRouter(<HomePage sections={SECTIONS.slice(0, 3)} />, '/');

    await waitFor(() => expect(screen.getByText("DISTURBO'S CORNER")).toBeTruthy());
    expect(screen.queryByText('404 // SECTOR_NOT_FOUND')).toBeNull();
    expect(screen.queryByText('503 // SERVICE_UNAVAILABLE')).toBeNull();
  });
});
