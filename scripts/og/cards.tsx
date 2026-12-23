import '../../src/app/design-system.css';
import { cva } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadImage } from '../../src/common/utils/canvas';
import { SECTIONS, type SectionDefinition, SOCIAL_LINKS } from '../../src/sections/registry';
import {
  DOSSIER_PORTRAIT_MAP,
  DOSSIER_TEMPLATES,
  EMAIL_PORTRAIT_MAP,
  EMAIL_TEMPLATES,
  getSoHSymbolInfo,
} from '../../src/sections/valorant/data/valorantData';
import { renderDossierCanvas } from '../../src/sections/valorant/tools/dossiers/renderDossierCanvas';
import { renderEmailCanvas } from '../../src/sections/valorant/tools/emails/renderEmailCanvas';
import type { BlogCard } from '../blog/blogCards';
import { CardFrame, CardPanel, DataRows, Mono, TileGrid, ToolPreview } from './cardKit';

declare global {
  interface Window {
    /** Set by cardPage.ts when rendering blog post cards */
    __BLOG_CARDS__?: BlogCard[];
  }
}

const sectionTileVariants = cva(
  'bg-canvas border-t-4 border-t-accent p-6 h-[236px] flex flex-col justify-between',
);

function SectionTile({ section }: { section: SectionDefinition }) {
  return (
    <div className={sectionTileVariants({ className: section.accentClass })}>
      <Mono size="sm" tone="accent" bold>
        {section.tag}
      </Mono>
      <span className="font-display text-[34px] leading-tight font-bold uppercase text-ink">
        {section.title}
      </span>
    </div>
  );
}

function ToolTile({ label, art }: { label: string; art: ReactNode }) {
  return (
    <div className="bg-canvas flex flex-col">
      <div className="h-[190px] flex items-center justify-center">{art}</div>
      <Mono box="caption" size="sm" tone="ink">
        {label}
      </Mono>
    </div>
  );
}

function SoHLetter({ letter }: { letter: string }) {
  return (
    <div className="w-[88px] flex flex-col items-center">
      <div className="h-[150px] flex items-center">
        <img src={getSoHSymbolInfo(letter).src} alt="" className="max-h-[150px]" />
      </div>
      <Mono size="lg" tone="accent" bold>
        {letter.toUpperCase()}
      </Mono>
    </div>
  );
}

function AboutPanel() {
  return (
    <CardPanel fill="canvas" layout="row">
      <img src="/assets/disturbo.png" alt="" className="size-[250px]" />
      <div className="flex-1 border-l border-hairline px-10 flex flex-col justify-center gap-6">
        <span className="font-display text-[40px] leading-tight font-bold text-ink">
          Community tools, lore, and datamining
        </span>
        <div className="flex gap-4">
          {SOCIAL_LINKS.map((link) => (
            <Mono key={link.code} box="chip" size="sm" tone="accent">
              {link.code}
            </Mono>
          ))}
        </div>
      </div>
    </CardPanel>
  );
}

const [emailBg, emailPortrait, dossierBg, dossierPortrait] = await Promise.all([
  loadImage(EMAIL_TEMPLATES.valorant.src),
  loadImage(EMAIL_PORTRAIT_MAP.viper),
  loadImage(DOSSIER_TEMPLATES.fade_dossier.src),
  loadImage(DOSSIER_PORTRAIT_MAP.viper),
  ...['Light', 'Regular', 'Bold'].map((weight) => document.fonts.load(`20px DINNext-${weight}`)),
]);

const drawEmail = (ctx: CanvasRenderingContext2D) =>
  renderEmailCanvas(ctx, emailBg, emailPortrait, {
    title: 'CUSTOM EMAILS',
    body: 'Generate your own VALORANT-style emails',
    sender: 'Viper',
    receiver: '',
    date: '',
  });

const drawDossier = (ctx: CanvasRenderingContext2D) =>
  renderDossierCanvas(ctx, dossierBg, dossierPortrait, {
    templateId: 'fade_dossier',
    header: '',
    body: 'CUSTOM DOSSIERS\n\nGenerate your own VALORANT-style dossiers',
  });

