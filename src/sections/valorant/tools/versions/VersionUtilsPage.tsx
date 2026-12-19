import { useQuery } from '@tanstack/react-query';
import { cva } from 'class-variance-authority';
import { useMemo, useState } from 'react';
import { ExternalLinkIcon } from '@/common/components/Icons';
import {
  HudBlueprintGrid,
  HudCopyButton,
  HudField,
  HudInput,
  HudPageHeader,
  HudPanel,
  HudToggle,
  hudButtonVariants,
} from '@/common/components/ui';
import { useCopyToClipboard } from '@/common/hooks/useCopyToClipboard';
import {
  FMODEL_REPO_URL,
  MANIFESTS_URL,
  UE_VERSIONS_URL,
  VALORANT_AES_KEY,
} from '@/sections/valorant/data/valorantData';
import {
  type ManifestRecord,
  resolveVersionTargets,
  type UeVersionsResponse,
} from '@/sections/valorant/utils/versionResolver';

const branchBadgeVariants = cva('px-1.5 py-0.5 text-[10px] border shrink-0 uppercase', {
  variants: {
    branch: {
      pbe: 'border-dnd text-dnd',
      release: 'border-accent text-accent',
    },
  },
});

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  return res.json() as Promise<T>;
}

export function VersionUtilsPage() {
  const [query, setQuery] = useState<string>('');
  const [includeRelease, setIncludeRelease] = useState<boolean>(true);
  const [includePbe, setIncludePbe] = useState<boolean>(false);
  const { copiedKey, copy } = useCopyToClipboard();

  const manifestsQuery = useQuery({
    queryKey: ['valorant', 'manifests'],
    queryFn: () => fetchJson<ManifestRecord[]>(MANIFESTS_URL),
  });

  const ueVersionsQuery = useQuery({
    queryKey: ['valorant', 'ue-versions'],
    queryFn: () => fetchJson<UeVersionsResponse>(UE_VERSIONS_URL),
  });

  const filteredManifests = useMemo(() => {
    const data = manifestsQuery.data ?? [];
    const trimmed = query.trim();
    if (!trimmed) return [];

    return data.filter((item) => {
      const branchMatch =
        (includeRelease && item.branch === 'release') || (includePbe && item.branch === 'pbe');
      return branchMatch && item.version.includes(trimmed);
    });
  }, [manifestsQuery.data, query, includeRelease, includePbe]);

  const targets = useMemo(
    () => resolveVersionTargets(query, ueVersionsQuery.data),
    [query, ueVersionsQuery.data],
  );

  const handleCopyAllManifests = () => {
    if (filteredManifests.length === 0) return;
    const joined = filteredManifests.map((m) => m.manifest).join(', ');
    void copy(joined, 'ALL');
  };

  return (
    <>
      <HudPageHeader tag="[VAL_04 // DATAMINE_INDEX]" title="VERSION UTILS" />

      <HudBlueprintGrid>
        {/* Query Bar & Branch Toggles */}
        <HudPanel className="flex flex-wrap items-end justify-between gap-3">
          <HudField
            htmlFor="version-query"
            label='QUERY_VALORANT_VERSION (E.G. "08.08" OR "6")'
            className="flex-1 min-w-[200px]"
          >
            <HudInput
              id="version-query"
              type="text"
              maxLength={16}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. 08.08 or 6"
              className="tnum"
            />
          </HudField>

          <div className="flex items-center gap-1.5">
            <HudToggle pressed={includeRelease} onPressedChange={setIncludeRelease}>
              [RELEASE: {includeRelease ? 'ON' : 'OFF'}]
            </HudToggle>
            <HudToggle pressed={includePbe} onPressedChange={setIncludePbe}>
              [PBE: {includePbe ? 'ON' : 'OFF'}]
            </HudToggle>
          </div>
        </HudPanel>

        {/* Results Split */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-px bg-hairline">
          {/* Manifests Column */}
          <HudPanel reticle="corners" className="md:col-span-7 space-y-3">
            <div className="flex items-center justify-between font-mono-hud text-xs">
              <span className="text-muted">
                MANIFESTS (
                <span className="text-ink tnum">
                  {String(filteredManifests.length).padStart(2, '0')}
                </span>
                )
              </span>

              <HudCopyButton
                copied={copiedKey === 'ALL'}
                disabled={filteredManifests.length === 0}
                label="COPY_ALL"
                onClick={handleCopyAllManifests}
              />
            </div>

            <div className="hud-scroll border border-hairline divide-y divide-hairline font-mono-hud text-xs bg-canvas max-h-[380px] overflow-y-auto">
              {manifestsQuery.isLoading ? (
                <div className="p-3 text-muted">[LOADING_MANIFEST_ARCHIVE...]</div>
              ) : manifestsQuery.isError ? (
                <div className="p-3 text-accent">[ERR // FAILED_TO_FETCH_MANIFESTS]</div>
              ) : query.trim().length === 0 ? (
                <div className="p-3 text-dim">[ENTER_VERSION_TO_SEARCH_MANIFESTS]</div>
              ) : filteredManifests.length === 0 ? (
                <div className="p-3 text-dim">[NO_MATCHING_MANIFESTS]</div>
              ) : (
                filteredManifests.map((item) => {
                  const rowKey = `${item.branch}-${item.manifest}`;
                  return (
                    <div key={rowKey} className="px-3 py-2 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={branchBadgeVariants({
                            branch: item.branch === 'pbe' ? 'pbe' : 'release',
                          })}
                        >
                          {item.branch}
                        </span>
                        <span className="text-muted tnum truncate">{item.version}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => void copy(item.manifest, rowKey)}
                        className="mech text-ink hover:text-accent tnum shrink-0 cursor-pointer"
                        title="Click to copy manifest ID"
                      >
                        {copiedKey === rowKey ? '[COPIED]' : item.manifest}
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </HudPanel>

          {/* Engine // FModel Target + AES Key */}
          <div className="md:col-span-5 flex flex-col gap-px bg-hairline">
            <HudPanel className="space-y-2.5 flex-1">
              <div className="flex items-center justify-between gap-2 font-mono-hud text-xs">
                <span className="text-muted">ENGINE // FMODEL_TARGET</span>
                <a
                  href={FMODEL_REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={hudButtonVariants({
                    variant: 'surface',
                    size: 'xs',
                    className: 'shrink-0',
                  })}
                >
                  <span>FMODEL</span>
                  <ExternalLinkIcon />
                </a>
              </div>

              <div className="font-mono-hud text-xs">
                {ueVersionsQuery.isLoading ? (
                  <div className="border border-hairline bg-canvas p-3 text-muted">
                    [LOADING_UE_TARGETS...]
                  </div>
                ) : ueVersionsQuery.isError ? (
                  <div className="border border-hairline bg-canvas p-3 text-accent">
                    [ERR // FAILED_TO_FETCH_UE_VERSIONS]
                  </div>
                ) : targets.length === 0 ? (
                  <div className="border border-hairline bg-canvas p-3 text-dim">
                    [ENTER_VERSION_TO_RESOLVE]
                  </div>
                ) : (
                  <div className="border border-hairline divide-y divide-hairline bg-canvas">
                    {targets.map((target) => (
                      <div key={target.key} className="p-2.5 space-y-1">
                        <div className="flex justify-between gap-2">
                          <span className="text-muted tnum">{target.rangeLabel}</span>
                          <span className="text-ink font-bold tnum">UE {target.unrealEngine}</span>
                        </div>
                        <div className="text-accent font-bold tnum">{target.fmodel}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </HudPanel>

            <HudPanel className="space-y-2">
              <div className="flex items-center justify-between font-mono-hud text-xs">
                <span className="text-muted">VALORANT_AES_KEY</span>
                <HudCopyButton
                  copied={copiedKey === 'AES'}
                  onClick={() => void copy(VALORANT_AES_KEY, 'AES')}
                />
              </div>
              <div className="border border-hairline bg-canvas p-2 font-mono-hud text-xs text-ink break-all tnum">
                {VALORANT_AES_KEY}
              </div>
            </HudPanel>
          </div>
        </div>
      </HudBlueprintGrid>
    </>
  );
}
