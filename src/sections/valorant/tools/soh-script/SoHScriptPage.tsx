import { cva } from 'class-variance-authority';
import { useEffect, useRef, useState } from 'react';
import {
  BackspaceIcon,
  CapsLockIcon,
  ClearIcon,
  DownloadIcon,
  ShiftOffIcon,
  ShiftOnceIcon,
} from '@/common/components/Icons';
import {
  HudBlueprintGrid,
  HudButton,
  HudField,
  HudInput,
  HudPageHeader,
  HudPanel,
  HudSegmentedControl,
  HudToggle,
} from '@/common/components/ui';
import { downloadCanvasPng, loadImage } from '@/common/utils/canvas';
import { cn } from '@/common/utils/cn';
import {
  getAllSoHAssetUrls,
  getSoHSymbolInfo,
  SOH_KEYBOARD_LAYOUTS,
} from '@/sections/valorant/data/valorantData';
import {
  renderSoHCanvas,
  resolveSoHAssetUrls,
  SOH_CANVAS_HEIGHT,
} from '@/sections/valorant/tools/soh-script/renderSoHCanvas';

type KeyboardLayout = keyof typeof SOH_KEYBOARD_LAYOUTS;
type ShiftMode = 'lower' | 'shift' | 'caps';

const MAX_LENGTH = 50;

const LAYOUT_OPTIONS: Array<{ value: KeyboardLayout; label: string }> = [
  { value: 'QWERTY', label: 'QWRT' },
  { value: 'ALPHA', label: 'ABC' },
];

const sohKeyVariants = cva(
  'mech w-[54px] sm:w-[60px] py-2 px-1 border font-mono-hud text-xs flex items-center justify-center gap-1.5',
  {
    variants: {
      disabled: {
        true: 'border-[#1E222D] bg-subtle text-[#3F4657] cursor-not-allowed opacity-45',
        false:
          'border-hairline bg-canvas text-ink hover:bg-elevated hover:border-accent cursor-pointer',
      },
    },
  },
);

const sohKeyLabelVariants = cva('', {
  variants: {
    state: {
      disabled: 'text-[#3F4657]',
      speculative: 'text-accent',
      default: 'text-muted',
    },
  },
});

const shiftKeyVariants = cva(
  'mech px-3 py-2 border font-mono-hud text-xs inline-flex items-center gap-1.5 shrink-0 cursor-pointer',
  {
    variants: {
      mode: {
        lower: 'border-hairline bg-canvas text-muted hover:bg-elevated hover:text-ink',
        shift: 'border-accent bg-elevated text-ink font-bold',
        caps: 'border-accent bg-accent text-canvas font-bold',
      },
    },
  },
);

