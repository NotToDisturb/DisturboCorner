import { cva, type VariantProps } from 'class-variance-authority';
import { type ReactNode, useEffect, useRef } from 'react';
import { HudBlueprintGrid } from '../../src/common/components/ui';

// Tactical HUD parts at link-preview scale. Chat apps shrink these pictures to about a third, so
// type and spacing are far larger than in src/common/components/ui, which is sized for real pages.

const frameVariants = cva('hud-canvas-bg w-[1200px] p-10', {
  variants: {
    theme: { val: 'theme-val', sys: 'theme-sys' },
    size: {
      page: 'h-[600px]',
      blog: 'h-[630px]', // The exact size Blogger crops preview pictures to
    },
  },
});

const frameBodyVariants = cva(
  'h-full flex flex-col bg-surface border border-hairline border-t-8 border-t-accent px-14',
  { variants: { size: { page: 'py-10 justify-between', blog: 'py-9' } } },
);

const titleVariants = cva('font-display font-bold uppercase text-ink', {
  variants: {
    size: {
      page: 'text-[76px] leading-none mt-5',
      blog: 'text-[60px] leading-[1.05] mt-4 mb-6 line-clamp-3',
      blogLong: 'text-[48px] leading-[1.05] mt-4 mb-6 line-clamp-3',
    },
  },
});

const monoVariants = cva('font-mono-hud', {
  variants: {
    size: {
      sm: 'text-[26px]',
      md: 'text-[28px]',
      lg: 'text-[36px]',
      xl: 'text-[64px]',
      hero: 'text-[180px] leading-none',
    },
    tone: { ink: 'text-ink', muted: 'text-muted', accent: 'text-accent', dim: 'text-active' },
    bold: { true: 'font-bold' },
    box: {
      chip: 'block border border-hairline px-5 py-2',
      caption: 'block border-t border-hairline py-3 text-center',
    },
  },
});

export function Mono({
  children,
  ...variants
}: VariantProps<typeof monoVariants> & { children: ReactNode }) {
  return <span className={monoVariants(variants)}>{children}</span>;
}

interface CardFrameProps {
  id: string;
  theme: 'val' | 'sys';
  tag: string;
  title: string;
  site?: string;
  size?: 'page' | 'blog';
  children: ReactNode;
}

export function CardFrame({
  id,
  theme,
  tag,
  title,
  site = 'DISTURBO.ME',
  size = 'page',
  children,
}: CardFrameProps) {
  const titleSize = size === 'blog' && title.length > 60 ? 'blogLong' : size;
  return (
    <div id={id} className={frameVariants({ theme, size })}>
      <div className={frameBodyVariants({ size })}>
        <header>
          <div className="flex justify-between text-[28px]">
            <Mono tone="accent" bold>
              {tag}
            </Mono>
            <Mono tone="muted">{site}</Mono>
          </div>
          <div className={titleVariants({ size: titleSize })}>{title}</div>
        </header>
        {children}
      </div>
    </div>
  );
}

const panelVariants = cva('border border-hairline', {
  variants: {
    fill: { canvas: 'bg-canvas', hatch: 'filler-hatch' },
    layout: {
      row: 'flex justify-between',
      center: 'h-[252px] flex items-center justify-center',
      grow: 'flex-1 min-h-0',
    },
    padded: { true: 'px-10 py-6' },
  },
});

export function CardPanel({
  children,
  ...variants
}: VariantProps<typeof panelVariants> & { children: ReactNode }) {
  return <div className={panelVariants(variants)}>{children}</div>;
}

export function TileGrid({ children }: { children: ReactNode }) {
  return (
    <HudBlueprintGrid as="div" className="grid-cols-4">
      {children}
    </HudBlueprintGrid>
  );
}

const rowsVariants = cva(
  'border border-hairline divide-y divide-hairline bg-canvas font-mono-hud tnum',
  { variants: { columns: { two: 'text-[30px]', three: 'text-[34px]' } } },
);

const rowVariants = cva('grid px-8', {
  variants: {
    columns: {
      two: 'grid-cols-[260px_1fr] py-5',
      three: 'grid-cols-[180px_250px_1fr] py-4',
    },
  },
});

const cellVariants = cva('', {
  variants: {
    kind: {
      label: 'text-muted',
      value: 'text-ink font-bold',
      valueEnd: 'text-ink font-bold text-right',
      accentEnd: 'text-accent font-bold text-right',
    },
  },
});

type CellKind = NonNullable<VariantProps<typeof cellVariants>['kind']>;

/** Table of 2 or 3 columns; `kinds` styles each column. */
export function DataRows({ kinds, rows }: { kinds: CellKind[]; rows: string[][] }) {
  const columns = kinds.length === 2 ? 'two' : 'three';
  return (
    <div className={rowsVariants({ columns })}>
      {rows.map((row) => (
        <div key={row[0]} className={rowVariants({ columns })}>
          {kinds.map((kind, index) => (
            <span key={kind} className={cellVariants({ kind })}>
              {row[index]}
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

const PREVIEW_WIDTH = 1004;
const PREVIEW_HEIGHT = 252;

interface ToolPreviewProps {
  x: number;
  y: number;
  span: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

/** Zoomed-in crop of a real 700x350 generator canvas, starting at (x, y) and `span` units wide. */
export function ToolPreview({ x, y, span, draw }: ToolPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const scale = PREVIEW_WIDTH / span;
    ctx.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
    ctx.textRendering = 'geometricPrecision'; // Even letter spacing on scaled-up small text
    draw(ctx);
  }, [x, y, span, draw]);
  return (
    <CardPanel>
      <canvas ref={ref} width={PREVIEW_WIDTH} height={PREVIEW_HEIGHT} className="block" />
    </CardPanel>
  );
}
