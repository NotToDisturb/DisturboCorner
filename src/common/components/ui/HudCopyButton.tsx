import { CopyIcon } from '@/common/components/Icons';
import { HudButton, type HudButtonProps } from '@/common/components/ui/HudButton';

export interface HudCopyButtonProps {
  copied: boolean;
  disabled?: boolean;
  label?: string;
  copiedLabel?: string;
  size?: HudButtonProps['size'];
  onClick: () => void;
  className?: string;
}

export function HudCopyButton({
  copied,
  disabled = false,
  label = 'COPY',
  copiedLabel = 'COPIED',
  size = 'xs',
  onClick,
  className,
}: HudCopyButtonProps) {
  return (
    <HudButton
      variant="surface"
      size={size}
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      <CopyIcon />
      <span>{copied ? copiedLabel : label}</span>
    </HudButton>
  );
}
