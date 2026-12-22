import { Link } from '@tanstack/react-router';
import { useState } from 'react';
import { FillerCell, getFillerVariants } from '@/common/components/FillerCell';
import { ArrowRightIcon, ExternalLinkIcon, LockIcon, ShuffleIcon } from '@/common/components/Icons';
import { HudBlueprintGrid, HudButton, HudPanel, hudPanelVariants } from '@/common/components/ui';
import { cn } from '@/common/utils/cn';
import { SPOTLIGHT_POOL } from '@/sections/hub/data/spotlightPool';
import { pickTwoItems } from '@/sections/hub/utils/spotlight';
import {
  SECTIONS,
  type SectionDefinition,
  SITE_REPO_URL,
  SOCIAL_LINKS,
  SPOTLIGHT_TOOLS,
  type SpotlightItem,
} from '@/sections/registry';

const SECTION_CARD_CLASS = cn(
  hudPanelVariants({ reticle: 'corners', accentEdge: 'top' }),
  'mech text-left md:p-5 hover:bg-elevated flex flex-col justify-between gap-5 group',
);

const SPOTLIGHT_CARD_CLASS = cn(
  hudPanelVariants({ accentEdge: 'left' }),
  'mech text-left p-3.5 hover:bg-elevated flex items-center justify-between gap-3 group',
);

interface HomePageProps {
  sections?: SectionDefinition[];
  spotlightPool?: readonly SpotlightItem[];
}

