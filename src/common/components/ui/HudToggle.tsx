import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '@/common/utils/cn';

export interface HudToggleProps {
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  accentEdge?: 'top' | 'left';
  children: ReactNode;
  className?: string;
}

const toggleVariants = cva(
  'mech px-3 py-2 border border-hairline font-mono-hud text-xs cursor-pointer select-none',
  {
    variants: {
      pressed: {
        true: 'bg-elevated text-ink font-bold',
        false: 'bg-canvas text-muted hover:text-ink',
      },
      accentEdge: {
        top: 'border-t-2',
        left: 'border-l-2',
      },
    },
    compoundVariants: [
      { accentEdge: 'top', pressed: true, class: 'border-t-accent' },
      { accentEdge: 'top', pressed: false, class: 'border-t-transparent' },
      { accentEdge: 'left', pressed: true, class: 'border-l-accent' },
      { accentEdge: 'left', pressed: false, class: 'border-l-transparent' },
    ],
    defaultVariants: {
      accentEdge: 'top',
    },
  },
);

export function HudToggle({
  pressed,
  onPressedChange,
  accentEdge = 'top',
  children,
  className,
}: HudToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(toggleVariants({ pressed, accentEdge }), className)}
    >
      {children}
    </button>
  );
}
