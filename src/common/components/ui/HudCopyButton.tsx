import { CopyIcon } from '@/common/components/Icons';
import { HudButton } from '@/common/components/ui/HudButton';

export interface HudCopyButtonProps {
  copied: boolean;
  disabled?: boolean;
  label?: string;
  copiedLabel?: string;
  onClick: () => void;
  className?: string;
}

export function HudCopyButton({
  copied,
  disabled = false,
  label = 'COPY',
  copiedLabel = 'COPIED',
  onClick,
  className,
}: HudCopyButtonProps) {
  return (
    <HudButton
      variant="surface"
      size="xs"
      disabled={disabled}
      onClick={onClick}
      className={className}
    >
      <CopyIcon />
      <span>{copied ? copiedLabel : label}</span>
    </HudButton>
  );
}
