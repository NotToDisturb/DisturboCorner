export interface PortraitOption {
  id: string;
  label: string;
  src?: string;
}

export interface PortraitGroup {
  label: string;
  options: PortraitOption[];
}

export interface ValorantToolCard {
  id: string;
  code: string;
  title: string;
  path: string;
  desc: string;
}

export const VALORANT_TOOLS: ValorantToolCard[] = [
  {
    id: '01',
    code: 'EMAIL_GENERATOR',
    title: 'Email Generator',
    path: '/valorant/emails',
    desc: 'Fracture & Range in-game terminal emails with agent portraits and PNG export.',
  },
  {
    id: '02',
    code: 'DOSSIER_GENERATOR',
    title: 'Dossier Generator',
    path: '/valorant/dossiers',
    desc: 'Fade & Atlas dossier graphics with portraits, headers, and PNG export.',
  },
  {
    id: '03',
    code: 'SOH_SCRIPT',
    title: 'SoH Script Translator',
    path: '/valorant/soh-script',
    desc: 'Bidirectional Scions of Hourglass symbol translator, virtual keyboard & export.',
  },
  {
    id: '04',
    code: 'VERSION_UTILS',
    title: 'Version Utils',
    path: '/valorant/versions',
    desc: 'Manifest archive search, Unreal Engine / FModel mapping, and AES key lookup.',
  },
];

export type EmailTemplateId = 'valorant' | 'k-corp' | 'k-ind';

export const EMAIL_TEMPLATES: Record<
  EmailTemplateId,
  { id: EmailTemplateId; label: string; shortLabel: string; src: string }
> = {
  valorant: {
    id: 'valorant',
    label: 'VALORANT',
    shortLabel: 'VALORANT',
    src: '/assets/templates/Email_0_M0_TemplateA_DF.png',
  },
  'k-corp': {
    id: 'k-corp',
    label: 'KINGDOM CORP.',
    shortLabel: 'K-CORP',
    src: '/assets/templates/TX_KA_Email.png',
  },
  'k-ind': {
    id: 'k-ind',
    label: 'KINGDOM IND.',
    shortLabel: 'K-IND',
    src: '/assets/templates/TX_KO_Email.png',
  },
};

export const EMAIL_PORTRAIT_GROUPS: PortraitGroup[] = [
  {
    label: 'VALORANT',
    options: [
      {
        id: 'astra',
        label: 'Astra',
        src: '/assets/portraits/emails/Email_0_M0_PortraitAstra_DF.png',
      },
      {
        id: 'breach',
        label: 'Breach',
        src: '/assets/portraits/emails/Email_0_M0_PortraitBreach_DF.png',
      },
      {
        id: 'brimstone',
        label: 'Brimstone',
        src: '/assets/portraits/emails/Email_0_M0_PortraitBrimstone_DF.png',
      },
      {
        id: 'chamber',
        label: 'Chamber',
        src: '/assets/portraits/emails/Email_0_M0_PortraitChamber_DF.png',
      },
      {
        id: 'clove',
        label: 'Clove',
        src: '/assets/portraits/emails/Email_0_M0_PortraitClove_DF.png',
      },
      {
        id: 'cypher',
        label: 'Cypher',
        src: '/assets/portraits/emails/Email_0_M0_PortraitCypher_DF.png',
      },
      {
        id: 'deadlock',
        label: 'Deadlock',
        src: '/assets/portraits/emails/Email_0_M0_PortraitDeadlock_DF.png',
      },
      { id: 'fade', label: 'Fade', src: '/assets/portraits/emails/Email_0_M0_PortraitFade_DF.png' },
      {
        id: 'harbor',
        label: 'Harbor',
        src: '/assets/portraits/emails/Email_0_M0_PortraitHarbor_DF.png',
      },
      { id: 'jett', label: 'Jett', src: '/assets/portraits/emails/Email_0_M0_PortraitJett_DF.png' },
      {
        id: 'kayo',
        label: 'KAY/O',
        src: '/assets/portraits/emails/Email_0_M0_PortraitKayo_DF.png',
      },
      {
        id: 'killjoy',
        label: 'Killjoy',
        src: '/assets/portraits/emails/Email_0_M0_PortraitKilljoy_DF.png',
      },
      { id: 'neon', label: 'Neon', src: '/assets/portraits/emails/Email_0_M0_PortraitNeon_DF.png' },
      { id: 'omen', label: 'Omen', src: '/assets/portraits/emails/Email_0_M0_PortraitOmen_DF.png' },
      {
        id: 'phoenix',
        label: 'Phoenix *',
        src: '/assets/portraits/emails/edits/Edits_Phoenix.png',
      },
      { id: 'raze', label: 'Raze', src: '/assets/portraits/emails/Email_0_M0_PortraitRaze_DF.png' },
      {
        id: 'reyna',
        label: 'Reyna',
        src: '/assets/portraits/emails/Email_0_M0_PortraitReyna_DF.png',
      },
      { id: 'sage', label: 'Sage', src: '/assets/portraits/emails/Email_0_M0_PortraitSage_DF.png' },
      { id: 'skye', label: 'Skye', src: '/assets/portraits/emails/Email_0_M0_PortraitSkye_DF.png' },
      { id: 'sova', label: 'Sova', src: '/assets/portraits/emails/Email_0_M0_PortraitSova_DF.png' },
      {
        id: 'viper',
        label: 'Viper',
        src: '/assets/portraits/emails/Email_0_M0_PortraitViper_DF.png',
      },
      { id: 'yoru', label: 'Yoru', src: '/assets/portraits/emails/Email_0_M0_PortraitYoru_DF.png' },
      {
        id: 'valorant_logo',
        label: 'VALORANT logo',
        src: '/assets/portraits/emails/Email_0_M0_VALORANTLogo_DF.png',
      },
    ],
  },
  {
    label: 'Fracture',
    options: [
      { id: 'om', label: 'Oran McEneff', src: '/assets/portraits/emails/TX_Oran_Portrait.png' },
      { id: 'rp', label: 'Rúben Pontes', src: '/assets/portraits/emails/TX_Ruben_Portrait.png' },
      {
        id: 'ap',
        label: 'Aurora Pontes',
        src: '/assets/portraits/emails/TX_BitterRose_Emblem.png',
      },
      { id: 'drs', label: 'Dr. Santos', src: '/assets/portraits/emails/TX_Santos_Portrait.png' },
      { id: 'ks', label: 'K-SEC', src: '/assets/portraits/emails/TX_KSEC_Emblem.png' },
      { id: 'sa', label: 'Admin', src: '/assets/portraits/emails/Email_0_M0_PortraitAdmin_DF.png' },
    ],
  },
  {
    label: 'Other',
    options: [
      {
        id: 'greaves',
        label: 'Cpt. Greaves',
        src: '/assets/portraits/emails/Email_0_M0_PortraitGreaves_DF.png',
      },
      {
        id: 'mystery',
        label: 'Mystery',
        src: '/assets/portraits/emails/Email_0_M0_PortraitMysteryA_DF.png',
      },
      { id: 'empty', label: 'No portrait', src: '/assets/portraits/emails/edits/Edits_Empty.png' },
      { id: 'custom', label: 'Custom...' },
    ],
  },
];

