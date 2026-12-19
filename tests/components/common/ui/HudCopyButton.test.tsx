import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { HudCopyButton } from '@/common/components/ui/HudCopyButton';

describe('HudCopyButton', () => {
  test('switches between COPY and COPIED labels and invokes onClick', () => {
    const onClick = mock(() => {});
    const { rerender } = render(<HudCopyButton copied={false} onClick={onClick} />);

    fireEvent.click(screen.getByText('COPY'));
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(<HudCopyButton copied={true} label="COPY_ALL" onClick={onClick} />);
    expect(screen.getByText('COPIED')).toBeTruthy();
  });
});
