import { describe, expect, test } from 'bun:test';
import { screen, waitFor } from '@testing-library/react';
import { ValorantLayout } from '@/sections/valorant/layout/ValorantLayout';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('ValorantLayout', () => {
  test('renders VALORANT TopBar sub-nav, children, and Riot Legal Jibber Jabber footer', async () => {
    renderWithRouter(
      <ValorantLayout>
        <div>VALORANT_TOOL_SLOT</div>
      </ValorantLayout>,
      '/valorant',
    );

    await waitFor(() => expect(screen.getByText('VALORANT_TOOL_SLOT')).toBeTruthy());
    expect(screen.getByText('[VALORANT]')).toBeTruthy();
    expect(screen.getByText(/Legal Jibber Jabber/i)).toBeTruthy();
  });
});
