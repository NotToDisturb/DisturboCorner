import { Select } from '@base-ui/react/select';
import { cva } from 'class-variance-authority';
import { useMemo, useState } from 'react';
import { cn } from '@/common/utils/cn';

export interface HudSelectOption {
  value: string;
  label: string;
}

export interface HudSelectGroup {
  label: string;
  options: HudSelectOption[];
}

export interface HudSelectProps {
  id?: string;
  value: string;
  groups: HudSelectGroup[];
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
  onValueChange: (value: string) => void;
}

const selectTriggerVariants = cva(
  'mech w-full border border-hairline px-2.5 py-[7px] font-mono-hud text-xs flex items-center justify-between gap-2 outline-none',
  {
    variants: {
      disabled: {
        true: 'bg-subtle text-dim cursor-not-allowed',
        false:
          'bg-canvas text-ink hover:border-active focus:border-accent data-[popup-open]:border-accent cursor-pointer',
      },
    },
  },
);

const SELECT_POPUP_CLASS =
  'hud-scroll w-[var(--anchor-width)] max-h-72 overflow-y-auto bg-surface border border-active font-mono-hud text-xs outline-none';

const SELECT_ITEM_CLASS = [
  'mech px-2.5 py-1.5 flex items-center justify-between gap-2 text-muted outline-none cursor-pointer select-none',
  'data-[highlighted]:bg-elevated data-[highlighted]:text-ink',
  'data-[selected]:text-ink data-[selected]:font-bold',
].join(' ');

export function HudSelect({
  id,
  value,
  groups,
  disabled = false,
  ariaLabel,
  className,
  onValueChange,
}: HudSelectProps) {
  const [open, setOpen] = useState(false);

  const itemsMap = useMemo(
    () => Object.fromEntries(groups.flatMap((g) => g.options).map((opt) => [opt.value, opt.label])),
    [groups],
  );

  return (
    <Select.Root
      items={itemsMap}
      value={value}
      disabled={disabled}
      open={open}
      onOpenChange={setOpen}
      onValueChange={(nextValue) => {
        if (typeof nextValue === 'string') {
          onValueChange(nextValue);
          setOpen(false);
        }
      }}
    >
      <Select.Trigger
        id={id}
        aria-label={ariaLabel}
        className={cn(selectTriggerVariants({ disabled }), className)}
      >
        <Select.Value className="truncate text-left" />
        <Select.Icon className="text-muted shrink-0">▾</Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Positioner
          sideOffset={2}
          alignItemWithTrigger={false}
          className="z-50 outline-none"
        >
          <Select.Popup className={SELECT_POPUP_CLASS}>
            <Select.List className="p-1">
              {groups.map((group, idx) => (
                <Select.Group
                  key={group.label}
                  aria-label={group.label}
                  className={cn(idx > 0 && 'mt-1 pt-1 border-t border-hairline')}
                >
                  <Select.GroupLabel className="px-2 py-1 text-[10px] uppercase tracking-wider text-dim">
                    // {group.label}
                  </Select.GroupLabel>
                  {group.options.map((opt) => (
                    <Select.Item key={opt.value} value={opt.value} className={SELECT_ITEM_CLASS}>
                      <Select.ItemText>{opt.label}</Select.ItemText>
                      <Select.ItemIndicator className="text-accent">■</Select.ItemIndicator>
                    </Select.Item>
                  ))}
                </Select.Group>
              ))}
            </Select.List>
          </Select.Popup>
        </Select.Positioner>
      </Select.Portal>
    </Select.Root>
  );
}
