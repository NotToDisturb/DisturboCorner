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
  EMAIL_PORTRAIT_GROUPS,
  EMAIL_PORTRAIT_MAP,
  EMAIL_TEMPLATES,
  type EmailTemplateId,
} from '@/sections/valorant/data/valorantData';
import { useShareHash } from '@/sections/valorant/hooks/useShareHash';
import {
  EMAIL_CANVAS_HEIGHT,
  EMAIL_CANVAS_WIDTH,
  renderEmailCanvas,
} from '@/sections/valorant/tools/emails/renderEmailCanvas';
import {
  buildShareUrl,
  EMAIL_DEFAULTS,
  EMAIL_FIELD_LIMITS,
  type EmailFields,
  parseEmailHash,
} from '@/sections/valorant/utils/shareLink';

const EMAIL_FONTS = [
  '21px DINNext-Light',
  '17px DINNext-Light',
  '13px DINNext-Light',
  '9px DINNext-Light',
];

const TEMPLATE_OPTIONS = Object.values(EMAIL_TEMPLATES).map((tpl) => ({
  value: tpl.id,
  label: tpl.shortLabel,
}));

export function EmailGeneratorPage() {
  const hash = useShareHash();
  // Remount on a new share link so every field restarts from it
  return <EmailGenerator key={hash} initial={parseEmailHash(hash)} />;
}

function EmailGenerator({ initial }: { initial: EmailFields }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fontsReady = useFontsReady(EMAIL_FONTS);

  const [templateId, setTemplateId] = useState<EmailTemplateId>(initial.template);
  const [portraitId, setPortraitId] = useState<string>(initial.portrait);
  const [customPortraitDataUrl, setCustomPortraitDataUrl] = useState<string>('');
  const [customFileName, setCustomFileName] = useState<string>('');
  const [sender, setSender] = useState<string>(initial.sender);
  const [receiver, setReceiver] = useState<string>(initial.receiver);
  const [title, setTitle] = useState<string>(initial.title);
  const [date, setDate] = useState<string>(initial.date);
  const [body, setBody] = useState<string>(initial.body);

  const activeTemplate = EMAIL_TEMPLATES[templateId];
  const portraitSrc =
    portraitId === 'custom'
      ? customPortraitDataUrl || EMAIL_PORTRAIT_MAP.empty
      : (EMAIL_PORTRAIT_MAP[portraitId] ?? EMAIL_PORTRAIT_MAP.empty);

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
        renderEmailCanvas(ctx, templateImg, portraitImg, { title, date, body, sender, receiver });
      })
      .catch(() => {
        // Keep last valid canvas frame if an image fails to load
      });

    return () => {
      cancelled = true;
    };
  }, [activeTemplate.src, portraitSrc, title, date, body, sender, receiver, fontsReady]);

  const exportFileName = `${title.trim() || 'email'} - disturbo.me.png`;

  const getShareUrl = () =>
    buildShareUrl(
      window.location.origin,
      '/valorant/emails',
      { template: templateId, portrait: portraitId, sender, receiver, title, date, body },
      EMAIL_DEFAULTS,
    );

  const handleDownload = () => {
    if (!canvasRef.current) return;
    downloadCanvasPng(canvasRef.current, exportFileName);
  };

  return (
    <>
      <HudPageHeader tag="[VAL_01 // GENERATOR]" title="EMAIL GENERATOR" />

      <HudBlueprintGrid className="grid-cols-1 xl:grid-cols-[minmax(0,1fr)_734px]">
        {/* Live Preview (Top on mobile/tablet, Right at exact 700x350 on xl desktop) */}
        <HudPanel
          reticle="corners"
          className="order-1 xl:order-2 flex flex-col justify-between gap-4"
          headerLeft={<span className="text-accent font-bold tnum">[LIVE_CANVAS // 700×350]</span>}
          headerRight={<span className="text-muted">{activeTemplate.label}</span>}
        >
          <div className="border border-hairline bg-canvas flex items-center justify-center">
            <canvas
              ref={canvasRef}
              width={EMAIL_CANVAS_WIDTH}
              height={EMAIL_CANVAS_HEIGHT}
              className="block w-[700px] max-w-full h-auto"
              aria-label="Live VALORANT email preview"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-hairline">
            <span className="font-mono-hud text-xs text-muted truncate max-w-full">
              {exportFileName}
            </span>
            <div className="flex flex-wrap items-stretch gap-1.5">
              <ShareLinkButton getUrl={getShareUrl} omitsImage={portraitId === 'custom'} />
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
          headerLeft={<span className="text-muted">[PARAMETERS // EMAIL_FIELDS]</span>}
        >
          <HudField label="TEMPLATE">
            <HudSegmentedControl
              ariaLabel="Email template"
              value={templateId}
              options={TEMPLATE_OPTIONS}
              onChange={setTemplateId}
            />
          </HudField>

          <PortraitSelect
            id="email-portrait"
            label="PORTRAIT"
            groups={EMAIL_PORTRAIT_GROUPS}
            value={portraitId}
            customFileName={customFileName}
            onChange={setPortraitId}
            onCustomFileSelect={(dataUrl, fileName) => {
              setCustomPortraitDataUrl(dataUrl);
              setCustomFileName(fileName);
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <HudField
              htmlFor="email-sender"
              label="SENDER"
              meta={`${sender.length}/${EMAIL_FIELD_LIMITS.sender}`}
            >
              <HudInput
                id="email-sender"
                type="text"
                maxLength={EMAIL_FIELD_LIMITS.sender}
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. Viper"
              />
            </HudField>

            <HudField
              htmlFor="email-receiver"
              label="RECEIVER"
              meta={`${receiver.length}/${EMAIL_FIELD_LIMITS.receiver}`}
            >
              <HudInput
                id="email-receiver"
                type="text"
                maxLength={EMAIL_FIELD_LIMITS.receiver}
                value={receiver}
                onChange={(e) => setReceiver(e.target.value)}
                placeholder="e.g. Brimstone"
              />
            </HudField>
          </div>

          <div className="grid grid-cols-12 gap-3">
            <HudField
              htmlFor="email-title"
              label="TITLE"
              meta={`${title.length}/${EMAIL_FIELD_LIMITS.title}`}
              className="col-span-8"
            >
              <HudInput
                id="email-title"
                type="text"
                maxLength={EMAIL_FIELD_LIMITS.title}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Subject line..."
              />
            </HudField>

            <HudField
              htmlFor="email-date"
              label="DATE"
              meta={`${date.length}/${EMAIL_FIELD_LIMITS.date}`}
              className="col-span-4"
            >
              <HudInput
                id="email-date"
                type="text"
                maxLength={EMAIL_FIELD_LIMITS.date}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="19/12/26"
                className="tnum"
              />
            </HudField>
          </div>

          <HudField htmlFor="email-body" label="BODY">
            <HudTextarea
              id="email-body"
              rows={5}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Write your VALORANT email body..."
            />
          </HudField>
        </HudPanel>
      </HudBlueprintGrid>
    </>
  );
}
