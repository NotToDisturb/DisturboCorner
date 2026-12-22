import { describe, expect, mock, test } from 'bun:test';
import { fireEvent, render, screen } from '@testing-library/react';
import { ShareLinkButton } from '@/sections/valorant/components/ShareLinkButton';

describe('ShareLinkButton', () => {
  test('copies the link and says when an uploaded image was left out', async () => {
    const writeText = mock(async (_text: string) => {});
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });

    const first = render(<ShareLinkButton getUrl={() => 'https://a.test/#x'} omitsImage={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'COPY_LINK' }));
    expect(await screen.findByText('COPIED')).toBeTruthy();
    expect(writeText).toHaveBeenCalledWith('https://a.test/#x');
    first.unmount();

    render(<ShareLinkButton getUrl={() => 'https://a.test/'} omitsImage={true} />);
    fireEvent.click(screen.getByRole('button', { name: 'COPY_LINK' }));
    expect(await screen.findByText('COPIED_NO_IMAGE')).toBeTruthy();
  });
});
