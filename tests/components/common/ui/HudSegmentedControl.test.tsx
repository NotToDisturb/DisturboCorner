import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { HudSegmentedControl } from '@/common/components/ui/HudSegmentedControl';

describe('HudSegmentedControl', () => {
  test('renders options, marks active pressed option, and calls onChange', () => {
    const onChange = mock((_v: 'a' | 'b') => {});
    render(
      <HudSegmentedControl
        ariaLabel="Mode"
        value="a"
        options={[
          { value: 'a', label: 'OPT_A' },
          { value: 'b', label: 'OPT_B' },
        ]}
        onChange={onChange}
      />,
    );

    expect(screen.getByText('OPT_A').getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('OPT_B').getAttribute('aria-pressed')).toBe('false');

    fireEvent.click(screen.getByText('OPT_B'));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