export const EMAIL_PORTRAIT_MAP: Record<string, string> = Object.fromEntries(
  EMAIL_PORTRAIT_GROUPS.flatMap((g) => g.options)
    .filter((o): o is PortraitOption & { src: string } => Boolean(o.src))
    .map((o) => [o.id, o.src]),
);

export type DossierTemplateId = 'fade_dossier' | 'atlas_dossier';

export const DOSSIER_TEMPLATES: Record<
  DossierTemplateId,
  { id: DossierTemplateId; label: string; src: string; supportsPortrait: boolean }
> = {
  fade_dossier: {
    id: 'fade_dossier',
    label: 'FADE',
    src: '/assets/templates/Email_1_M0_DossierBGA_DF.png',
    supportsPortrait: true,
  },
  atlas_dossier: {
    id: 'atlas_dossier',
    label: 'ATLAS',
    src: '/assets/templates/TEX_Atlas_Email_BG.png',
    supportsPortrait: false,
  },
};

export const DOSSIER_PORTRAIT_GROUPS: PortraitGroup[] = [
  {
    label: 'VALORANT',
    options: [
      {
        id: 'astra',
        label: 'Astra',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitAstra_DF.png',
      },
      {
        id: 'breach',
        label: 'Breach',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitBreach_DF.png',
      },
      {
        id: 'brimstone',
        label: 'Brimstone',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitBrimstone_DF.png',
      },
      {
        id: 'chamber',
        label: 'Chamber',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitChamber_DF.png',
      },
      {
        id: 'cypher',
        label: 'Cypher',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitCypher_DF.png',
      },
      {
        id: 'jett',
        label: 'Jett',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitJett_DF.png',
      },
      {
        id: 'kayo',
        label: 'KAY/O',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitKayo_DF.png',
      },
      {
        id: 'killjoy',
        label: 'Killjoy',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitKilljoy_DF.png',
      },
      {
        id: 'neon',
        label: 'Neon',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitNeon_DF.png',
      },
      {
        id: 'omen',
        label: 'Omen',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitOmen_DF.png',
      },
      {
        id: 'phoenix',
        label: 'Phoenix',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitPhoenix_DF.png',
      },
      {
        id: 'raze',
        label: 'Raze',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitRaze_DF.png',
      },
      {
        id: 'reyna',
        label: 'Reyna',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitReyna_DF.png',
      },
      {
        id: 'sage',
        label: 'Sage',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitSage_DF.png',
      },
      {
        id: 'skye',
        label: 'Skye',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitSkye_DF.png',
      },
      {
        id: 'sova',
        label: 'Sova',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitSova_DF.png',
      },
      {
        id: 'viper',
        label: 'Viper',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitViper_DF.png',
      },
      {
        id: 'yoru',
        label: 'Yoru',
        src: '/assets/portraits/dossiers/Email_1_M0_DossierPortraitYoru_DF.png',
      },
    ],
  },
  {
    label: 'Other',
    options: [
      {
        id: 'empty',
        label: 'No portrait',
        src: '/assets/portraits/dossiers/edits/Edits_Empty.png',
      },
      { id: 'custom', label: 'Custom...' },
    ],
  },
];

