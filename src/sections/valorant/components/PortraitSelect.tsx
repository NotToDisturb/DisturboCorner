import { type ChangeEvent, useMemo, useRef } from 'react';
import { UploadIcon } from '@/common/components/Icons';
import { HudButton, HudField, HudSelect, type HudSelectGroup } from '@/common/components/ui';
import type { PortraitGroup } from '@/sections/valorant/data/valorantData';

interface PortraitSelectProps {
  id: string;
  label: string;
  groups: PortraitGroup[];
  value: string;
  customFileName: string;
  disabled?: boolean;
  disabledHint?: string;
  onChange: (portraitId: string) => void;
  onCustomFileSelect: (dataUrl: string, fileName: string) => void;
}

export function PortraitSelect({
  id,
  label,
  groups,
  value,
  customFileName,
  disabled = false,
  disabledHint,
  onChange,
  onCustomFileSelect,
}: PortraitSelectProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isCustom = value === 'custom';

  const selectGroups: HudSelectGroup[] = useMemo(
    () =>
      groups.map((group) => ({
        label: group.label,
        options: group.options.map((opt) => ({ value: opt.id, label: opt.label })),
      })),
    [groups],
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onCustomFileSelect(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  return (
    <HudField htmlFor={id} label={label} meta={disabled ? disabledHint : undefined}>
      <div className="flex items-stretch gap-1.5">
        <div className="flex-1 min-w-0">
          <HudSelect
            id={id}
            ariaLabel={label}
            groups={selectGroups}
            value={value}
            disabled={disabled}
            onValueChange={onChange}
          />
        </div>

        {!disabled && isCustom && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <HudButton
              variant="accentOutline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="shrink-0"
            >
              <UploadIcon />
              <span>{customFileName ? 'CHANGE_FILE' : 'SELECT_FILE'}</span>
            </HudButton>
          </>
        )}
      </div>

      {!disabled && isCustom && customFileName && (
        <div className="font-mono-hud text-xs text-muted truncate">
          LOADED: <span className="text-ink">{customFileName}</span>
        </div>
      )}
    </HudField>
  );
}
