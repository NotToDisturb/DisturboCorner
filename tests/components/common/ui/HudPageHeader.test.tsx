import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { HudPageHeader } from '@/common/components/ui/HudPageHeader';

describe('HudPageHeader', () => {
  test('renders monospace tag and uppercase heading title', () => {
    render(<HudPageHeader tag="[SYS // TEST]" title="TEST BENCH" />);
    expect(screen.getByText('[SYS // TEST]')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'TEST BENCH' })).toBeTruthy();
  });
});
