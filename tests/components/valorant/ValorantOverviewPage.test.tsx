import { describe, expect, test } from 'bun:test';
import { screen, waitFor } from '@testing-library/react';
import { ValorantOverviewPage } from '@/sections/valorant/pages/ValorantOverviewPage';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('ValorantOverviewPage', () => {
  test('renders VALORANT toolkit cards and aligned 404/503 desktop filler cells', async () => {
    renderWithRouter(<ValorantOverviewPage />, '/valorant');

    await waitFor(() => expect(screen.getByText('VALORANT TOOLKIT')).toBeTruthy());
    expect(screen.getByText('04 ACTIVE')).toBeTruthy();
    expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy();
    expect(screen.getByText('503 // SERVICE_UNAVAILABLE')).toBeTruthy();
  });
});
