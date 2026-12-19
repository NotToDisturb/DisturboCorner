import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { ValorantLegalPage } from '@/sections/valorant/pages/ValorantLegalPage';

describe('ValorantLegalPage', () => {
  test('renders Riot policy, asset credits, Backgrounds archive link, and GPL-3.0 license', () => {
    render(<ValorantLegalPage />);

    expect(screen.getByText('LEGAL & ASSET CREDITS')).toBeTruthy();
    expect(screen.getByText('GOOGLE_DRIVE_FOLDER')).toBeTruthy();
    expect(screen.getByText('SOURCE_REPO')).toBeTruthy();
  });
});
