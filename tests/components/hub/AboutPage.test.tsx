import { describe, expect, test } from 'bun:test';
import { screen, waitFor } from '@testing-library/react';
import { AboutPage } from '@/sections/hub/pages/AboutPage';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('AboutPage', () => {
  test('renders profile, avatar, social links, and origin panels', async () => {
    renderWithRouter(<AboutPage />, '/about');

    await waitFor(() => expect(screen.getByText('ABOUT DISTURBO')).toBeTruthy());
    expect(screen.getByAltText('Disturbo avatar')).toBeTruthy();
    expect(screen.getByText('GITHUB_REPO (GPL-3.0)')).toBeTruthy();
    expect(screen.getByText('[04 // AI_STANCE]')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Stance on AI' })).toBeTruthy();
  });
});
