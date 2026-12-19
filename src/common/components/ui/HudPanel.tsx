import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/common/utils/cn';

export interface HudBlueprintGridProps extends HTMLAttributes<HTMLDivElement> {
  as?: 'div' | 'section';
}

export function HudBlueprintGrid({
  as: Component = 'section',
  className,
  ...props
}: HudBlueprintGridProps) {
  return <Component className={cn('blueprint-grid', className)} {...props} />;
}

export const hudPanelVariants = cva('blueprint-cell p-4', {
  variants: {
    reticle: {
      none: '',
      corners: 'reticle',
      all: 'reticle reticle-all',
    },
    accentEdge: {
      none: '',
      top: 'border-t-2 border-t-accent',
      left: 'border-l-2 border-l-accent',
    },
  },
  defaultVariants: {
    reticle: 'none',
    accentEdge: 'none',
  },
});

export interface HudPanelProps
  extends HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof hudPanelVariants> {
  headerLeft?: ReactNode;
  headerRight?: ReactNode;
}

export function HudPanel({
  reticle = 'none',
  accentEdge = 'none',
  headerLeft,
  headerRight,
  className,
  children,
  ...props
}: HudPanelProps) {
  return (
    <div className={cn(hudPanelVariants({ reticle, accentEdge }), className)} {...props}>
      {reticle === 'all' && (
        <>
          <span className="rc-tr" />
          <span className="rc-bl" />
        </>
      )}

      {(headerLeft || headerRight) && (
        <div className="flex items-center justify-between gap-2 font-mono-hud text-xs border-b border-hairline pb-2 mb-3.5">
          <div className="min-w-0">{headerLeft}</div>
          {headerRight && <div className="shrink-0">{headerRight}</div>}
        </div>
      )}

      {children}
    </div>
  );
}
