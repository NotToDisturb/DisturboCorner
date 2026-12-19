import { describe, expect, test } from 'bun:test';
import { render, screen } from '@testing-library/react';
import { FillerCell, getFillerVariants } from '@/common/components/FillerCell';

describe('FillerCell', () => {
  test('getFillerVariants pads uneven multi-column rows with alternating 404/503 fillers', () => {
    expect(getFillerVariants(0, 3)).toEqual([]);
    expect(getFillerVariants(3, 3)).toEqual([]);
    expect(getFillerVariants(4, 3)).toEqual(['404', '503']);
    expect(getFillerVariants(5, 3)).toEqual(['404']);
    expect(getFillerVariants(6, 3)).toEqual([]);
  });

  test('renders 404, 503, and custom description variants', () => {
    const { rerender } = render(<FillerCell variant="404" />);
    expect(screen.getByText('404 // SECTOR_NOT_FOUND')).toBeTruthy();

    rerender(<FillerCell variant="503" description="Custom filler text" />);
    expect(screen.getByText('503 // SERVICE_UNAVAILABLE')).toBeTruthy();
    expect(screen.getByText('Custom filler text')).toBeTruthy();
  });
});
