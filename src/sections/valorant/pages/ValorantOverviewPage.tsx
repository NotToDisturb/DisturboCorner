import { Link } from '@tanstack/react-router';
import { FillerCell, getFillerVariants } from '@/common/components/FillerCell';
import { ArrowRightIcon } from '@/common/components/Icons';
import { HudBlueprintGrid, HudPanel, hudPanelVariants } from '@/common/components/ui';
import { cn } from '@/common/utils/cn';
import { VALORANT_TOOLS } from '@/sections/valorant/data/valorantData';

const TOOL_CARD_CLASS = cn(
  hudPanelVariants({ reticle: 'corners', accentEdge: 'top' }),
  'mech text-left md:p-5 hover:bg-elevated flex flex-col justify-between gap-5 group',
);

export function ValorantOverviewPage() {
  const fillers = getFillerVariants(VALORANT_TOOLS.length, 3);

  return (
    <>
      <HudBlueprintGrid>
        <HudPanel
          reticle="corners"
          accentEdge="top"
          className="md:p-5 flex flex-wrap items-end justify-between gap-3"
        >
          <div>
            <div className="font-mono-hud text-xs text-accent font-bold">
              [VALORANT // SECTION_01]
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase text-ink mt-1">
              VALORANT TOOLKIT
            </h1>
            <p className="text-xs md:text-sm text-muted mt-1 max-w-xl">
              In-game document generators, Scions of Hourglass cipher tools, and datamining version
              utilities.
            </p>
          </div>
          <div className="font-mono-hud text-xs text-muted tnum">
            MODULES:{' '}
            <span className="text-ink">
              {String(VALORANT_TOOLS.length).padStart(2, '0')} ACTIVE
            </span>
          </div>
        </HudPanel>
      </HudBlueprintGrid>

      <HudBlueprintGrid className="grid-cols-1 md:grid-cols-3">
        {VALORANT_TOOLS.map((tool) => (
          <Link key={tool.id} to={tool.path} className={TOOL_CARD_CLASS}>
            <div>
              <div className="flex items-center justify-between font-mono-hud text-xs">
                <span className="text-accent font-bold tnum">[VAL_{tool.id}]</span>
                <span className="text-muted">READY</span>
              </div>
              <h2 className="font-display text-lg font-bold uppercase text-ink mt-2">
                {tool.title}
              </h2>
              <p className="text-xs text-muted mt-1 leading-relaxed">{tool.desc}</p>
            </div>

            <div className="pt-3 border-t border-hairline flex items-center justify-between font-mono-hud text-xs">
              <span className="text-muted group-hover:text-ink">LAUNCH</span>
              <span className="text-active group-hover:text-ink">
                <ArrowRightIcon />
              </span>
            </div>
          </Link>
        ))}

        {fillers.map((variant) => (
          <FillerCell
            key={`val-filler-${variant}`}
            variant={variant}
            description={
              variant === '404'
                ? 'No VALORANT module deployed to this coordinate yet.'
                : 'Reserved matrix cell for future VALORANT utilities.'
            }
          />
        ))}
      </HudBlueprintGrid>
    </>
  );
}
