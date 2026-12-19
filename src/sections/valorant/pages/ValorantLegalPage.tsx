import { ExternalLinkIcon } from '@/common/components/Icons';
import {
  HudBlueprintGrid,
  HudPageHeader,
  HudPanel,
  hudButtonVariants,
} from '@/common/components/ui';
import { SITE_REPO_URL } from '@/sections/registry';
import { BACKGROUNDS_DRIVE_URL } from '@/sections/valorant/data/valorantData';

export function ValorantLegalPage() {
  return (
    <>
      <HudPageHeader tag="[VALORANT // LEGAL_&_CREDITS]" title="LEGAL & ASSET CREDITS" />

      <HudBlueprintGrid>
        <HudPanel reticle="corners" accentEdge="top" className="md:p-5 space-y-4">
          <div className="font-mono-hud text-xs text-accent">[01 // RIOT_GAMES_POLICY]</div>
          <h2 className="font-display text-lg font-bold uppercase text-ink">
            Riot Games&apos; &quot;Legal Jibber Jabber&quot;
          </h2>
          <p className="text-xs md:text-sm text-muted leading-relaxed">
            Disturbo&apos;s corner was created under Riot Games&apos; &quot;Legal Jibber
            Jabber&quot; policy using assets owned by Riot Games. Riot Games does not endorse or
            sponsor this project.
          </p>

          <div className="border border-hairline bg-canvas p-3.5 space-y-2 font-mono-hud text-xs">
            <div className="text-muted">// REFERENCED_ASSETS_&amp;_ARCHIVES</div>
            <ul className="space-y-1.5 text-ink">
              <li className="flex flex-wrap items-center gap-2">
                <span className="text-accent">·</span>
                <a
                  href="https://www.artstation.com/artwork/xJN8VO"
                  target="_blank"
                  rel="noreferrer"
                  className="mech underline hover:text-accent"
                >
                  Grafit Studio environments
                </a>
                <span className="text-muted">(</span>
                <a
                  href="https://cdna.artstation.com/p/assets/images/images/031/820/330/large/grafit-studio-illustration-1-for-publishing.jpg?1604676250"
                  target="_blank"
                  rel="noreferrer"
                  className="mech underline text-muted hover:text-ink"
                >
                  1
                </a>
                <span className="text-muted">,</span>
                <a
                  href="https://cdnb.artstation.com/p/assets/images/images/031/820/295/large/grafit-studio-illustration-7-for-publishing.jpg?1604676164"
                  target="_blank"
                  rel="noreferrer"
                  className="mech underline text-muted hover:text-ink"
                >
                  2
                </a>
                <span className="text-muted">)</span>
              </li>

              <li className="flex flex-wrap items-center gap-2">
                <span className="text-accent">·</span>
                <a
                  href="https://www.artstation.com/artwork/xJN8VO"
                  target="_blank"
                  rel="noreferrer"
                  className="mech underline hover:text-accent"
                >
                  ENVAR Studio mograph frames
                </a>
                <span className="text-muted">(</span>
                <a
                  href="https://cdnb.artstation.com/p/assets/images/images/032/339/859/large/atey-ghailan-envar-studio-illustration-2render4.jpg?1606162167"
                  target="_blank"
                  rel="noreferrer"
                  className="mech underline text-muted hover:text-ink"
                >
                  1
                </a>
                <span className="text-muted">)</span>
              </li>

              <li className="flex flex-wrap items-center gap-2 pt-1.5 border-t border-hairline">
                <span className="text-accent">·</span>
                <span className="text-muted">VALORANT Backgrounds Archive:</span>
                <a
                  href={BACKGROUNDS_DRIVE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="mech text-ink hover:text-accent inline-flex items-center gap-1 underline"
                >
                  <span>GOOGLE_DRIVE_FOLDER</span>
                  <ExternalLinkIcon />
                </a>
              </li>
            </ul>
          </div>
        </HudPanel>

        <HudPanel className="md:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono-hud text-xs">
            <span className="text-accent">[02 // LICENSE // GPL-3.0]</span>
            <a
              href={SITE_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className={hudButtonVariants({ variant: 'surface', size: 'xs' })}
            >
              <span>SOURCE_REPO</span>
              <ExternalLinkIcon />
            </a>
          </div>

          <pre className="hud-scroll border border-hairline bg-canvas p-3.5 font-mono-hud text-xs text-muted whitespace-pre-wrap leading-relaxed overflow-x-auto">
            {`VALORANT Email and Dossier generator
Copyright (C) 2022 Disturbo

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU General Public License as published by
the Free Software Foundation, either version 3 of the License, or
(at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU General Public License for more details.

You should have received a copy of the GNU General Public License
along with this program. If not, see https://www.gnu.org/licenses/.`}
          </pre>
        </HudPanel>
      </HudBlueprintGrid>
    </>
  );
}