const VERSION_ROWS = [
  ['6.11', 'UE 4.27', 'GAME_Valorant_6_11'],
  ['6.01', 'UE 4.26', 'GAME_Valorant_6_01'],
  ['4.04', 'UE 4.25', 'GAME_Valorant_4_04'],
];

const LEGAL_ROWS = [
  ['POLICY', 'Riot Games Legal Jibber Jabber'],
  ['ASSETS', 'Owned by Riot Games'],
  ['LICENSE', 'GPL-3.0'],
];

const SOH_WORDS = ['decode', 'me'];

createRoot(document.getElementById('root') as HTMLElement).render(
  <>
    <CardFrame id="home" theme="sys" tag="[TOOL_INDEX]" title="Disturbo's Corner">
      <TileGrid>
        {SECTIONS.map((section) => (
          <SectionTile key={section.id} section={section} />
        ))}
      </TileGrid>
    </CardFrame>

    <CardFrame id="about" theme="sys" tag="[SYS // PROFILE]" title="About Disturbo">
      <AboutPanel />
    </CardFrame>

    <CardFrame id="valorant" theme="val" tag="[VALORANT]" title="Valorant Toolkit">
      <TileGrid>
        <ToolTile
          label="EMAILS"
          art={<img src={EMAIL_PORTRAIT_MAP.viper} alt="" className="h-[160px]" />}
        />
        <ToolTile
          label="DOSSIERS"
          art={<img src={DOSSIER_PORTRAIT_MAP.viper} alt="" className="h-[160px]" />}
        />
        <ToolTile
          label="SOH_SCRIPT"
          art={<img src={getSoHSymbolInfo('d').src} alt="" className="h-[120px]" />}
        />
        <ToolTile
          label="VERSIONS"
          art={
            <Mono size="xl" tone="accent" bold>
              {VERSION_ROWS[0][0]}
            </Mono>
          }
        />
      </TileGrid>
    </CardFrame>

    <CardFrame id="legal" theme="val" tag="[VALORANT // LEGAL]" title="Legal & Credits">
      <DataRows kinds={['label', 'valueEnd']} rows={LEGAL_ROWS} />
    </CardFrame>

    <CardFrame id="not-found" theme="sys" tag="[ERR_404 // HTTP_404]" title="Sector Not Found">
      <CardPanel fill="hatch" layout="center">
        <Mono size="hero" tone="dim" bold>
          404
        </Mono>
      </CardPanel>
    </CardFrame>

    <CardFrame id="emails" theme="val" tag="[TERMINAL_EMAILS]" title="Email Generator">
      <ToolPreview x={8} y={0} span={584} draw={drawEmail} />
    </CardFrame>

    <CardFrame id="dossiers" theme="val" tag="[AGENT_DOSSIERS]" title="Dossier Generator">
      <ToolPreview x={20} y={18} span={530} draw={drawDossier} />
    </CardFrame>

    <CardFrame
      id="soh-script"
      theme="val"
      tag="[SCIONS OF HOURGLASS]"
      title="SoH Script Translator"
    >
      <CardPanel fill="canvas" layout="row" padded>
        {SOH_WORDS.flatMap((word, wordIndex) => [
          wordIndex > 0 && <div key={`gap-${word}`} className="w-[88px]" />,
          ...Array.from(word, (letter, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, letters repeat
            <SoHLetter key={`${word}-${index}`} letter={letter} />
          )),
        ])}
      </CardPanel>
    </CardFrame>

    <CardFrame id="versions" theme="val" tag="[DATAMINE_INDEX]" title="Version Utils">
      <DataRows kinds={['label', 'value', 'accentEnd']} rows={VERSION_ROWS} />
    </CardFrame>

    {window.__BLOG_CARDS__?.map((card, index) => (
      <CardFrame
        key={card.path}
        id={`blog-${index}`}
        theme="sys"
        size="blog"
        tag="[BLOG]"
        site="BLOG.DISTURBO.ME"
        title={card.title}
      >
        <CardPanel fill="hatch" layout="grow">
          {card.art && <img src={card.art} alt="" className="size-full object-cover" />}
        </CardPanel>
      </CardFrame>
    ))}
  </>,
);
