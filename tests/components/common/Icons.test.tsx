import { describe, expect, test } from 'bun:test';
import { render } from '@testing-library/react';
import {
  ArrowRightIcon,
  BackspaceIcon,
  CapsLockIcon,
  ClearIcon,
  CopyIcon,
  DownloadIcon,
  ExternalLinkIcon,
  LockIcon,
  MenuIcon,
  ShiftOffIcon,
  ShiftOnceIcon,
  ShuffleIcon,
  UploadIcon,
} from '@/common/components/Icons';

describe('Icons', () => {
  test('renders all Tactical HUD SVG icons cleanly', () => {
    const { container } = render(
      <div>
        <ArrowRightIcon />
        <ExternalLinkIcon />
        <ShuffleIcon />
        <DownloadIcon />
        <CopyIcon />
        <UploadIcon />
        <BackspaceIcon />
        <ClearIcon />
        <ShiftOffIcon />
        <ShiftOnceIcon />
        <CapsLockIcon />
        <MenuIcon />
        <LockIcon />
      </div>,
    );
    expect(container.querySelectorAll('svg')).toHaveLength(13);
  });
});
