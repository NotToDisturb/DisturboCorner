import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { HudButton, hudButtonVariants } from '@/common/components/ui/HudButton';

describe('HudButton', () => {
  test('renders variants/sizes and fires onClick', () => {
    const onClick = mock(() => {});
    render(
      <div>
        <HudButton variant="primary" size="md" onClick={onClick}>
          EXECUTE
        </HudButton>
        <HudButton variant="surface" size="sm">
          SURFACE
        </HudButton>
        <HudButton variant="subtle" size="xs" disabled>
          DISABLED
        </HudButton>
        <HudButton variant="accentOutline" size="xs">
          OUTLINE
        </HudButton>
      </div>,
    );

    fireEvent.click(screen.getByText('EXECUTE'));
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText('DISABLED').hasAttribute('disabled')).toBe(true);
    expect(hudButtonVariants({ variant: 'primary', size: 'md' })).toContain('bg-accent');
  });
});
