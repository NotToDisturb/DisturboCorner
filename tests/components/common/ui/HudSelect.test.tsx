import { describe, expect, mock, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HudSelect } from '@/common/components/ui/HudSelect';

const TEST_GROUPS = [
  {
    label: 'Group One',
    options: [
      { value: 'one', label: 'Option One' },
      { value: 'two', label: 'Option Two' },
    ],
  },
  {
    label: 'Group Two',
    options: [{ value: 'three', label: 'Option Three' }],
  },
];

describe('HudSelect', () => {
  test('opens Base UI popup, selects option, closes, and supports disabled state', async () => {
    const onChange = mock((_v: string) => {});
    const { rerender } = render(
      <HudSelect
        id="test-select"
        ariaLabel="Test selector"
        value="one"
        groups={TEST_GROUPS}
        onValueChange={onChange}
      />,
    );

    const user = userEvent.setup();
    await user.click(screen.getByRole('combobox', { name: 'Test selector' }));
    await user.click(await screen.findByText('Option Three'));
    expect(onChange).toHaveBeenCalledWith('three');

    rerender(
      <HudSelect
        id="test-select"
        ariaLabel="Test selector"
        value="three"
        disabled
        groups={TEST_GROUPS}
        onValueChange={onChange}
      />,
    );
    expect(screen.getByRole('combobox', { name: 'Test selector' }).hasAttribute('disabled')).toBe(
      true,
    );
  });
});
