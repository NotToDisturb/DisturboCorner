import { useEffect, useRef, useState } from 'react';
import { DownloadIcon } from '@/common/components/Icons';
import {
  HudBlueprintGrid,
  HudButton,
  HudField,
  HudInput,
  HudPageHeader,
  HudPanel,
  HudSegmentedControl,
  HudTextarea,
} from '@/common/components/ui';
import { useFontsReady } from '@/common/hooks/useFontsReady';
import { downloadCanvasPng, loadImage } from '@/common/utils/canvas';
import { PortraitSelect } from '@/sections/valorant/components/PortraitSelect';
import { ShareLinkButton } from '@/sections/valorant/components/ShareLinkButton';
import {
  DOSSIER_PORTRAIT_GROUPS,
  DOSSIER_PORTRAIT_MAP,
  DOSSIER_TEMPLATES,
  type DossierTemplateId,
} from '@/sections/valorant/data/valorantData';
import { useShareHash } from '@/sections/valorant/hooks/useShareHash';
import {
  DOSSIER_CANVAS_HEIGHT,
  DOSSIER_CANVAS_WIDTH,
  renderDossierCanvas,
} from '@/sections/valorant/tools/dossiers/renderDossierCanvas';
import {
  buildShareUrl,
  DOSSIER_DEFAULTS,
  type DossierFields,
  parseDossierHash,
} from '@/sections/valorant/utils/shareLink';

const DOSSIER_FONTS = [
  '12px DINNext-Bold',
  '13px DINNext-Regular',
  '17px DINNext-Regular',
  '9px DINNext-Light',
];

const TEMPLATE_OPTIONS = Object.values(DOSSIER_TEMPLATES).map((tpl) => ({
  value: tpl.id,
  label: tpl.label,
}));

export function DossierGeneratorPage() {
  const hash = useShareHash();
  // Remount on a new share link so every field restarts from it
  return <DossierGenerator key={hash} initial={parseDossierHash(hash)} />;
}

function DossierGenerator({ initial }: { initial: DossierFields }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fontsReady = useFontsReady(DOSSIER_FONTS);

  const [templateId, setTemplateId] = useState<DossierTemplateId>(initial.template);
  const [portraitId, setPortraitId] = useState<string>(initial.portrait);
  const [customPortraitDataUrl, setCustomPortraitDataUrl] = useState<string>('');
  const [customFileName, setCustomFileName] = useState<string>('');
  const [filename, setFilename] = useState<string>(initial.filename);
  const [header, setHeader] = useState<string>(initial.header);
  const [body, setBody] = useState<string>(initial.body);

  const activeTemplate = DOSSIER_TEMPLATES[templateId];
  const isAtlas = !activeTemplate.supportsPortrait;

  const portraitSrc = isAtlas
    ? DOSSIER_PORTRAIT_MAP.empty
    : portraitId === 'custom'
      ? customPortraitDataUrl || DOSSIER_PORTRAIT_MAP.empty
      : (DOSSIER_PORTRAIT_MAP[portraitId] ?? DOSSIER_PORTRAIT_MAP.empty);

  useEffect(() => {
    if (!fontsReady) return;
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    Promise.all([loadImage(activeTemplate.src), loadImage(portraitSrc)])
      .then(([templateImg, portraitImg]) => {
        if (cancelled) return;
        renderDossierCanvas(ctx, templateImg, portraitImg, { templateId, header, body });
      })
      .catch(() => {
        // Keep last valid frame
      });

    return () => {
      cancelled = true;
    };
  }, [activeTemplate.src, portraitSrc, templateId, header, body, fontsReady]);

  const exportFileName = `${filename.trim() || 'dossier'} - disturbo.me.png`;

  const getShareUrl = () =>
    buildShareUrl(
      window.location.origin,
      '/valorant/dossiers',
      { template: templateId, portrait: portraitId, filename, header, body },
      DOSSIER_DEFAULTS,
    );

  const handleDownload = () => {
    if (!canvasRef.current) return;
    downloadCanvasPng(canvasRef.current, exportFileName);
  };

  return (
    <>
      <HudPageHeader tag="[VAL_02 // GENERATOR]" title="DOSSIER GENERATOR" />

      <HudBlueprintGrid className="grid-cols-1 xl:grid-cols-[minmax(0,1fr)_734px]">
        {/* Live Preview (Top on mobile/tablet, Right at exact 700x350 on xl desktop) */}
        <HudPanel
          reticle="corners"
          className="order-1 xl:order-2 flex flex-col justify-between gap-4"
          headerLeft={
            <span className="text-accent font-bold">[LIVE_CANVAS // {activeTemplate.label}]</span>
          }
          headerRight={<span className="text-muted tnum">700×350</span>}
        >
          <div className="border border-hairline bg-canvas flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={DOSSIER_CANVAS_WIDTH}
              height={DOSSIER_CANVAS_HEIGHT}
              className="block w-[700px] max-w-full h-auto"
              aria-label="Live VALORANT dossier preview"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline">
            <span className="font-mono-hud text-xs text-muted truncate max-w-full">
              {exportFileName}
            </span>
            <div className="flex flex-wrap items-stretch gap-1.5">
              <ShareLinkButton
                getUrl={getShareUrl}
                omitsImage={!isAtlas && portraitId === 'custom'}
              />
              <HudButton variant="primary" size="md" onClick={handleDownload} className="shrink-0">
                <DownloadIcon />
                <span>DOWNLOAD_PNG</span>
              </HudButton>
            </div>
          </div>
        </HudPanel>

        {/* Parameters (Bottom on mobile/tablet, Left on xl desktop) */}
        <HudPanel
          className="order-2 xl:order-1 space-y-3.5"
          headerLeft={<span className="text-muted">[PARAMETERS // DOSSIER_FIELDS]</span>}
        >
          <HudField label="TEMPLATE">
            <HudSegmentedControl
              ariaLabel="Dossier template"
              value={templateId}
              options={TEMPLATE_OPTIONS}
              onChange={setTemplateId}
            />
          </HudField>

          {/* Dim/disable in place on ATLAS so layout never shifts */}
          <PortraitSelect
            id="dossier-portrait"
            label="AGENT PORTRAIT"
            groups={DOSSIER_PORTRAIT_GROUPS}
            value={portraitId}
            customFileName={customFileName}
            disabled={isAtlas}
            disabledHint="NO_PORTRAIT_SLOT_IN_ATLAS"
            onChange={setPortraitId}
            onCustomFileSelect={(dataUrl, fileName) => {
              setCustomPortraitDataUrl(dataUrl);
              setCustomFileName(fileName);
            }}
          />

          <HudField htmlFor="dossier-filename" label="EXPORT FILENAME">
            <HudInput
              id="dossier-filename"
              type="text"
              value={filename}
              onChange={(e) => setFilename(e.target.value)}
              placeholder="Only used as download file name..."
            />
          </HudField>

          <HudField htmlFor="dossier-header" label="HEADER">
            <HudTextarea
              id="dossier-header"
              rows={2}
              value={header}
              onChange={(e) => setHeader(e.target.value)}
              placeholder="Dossier subject header..."
            />
          </HudField>

          <HudField htmlFor="dossier-body" label="BODY">
            <HudTextarea
              id="dossier-body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your dossier entry..."
            />
          </HudField>
        </HudPanel>
      </HudBlueprintGrid>
    </>
  );
}
