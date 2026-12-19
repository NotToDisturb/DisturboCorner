import { describe, expect, test } from 'bun:test';
import { screen, waitFor } from '@testing-library/react';
import { HubLayout } from '@/sections/hub/layout/HubLayout';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('HubLayout', () => {
  test('renders TopBar, children, and neutral Hub footer without Riot disclaimer', async () => {
    renderWithRouter(
      <HubLayout>
        <div>HUB_BODY_CONTENT</div>
      </HubLayout>,
      '/',
    );

    await waitFor(() => expect(screen.getByText('HUB_BODY_CONTENT')).toBeTruthy());
    expect(screen.getByText('DISTURBO.ME // HUB')).toBeTruthy();
    expect(screen.queryByText(/Riot Games/i)).toBeNull();
  });
});
