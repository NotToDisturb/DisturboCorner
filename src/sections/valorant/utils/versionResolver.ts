export interface ManifestRecord {
  manifest: string;
  branch: 'release' | 'pbe' | string;
  version: string;
  date?: string;
  upload_timestamp?: number;
  release_timestamp?: number;
}

export interface UeVersionEntry {
  unreal_engine: string;
  umodel: string;
  fmodel: string;
}

export interface UeVersionsResponse {
  order: string[];
  data: Record<string, UeVersionEntry>;
}

export interface ResolvedEngineTarget {
  key: string;
  rangeLabel: string;
  unrealEngine: string;
  fmodel: string;
  umodel: string;
}

function parseVersionKey(key: string): [number, number] {
  const parts = key.split('.');
  const major = Number.parseInt(parts[0] ?? '0', 10) || 0;
  const minor = Number.parseInt(parts[1] ?? '0', 10) || 0;
  return [major, minor];
}

function formatVersionNumber(value: number): string {
  const major = Math.floor(value / 100);
  const minor = value % 100;
  return `${major}.${String(minor).padStart(2, '0')}`;
}

/**
 * Range-aware matching for partial or exact VALORANT version queries.
 * - "6"    -> intersects [6.00 .. 6.99]
 * - "6.0"  -> intersects [6.00 .. 6.09]
 * - "6.05" -> exact [6.05 .. 6.05]
 */
export function resolveVersionTargets(
  rawQuery: string,
  ueVersions: UeVersionsResponse | undefined,
): ResolvedEngineTarget[] {
  if (!ueVersions) return [];
  const q = rawQuery.trim();
  if (!q) return [];

  const parts = q.split('.').filter((p) => p !== '');
  const major = Number.parseInt(parts[0] ?? '', 10);
  if (Number.isNaN(major)) return [];

  let minVal: number;
  let maxVal: number;

  if (parts.length === 1) {
    minVal = major * 100;
    maxVal = major * 100 + 99;
  } else {
    const minorRaw = parts[1];
    const minor = Number.parseInt(minorRaw, 10);
    if (Number.isNaN(minor)) {
      minVal = major * 100;
      maxVal = major * 100 + 99;
    } else if (minorRaw.length === 1 && !q.endsWith('.')) {
      minVal = major * 100 + minor * 10;
      maxVal = major * 100 + minor * 10 + 9;
    } else {
      minVal = major * 100 + minor;
      maxVal = minVal;
    }
  }

  const ordered = ueVersions.order
    .filter((key) => Boolean(ueVersions.data[key]))
    .map((key) => {
      const [ma, mi] = parseVersionKey(key);
      return {
        key,
        low: ma * 100 + mi,
        entry: ueVersions.data[key],
      };
    });

  const matches: ResolvedEngineTarget[] = [];

  for (let i = 0; i < ordered.length; i++) {
    const cur = ordered[i];
    const high = i === 0 ? 99999 : ordered[i - 1].low - 1;
    if (maxVal >= cur.low && minVal <= high) {
      const rangeLabel =
        i === 0
          ? `${formatVersionNumber(cur.low)}+`
          : `${formatVersionNumber(cur.low)} – ${formatVersionNumber(high)}`;

      matches.push({
        key: cur.key,
        rangeLabel,
        unrealEngine: cur.entry.unreal_engine,
        fmodel: cur.entry.fmodel,
        umodel: cur.entry.umodel,
      });
    }
  }

  return matches;
}
