import { describe, expect, test } from 'bun:test';
import { screen, waitFor } from '@testing-library/react';
import { NotFoundPage } from '@/sections/hub/pages/NotFoundPage';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('NotFoundPage', () => {
  test('renders 404 header, navigation links, and YouTube embed', async () => {
    renderWithRouter(<NotFoundPage />, '/');

    await waitFor(() => expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy());
    expect(screen.getByTitle("Got lost? | Disturbo's corner")).toBeTruthy();
    expect(screen.getByText('RETURN_TO_INDEX')).toBeTruthy();
  });
});
