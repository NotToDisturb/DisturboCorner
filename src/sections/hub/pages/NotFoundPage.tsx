import { Link } from '@tanstack/react-router';
import { ArrowRightIcon } from '@/common/components/Icons';
import { HudBlueprintGrid, HudPanel, hudButtonVariants } from '@/common/components/ui';
import { HubLayout } from '@/sections/hub/layout/HubLayout';

export function NotFoundPage() {
  return (
    <HubLayout>
      <HudBlueprintGrid>
        <HudPanel
          reticle="all"
          accentEdge="top"
          className="md:p-6 flex flex-wrap items-end justify-between gap-4"
        >
          <div>
            <div className="font-mono-hud text-xs text-accent tnum">[ERR_404 // HTTP_404]</div>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase text-ink mt-1 tnum">
              404 // SECTOR_NOT_FOUND
            </h1>
            <p className="text-xs md:text-sm text-muted mt-1.5">
              Couldn&apos;t find what you&apos;re looking for. While you&apos;re here, how about
              taking a look at this video?
            </p>
          </div>

          <Link
            to="/"
            className={hudButtonVariants({ variant: 'primary', size: 'md', className: 'shrink-0' })}
          >
            <span>RETURN_TO_INDEX</span>
            <ArrowRightIcon />
          </Link>
        </HudPanel>

        <HudPanel className="md:p-5 bg-canvas">
          <div className="w-full max-w-3xl mx-auto border border-hairline aspect-video bg-black">
            <iframe
              className="w-full h-full border-0"
              src="https://www.youtube.com/embed/4xf4LgvtP0g"
              title="Got lost? | Disturbo's corner"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </HudPanel>
      </HudBlueprintGrid>
    </HubLayout>
  );
}