export const DOSSIER_PORTRAIT_MAP: Record<string, string> = Object.fromEntries(
  DOSSIER_PORTRAIT_GROUPS.flatMap((g) => g.options)
    .filter((o): o is PortraitOption & { src: string } => Boolean(o.src))
    .map((o) => [o.id, o.src]),
);

// Scions of Hourglass Script mapping:
// Uppercase A-Z -> hollow symbols; Lowercase a-z -> solid symbols
export const SOH_KEYBOARD_LAYOUTS = {
  ALPHA: ['ABCDEFGHI', 'JKLMNOPQR', 'STUVWXYZ'],
  QWERTY: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
} as const;

export const SOH_HOLLOW_KNOWN = new Set([
  'a',
  'b',
  'c',
  'e',
  'l',
  'n',
  'p',
  'r',
  's',
  't',
  'u',
  'v',
  'y',
]);

export const SOH_HOLLOW_SPECULATIVE = new Set([
  'd',
  'f',
  'g',
  'h',
  'i',
  'j',
  'k',
  'm',
  'o',
  'q',
  'w',
  'x',
  'z',
]);

export const SOH_SOLID_KNOWN = new Set([
  'a',
  'b',
  'c',
  'd',
  'e',
  'f',
  'g',
  'h',
  'i',
  'k',
  'l',
  'm',
  'n',
  'o',
  'p',
  'r',
  's',
  't',
  'u',
  'v',
  'w',
  'y',
]);

export const SOH_SOLID_SPECULATIVE = new Set(['j', 'q', 'x', 'z']);

export function getSoHSymbolInfo(letter: string): {
  src: string;
  speculative: boolean;
  style: 'hollow' | 'solid' | 'other';
} {
  if (letter === ' ') {
    return { src: '/assets/soh-script/space.png', speculative: false, style: 'other' };
  }

  const lower = letter.toLowerCase();
  const isUpper = letter >= 'A' && letter <= 'Z';
  const isLower = letter >= 'a' && letter <= 'z';

  if (isUpper) {
    if (SOH_HOLLOW_KNOWN.has(lower)) {
      return { src: `/assets/soh-script/hollow/${lower}.png`, speculative: false, style: 'hollow' };
    }
    if (SOH_HOLLOW_SPECULATIVE.has(lower)) {
      return {
        src: `/assets/soh-script/hollow/speculative/${lower}.png`,
        speculative: true,
        style: 'hollow',
      };
    }
  } else if (isLower) {
    if (SOH_SOLID_KNOWN.has(lower)) {
      return { src: `/assets/soh-script/solid/${lower}.png`, speculative: false, style: 'solid' };
    }
    if (SOH_SOLID_SPECULATIVE.has(lower)) {
      return {
        src: `/assets/soh-script/solid/speculative/${lower}.png`,
        speculative: true,
        style: 'solid',
      };
    }
  }

  return { src: '/assets/soh-script/unk.png', speculative: false, style: 'other' };
}

export function getAllSoHAssetUrls(): string[] {
  const urls: string[] = ['/assets/soh-script/space.png', '/assets/soh-script/unk.png'];
  for (const ch of SOH_HOLLOW_KNOWN) urls.push(`/assets/soh-script/hollow/${ch}.png`);
  for (const ch of SOH_HOLLOW_SPECULATIVE)
    urls.push(`/assets/soh-script/hollow/speculative/${ch}.png`);
  for (const ch of SOH_SOLID_KNOWN) urls.push(`/assets/soh-script/solid/${ch}.png`);
  for (const ch of SOH_SOLID_SPECULATIVE)
    urls.push(`/assets/soh-script/solid/speculative/${ch}.png`);
  return urls;
}

export const MANIFESTS_URL =
  'https://raw.githubusercontent.com/NotToDisturb/VersionArchive/master/out/manifests.json';

export const UE_VERSIONS_URL =
  'https://raw.githubusercontent.com/NotToDisturb/VersionUtils/master/versionutils/ue_versions.json';

export const FMODEL_REPO_URL = 'https://github.com/NotToDisturb/FModel';

export const BACKGROUNDS_DRIVE_URL =
  'https://drive.google.com/drive/folders/1vbJTIdm4xIvczhY_cAHFTQpb4RfpKEfC?usp=sharing';

export const VALORANT_AES_KEY =
  '0x4BE71AF2459CF83899EC9DC2CB60E22AC4B3047E0211034BBABE9D174C069DD6';
