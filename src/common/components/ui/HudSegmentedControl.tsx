import { cva } from 'class-variance-authority';
import { cn } from '@/common/utils/cn';

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface HudSegmentedControlProps<T extends string> {
  value: T;
  options: Array<SegmentedOption<T>>;
  onChange: (value: T) => void;
  ariaLabel?: string;
  className?: string;
}

const segmentVariants = cva('mech flex-1 py-1.5 px-2 cursor-pointer select-none', {
  variants: {
    active: {
      true: 'bg-ink text-canvas font-bold',
      false: 'bg-canvas text-muted hover:bg-elevated hover:text-ink',
    },
  },
});

export function HudSegmentedControl<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  className,
}: HudSegmentedControlProps<T>) {
  return (
    <fieldset
      aria-label={ariaLabel}
      className={cn(
        'flex border border-hairline divide-x divide-hairline p-0 m-0 min-w-0 font-mono-hud text-xs',
        className,
      )}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={segmentVariants({ active })}
          >
            {opt.label}
          </button>
        );
      })}
    </fieldset>
  );
}