export function HomePage({ sections = SECTIONS, spotlightPool = SPOTLIGHT_POOL }: HomePageProps) {
  const [spotlight, setSpotlight] = useState(() => pickTwoItems(spotlightPool));

  const fillers = getFillerVariants(sections.length, 3);

  const handleReroll = () => {
    setSpotlight((prev) =>
      pickTwoItems(
        spotlightPool,
        prev.map((item) => item.path),
      ),
    );
  };

  return (
    <>
      <HudBlueprintGrid className="grid-cols-1 md:grid-cols-12">
        <HudPanel reticle="all" className="md:col-span-8 md:p-5">
          <div className="font-mono-hud text-xs text-accent">[SYS // WORKBENCH]</div>
          <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-ink mt-1">
            DISTURBO&apos;S CORNER
          </h1>
          <p className="text-xs md:text-sm text-muted mt-1.5 max-w-xl leading-relaxed">
            Modular hub of interactive tools, generators, and community utilities.
          </p>
        </HudPanel>

        <HudPanel className="md:col-span-4 font-mono-hud text-xs flex flex-col justify-between">
          <div className="space-y-1.5">
            <div className="flex justify-between border-b border-hairline pb-1">
              <span className="text-muted">SECTIONS</span>
              <span className="text-ink tnum">{String(sections.length).padStart(2, '0')}</span>
            </div>
            <div className="flex justify-between border-b border-hairline pb-1">
              <span className="text-muted">LIVE_TOOLS</span>
              <span className="text-ink tnum">
                {String(SPOTLIGHT_TOOLS.length).padStart(2, '0')}
              </span>
            </div>
            <div className="flex justify-between border-b border-hairline pb-1">
              <span className="text-muted">STATUS</span>
              <span className="text-accent">ONLINE</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted">SOURCE</span>
              <a
                href={SITE_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="mech text-ink hover:text-accent inline-flex items-center gap-1"
              >
                <span>GITHUB_REPO</span>
                <ExternalLinkIcon />
              </a>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-hairline flex items-center justify-between text-muted">
            <span>LINKS</span>
            <div className="flex gap-2.5">
              {SOCIAL_LINKS.map((link) => (
                <a
                  key={link.code}
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label}
                  className="mech hover:text-ink"
                >
                  {link.code}
                </a>
              ))}
            </div>
          </div>
        </HudPanel>
      </HudBlueprintGrid>

      <section className="hidden md:block space-y-2">
        <div className="flex items-center justify-between font-mono-hud text-xs text-muted">
          <span>// SPOTLIGHT · RANDOMIZED MODULES</span>
          <HudButton variant="subtle" size="xs" onClick={handleReroll}>
            <ShuffleIcon />
            <span>REROLL</span>
          </HudButton>
        </div>

        <HudBlueprintGrid as="div" className="grid-cols-2">
          {spotlight.map((item) => {
            const className = cn(SPOTLIGHT_CARD_CLASS, item.accentClass);
            const cardContent = (
              <>
                <div className="min-w-0">
                  <div className="font-mono-hud text-xs text-accent">{item.sectionTag}</div>
                  <div className="font-display text-sm font-bold uppercase text-ink mt-0.5 truncate">
                    {item.name}
                  </div>
                  <div className="text-xs text-muted mt-0.5 truncate">{item.desc}</div>
                </div>
                <span className="text-active group-hover:text-ink shrink-0">
                  <ArrowRightIcon />
                </span>
              </>
            );

            return item.external ? (
              <a key={item.path} href={item.path} className={className}>
                {cardContent}
              </a>
            ) : (
              <Link key={item.path} to={item.path} className={className}>
                {cardContent}
              </Link>
            );
          })}
        </HudBlueprintGrid>
      </section>

      <section className="space-y-2">
        <div className="flex items-center justify-between font-mono-hud text-xs text-muted">
          <span>// SECTIONS</span>
          <span className="tnum">{String(sections.length).padStart(2, '0')} ACTIVE_SLOTS</span>
        </div>

        <HudBlueprintGrid as="div" className="grid-cols-1 md:grid-cols-3">
          {sections.map((sec) => {
            if (sec.status === 'queued') {
              return (
                <HudPanel
                  key={sec.id}
                  accentEdge="top"
                  aria-disabled="true"
                  className={cn(
                    sec.accentClass,
                    'md:p-5 flex flex-col justify-between gap-5 select-none opacity-65 cursor-not-allowed bg-subtle',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono-hud text-xs">
                      <span className="font-bold tracking-wider text-accent">{sec.tag}</span>
                      <span className="text-muted tnum">{sec.meta}</span>
                    </div>
                    <h2 className="font-display text-xl font-bold uppercase tracking-tight text-ink mt-2">
                      {sec.title}
                    </h2>
                    <p className="text-xs text-muted mt-1.5 leading-relaxed">{sec.desc}</p>
                  </div>

                  <div className="pt-3 border-t border-hairline flex items-center justify-between font-mono-hud text-xs text-dim">
                    <span className="tnum truncate">
                      {sec.id} // {sec.displayPath}
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <LockIcon />
                      <span>LOCKED</span>
                    </span>
                  </div>
                </HudPanel>
              );
            }

            const cardContent = (
              <>
                <div>
                  <div className="flex items-center justify-between gap-2 font-mono-hud text-xs">
                    <span className="font-bold tracking-wider text-accent">{sec.tag}</span>
                    <span className="text-muted tnum">{sec.meta}</span>
                  </div>
                  <h2 className="font-display text-xl font-bold uppercase tracking-tight text-ink mt-2">
                    {sec.title}
                  </h2>
                  <p className="text-xs text-muted mt-1.5 leading-relaxed">{sec.desc}</p>
                </div>

                <div className="pt-3 border-t border-hairline flex items-center justify-between font-mono-hud text-xs">
                  <span className="text-muted group-hover:text-ink tnum truncate">
                    {sec.id} // {sec.displayPath}
                  </span>
                  <span className="text-active group-hover:text-ink shrink-0">
                    <ArrowRightIcon />
                  </span>
                </div>
              </>
            );

            if (sec.status === 'external') {
              return (
                <a key={sec.id} href={sec.path} className={cn(SECTION_CARD_CLASS, sec.accentClass)}>
                  {cardContent}
                </a>
              );
            }

            return (
              <Link key={sec.id} to={sec.path} className={cn(SECTION_CARD_CLASS, sec.accentClass)}>
                {cardContent}
              </Link>
            );
          })}

          {fillers.map((variant) => (
            <FillerCell
              key={`hub-filler-${variant}`}
              variant={variant}
              description={
                variant === '404'
                  ? 'No module mounted at this coordinate yet. Check back after the next side-project rabbit hole.'
                  : 'Slot reserved in blueprint matrix. Future section pending allocation.'
              }
            />
          ))}
        </HudBlueprintGrid>
      </section>

      <HudBlueprintGrid>
        <HudPanel
          accentEdge="left"
          className="flex flex-wrap items-center justify-between gap-3 font-mono-hud text-xs"
        >
          <div className="space-y-1 max-w-2xl">
            <div className="text-accent">[NOTE // AI_ASSISTED_BUILD]</div>
            <p className="font-sans text-xs text-muted leading-relaxed">
              This site was built with heavy AI assistance, but a human was involved in every UI
              design and tool implementation decision.
            </p>
          </div>
          <Link
            to="/about"
            hash="ai-stance"
            className="mech text-ink hover:text-accent inline-flex items-center gap-1.5 shrink-0"
          >
            <span>READ_AI_STANCE</span>
            <ArrowRightIcon />
          </Link>
        </HudPanel>
      </HudBlueprintGrid>
    </>
  );
}