export function SoHScriptPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [text, setText] = useState<string>('');
  const [includeSpeculative, setIncludeSpeculative] = useState<boolean>(false);
  const [layout, setLayout] = useState<KeyboardLayout>('QWERTY');
  const [shiftMode, setShiftMode] = useState<ShiftMode>('lower');

  useEffect(() => {
    void Promise.all(getAllSoHAssetUrls().map((url) => loadImage(url).catch(() => null)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (text.length === 0) {
      canvas.width = 0;
      canvas.height = SOH_CANVAS_HEIGHT;
      return;
    }

    const srcs = resolveSoHAssetUrls(text, includeSpeculative);

    Promise.all(srcs.map((src) => loadImage(src)))
      .then((images) => {
        if (cancelled) return;
        renderSoHCanvas(canvas, ctx, images);
      })
      .catch(() => {
        // Ignore transient image load failure
      });

    return () => {
      cancelled = true;
    };
  }, [text, includeSpeculative]);

  const isUpper = shiftMode !== 'lower';
  const rows = SOH_KEYBOARD_LAYOUTS[layout];

  const cycleShift = () => {
    setShiftMode((prev) => {
      if (prev === 'lower') return 'shift';
      if (prev === 'shift') return 'caps';
      return 'lower';
    });
  };

  const handleSymbolPress = (upperChar: string) => {
    const ch = shiftMode === 'lower' ? upperChar.toLowerCase() : upperChar;
    setText((prev) => (prev + ch).slice(0, MAX_LENGTH));
    if (shiftMode === 'shift') {
      setShiftMode('lower');
    }
  };

  const handleExport = () => {
    if (!canvasRef.current || text.length === 0) return;
    downloadCanvasPng(canvasRef.current, `${text} - disturbo.me.png`);
  };

  return (
    <>
      <HudPageHeader tag="[VAL_03 // CIPHER_WORKBENCH]" title="SOH SCRIPT TRANSLATOR" />

      <HudBlueprintGrid>
        {/* 1. Primary Input + Inline Clear & Export */}
        <HudPanel>
          <HudField
            htmlFor="soh-input"
            label="INPUT_TEXT (ENGLISH ↔ SOH)"
            meta={`${text.length} / ${MAX_LENGTH} CHARS`}
          >
            <div className="flex flex-col sm:flex-row items-stretch gap-1.5">
              <HudInput
                id="soh-input"
                type="text"
                maxLength={MAX_LENGTH}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="TYPE ENGLISH OR CLICK SYMBOLS BELOW..."
                className="flex-1"
              />
              <div className="flex items-stretch gap-1.5 shrink-0">
                <HudButton
                  variant="surface"
                  size="md"
                  disabled={text.length === 0}
                  onClick={() => setText('')}
                  className="flex-1 sm:flex-none"
                >
                  <ClearIcon />
                  <span>CLEAR</span>
                </HudButton>

                <HudButton
                  variant="primary"
                  size="md"
                  disabled={text.length === 0}
                  onClick={handleExport}
                  className="flex-1 sm:flex-none"
                >
                  <DownloadIcon />
                  <span>EXPORT_PNG</span>
                </HudButton>
              </div>
            </div>
          </HudField>
        </HudPanel>

        {/* 2. Pure, Uncluttered Live Render Canvas directly below input */}
        <HudPanel
          reticle="corners"
          className="p-6 bg-canvas min-h-[92px] flex items-center justify-center overflow-x-auto hud-scroll"
        >
          {text.length === 0 ? (
            <span className="font-mono-hud text-xs text-dim">[AWAITING_INPUT]</span>
          ) : null}
          <canvas
            ref={canvasRef}
            height={SOH_CANVAS_HEIGHT}
            className={text.length === 0 ? 'hidden' : 'block max-w-none'}
            aria-label="Rendered Scions of Hourglass symbols"
          />
        </HudPanel>

        {/* 3. Centered Symbol Keyboard + Docked Options */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-px bg-hairline">
          <HudPanel className="md:col-span-9 flex flex-col items-center justify-center space-y-1.5">
            {rows.map((row) => (
              <div key={row} className="flex flex-wrap justify-center gap-1">
                {Array.from(row).map((upperChar) => {
                  const displayChar = isUpper ? upperChar : upperChar.toLowerCase();
                  const info = getSoHSymbolInfo(displayChar);
                  const isDisabled = info.speculative && !includeSpeculative;

                  return (
                    <button
                      key={upperChar}
                      type="button"
                      disabled={isDisabled}
                      onClick={() => handleSymbolPress(upperChar)}
                      title={
                        isDisabled
                          ? `Enable Speculative Symbols to use ${displayChar}`
                          : `Insert ${displayChar}`
                      }
                      className={sohKeyVariants({ disabled: isDisabled })}
                    >
                      <img
                        src={info.src}
                        alt=""
                        className={cn(
                          'w-5 h-5 object-contain shrink-0',
                          isDisabled && 'opacity-40',
                        )}
                      />
                      <span
                        className={sohKeyLabelVariants({
                          state: isDisabled
                            ? 'disabled'
                            : info.speculative
                              ? 'speculative'
                              : 'default',
                        })}
                      >
                        {displayChar}
                        {info.speculative ? '*' : ''}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Integrated Bottom Row: [3-State Shift/Caps] + [SPACE] + [DEL] */}
            <div className="flex justify-center gap-1 pt-1 w-full max-w-[460px]">
              <button
                type="button"
                onClick={cycleShift}
                title="Cycle: lowercase (solid) → Shift (1 hollow uppercase) → Caps Lock (locked hollow uppercase)"
                className={shiftKeyVariants({ mode: shiftMode })}
              >
                {shiftMode === 'caps' ? (
                  <CapsLockIcon />
                ) : shiftMode === 'shift' ? (
                  <ShiftOnceIcon />
                ) : (
                  <ShiftOffIcon />
                )}
                <span>{shiftMode === 'caps' ? 'CAPS' : 'SHIFT'}</span>
              </button>

              <HudButton
                variant="surface"
                size="md"
                onClick={() => setText((prev) => `${prev} `.slice(0, MAX_LENGTH))}
                className="flex-1 hover:border-active"
              >
                [ SPACE ]
              </HudButton>

              <HudButton
                variant="surface"
                size="md"
                disabled={text.length === 0}
                onClick={() => setText((prev) => prev.slice(0, -1))}
                className="shrink-0"
              >
                <BackspaceIcon />
                <span>DEL</span>
              </HudButton>
            </div>
          </HudPanel>

          {/* Docked Options Column */}
          <HudPanel className="md:col-span-3 flex flex-col justify-between gap-4 font-mono-hud text-xs">
            <div className="space-y-3">
              <div className="text-muted border-b border-hairline pb-1.5">[KEYBOARD_OPTS]</div>

              <HudField label="LAYOUT">
                <HudSegmentedControl
                  ariaLabel="Keyboard layout"
                  value={layout}
                  options={LAYOUT_OPTIONS}
                  onChange={setLayout}
                />
              </HudField>
            </div>

            <div className="space-y-2 pt-3 border-t border-hairline">
              <HudField label="SPECULATIVE">
                <HudToggle
                  pressed={includeSpeculative}
                  onPressedChange={setIncludeSpeculative}
                  accentEdge="left"
                  className="w-full px-2.5 flex items-center justify-between"
                >
                  <span>INCLUDE_*</span>
                  <span className={includeSpeculative ? 'text-accent' : 'text-dim'}>
                    {includeSpeculative ? 'ON' : 'OFF'}
                  </span>
                </HudToggle>
              </HudField>
              <div className="text-[11px] text-dim leading-snug">
                Speculative glyphs (*) remain locked in place when OFF so keys never shift.
              </div>
            </div>
          </HudPanel>
        </div>
      </HudBlueprintGrid>
    </>
  );
}
