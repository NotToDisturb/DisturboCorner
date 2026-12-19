import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { HudField, HudInput, HudTextarea } from '@/common/components/ui/HudField';

describe('HudField, HudInput & HudTextarea', () => {
  test('renders label, optional meta counter, input, and textarea', () => {
    render(
      <div>
        <HudField htmlFor="f-in" label="ALPHA" meta="0/10">
          <HudInput id="f-in" value="" onChange={() => {}} />
        </HudField>
        <HudField label="BETA">
          <HudTextarea value="notes" onChange={() => {}} />
        </HudField>
      </div>,
    );

    expect(screen.getByLabelText('ALPHA')).toBeTruthy();
    expect(screen.getByText('0/10')).toBeTruthy();
    expect(screen.getByDisplayValue('notes')).toBeTruthy();
  });
});
