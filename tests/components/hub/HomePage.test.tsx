import { describe, expect, test } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { HomePage } from '@/sections/hub/pages/HomePage';
import { SECTIONS, type SectionDefinition } from '@/sections/registry';
import { renderWithRouter } from '../../helpers/renderWithRouter';

const EXTERNAL_SECTION: SectionDefinition = {
  id: '04',
  tag: '[EXT]',
  title: 'External Archive',
  path: 'https://example.com',
  displayPath: 'EXAMPLE.COM',
  accentClass: 'theme-sys',
  meta: 'EXTERNAL ↗',
  status: 'external',
  desc: 'External link card test fixture.',
};

describe('HomePage', () => {
  test('renders Telemetry, Spotlight with REROLL, complete 3-section row without fillers, and AI disclaimer', async () => {
    renderWithRouter(<HomePage />, '/');

    await waitFor(() => expect(screen.getByText("DISTURBO'S CORNER")).toBeTruthy());
    expect(screen.getByText('Dungeons & Dragons')).toBeTruthy();
    expect(screen.getByText('Nintendo DS')).toBeTruthy();
    expect(screen.getAllByText('LOCKED')).toHaveLength(2);
    expect(screen.getByText('GITHUB_REPO')).toBeTruthy();
    expect(screen.getByText('[NOTE // AI_ASSISTED_BUILD]')).toBeTruthy();
    expect(screen.getByText('READ_AI_STANCE')).toBeTruthy();
    expect(screen.queryByText('404 // SECTOR_NOT_FOUND')).toBeNull();
    expect(screen.queryByText('503 // SERVICE_UNAVAILABLE')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /REROLL/i }));
    expect(screen.getByText('// SPOTLIGHT · RANDOMIZED MODULES')).toBeTruthy();
  });

  test('renders external section cards and desktop fillers for uneven 3-column rows', async () => {
    renderWithRouter(<HomePage sections={[...SECTIONS, EXTERNAL_SECTION]} />, '/');

    await waitFor(() => expect(screen.getByText('External Archive')).toBeTruthy());
    expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy();
    expect(screen.getByText('503 // SERVICE_UNAVAILABLE')).toBeTruthy();
  });
});
