import { HudCopyButton } from '@/common/components/ui';
import { useCopyToClipboard } from '@/common/hooks/useCopyToClipboard';

interface ShareLinkButtonProps {
  getUrl: () => string;
  /** Uploaded images are left out of the link; the copied label says so. */
  omitsImage: boolean;
}

export function ShareLinkButton({ getUrl, omitsImage }: ShareLinkButtonProps) {
  const { copiedKey, copy } = useCopyToClipboard();

  return (
    <HudCopyButton
      size="md"
      copied={copiedKey !== null}
      label="COPY_LINK"
      copiedLabel={omitsImage ? 'COPIED_NO_IMAGE' : 'COPIED'}
      onClick={() => void copy(getUrl())}
      className="w-40"
    />
  );
}
