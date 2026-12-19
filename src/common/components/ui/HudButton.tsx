import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/common/utils/cn';

export const hudButtonVariants = cva(
  'mech font-mono-hud text-xs inline-flex items-center justify-center gap-1.5 border outline-none cursor-pointer disabled:cursor-not-allowed select-none',
  {
    variants: {
      variant: {
        primary: [
          'border-transparent bg-accent text-canvas font-bold hover:bg-ink',
          'disabled:bg-elevated disabled:border-hairline disabled:text-dim',
        ],
        surface: [
          'border-hairline bg-canvas text-ink hover:bg-elevated hover:border-accent',
          'disabled:text-dim disabled:hover:bg-canvas disabled:hover:border-hairline',
        ],
        subtle:
          'border-hairline bg-surface text-muted hover:bg-elevated hover:text-ink disabled:text-dim',
        accentOutline:
          'border-accent bg-elevated text-ink hover:bg-accent hover:text-canvas disabled:border-hairline disabled:text-dim',
      },
      size: {
        xs: 'px-2 py-0.5',
        sm: 'px-3 py-1.5',
        md: 'px-3.5 py-2',
      },
    },
    defaultVariants: {
      variant: 'surface',
      size: 'md',
    },
  },
);

export interface HudButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof hudButtonVariants> {}

export function HudButton({ className, variant, size, type = 'button', ...props }: HudButtonProps) {
  return (
    <button
      type={type}
      className={cn(hudButtonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
