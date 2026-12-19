import { describe, expect, test } from 'bun:test';
import { cn } from '@/common/utils/cn';

describe('cn', () => {
  test('joins truthy class names and resolves Tailwind conflicts', () => {
    expect(cn('px-2', false, null, undefined, 'px-4', 'text-xs')).toBe('px-4 text-xs');
  });

  test('returns empty string when given only falsy inputs', () => {
    expect(cn(false, null, undefined)).toBe('');
  });
});
