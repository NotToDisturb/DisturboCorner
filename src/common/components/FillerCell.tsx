export type FillerVariant = '404' | '503';

interface FillerCellProps {
  variant: FillerVariant;
  description?: string;
}

const DEFAULT_COPY: Record<FillerVariant, { tag: string; title: string; desc: string }> = {
  '404': {
    tag: '[ERR_404]',
    title: '404 // SECTOR_NOT_FOUND',
    desc: 'No module mounted at this coordinate yet.',
  },
  '503': {
    tag: '[ERR_503]',
    title: '503 // SERVICE_UNAVAILABLE',
    desc: 'Reserved matrix cell for future modules.',
  },
};

export function FillerCell({ variant, description }: FillerCellProps) {
  const copy = DEFAULT_COPY[variant];
  return (
    <div
      aria-hidden="true"
      className="blueprint-cell filler-hatch hidden md:flex flex-col justify-between gap-5 p-4 sm:p-5 select-none border-t-2 border-t-hairline"
    >
      <div>
        <div className="flex items-center justify-between gap-2 font-mono-hud text-xs text-dim">
          <span className="font-bold">{copy.tag}</span>
          <span className="tnum">HTTP_{variant}</span>
        </div>
        <div className="font-display text-lg font-bold uppercase tracking-tight text-dim mt-2 tnum">
          {copy.title}
        </div>
        <p className="text-xs text-dim mt-1.5 leading-relaxed">{description ?? copy.desc}</p>
      </div>
      <div className="pt-3 border-t border-hairline flex items-center justify-between font-mono-hud text-xs text-dim">
        <span className="tnum">-- // UNALLOCATED</span>
        <span>[EMPTY]</span>
      </div>
    </div>
  );
}

export function getFillerVariants(itemCount: number, columns = 3): FillerVariant[] {
  const remainder = itemCount % columns;
  const count = remainder === 0 ? 0 : columns - remainder;
  return Array.from({ length: count }, (_, idx) => (idx % 2 === 0 ? '404' : '503'));
}
