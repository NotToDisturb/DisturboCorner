import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { HudToggle } from '@/common/components/ui/HudToggle';

describe('HudToggle', () => {
  test('toggles top-accent and left-accent variants via Base UI Toggle', () => {
    const onTop = mock((_v: boolean) => {});
    const onLeft = mock((_v: boolean) => {});

    render(
      <div>
        <HudToggle pressed={false} onPressedChange={onTop} accentEdge="top">
          TOP_TOGGLE
        </HudToggle>
        <HudToggle pressed={true} onPressedChange={onLeft} accentEdge="left">
          LEFT_TOGGLE
        </HudToggle>
      </div>,
    );

    fireEvent.click(screen.getByText('TOP_TOGGLE'));
    fireEvent.click(screen.getByText('LEFT_TOGGLE'));

    expect(onTop).toHaveBeenCalledWith(true);
    expect(onLeft).toHaveBeenCalledWith(false);
  });
});
