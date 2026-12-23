export type SectionStatus = 'live' | 'queued' | 'external';

export interface SectionDefinition {
  id: string;
  tag: string;
  title: string;
  path: string;
  displayPath: string;
  accentClass: string;
  meta: string;
  status: SectionStatus;
  desc: string;
}

export interface SpotlightItem {
  sectionTag: string;
  accentClass: string;
  name: string;
  path: string;
  desc: string;
  external?: boolean;
}

export interface BlogPost {
  title: string;
  url: string;
  desc: string;
}

export interface RouteMetaEntry {
  path: string;
  title: string;
  description: string;
  legacyRedirect?: boolean;
  /** Link preview picture: /assets/og/<ogImage>.jpg */
  ogImage: OgImage;
}

// Each id is a card in scripts/og/cards.tsx, drawn into dist/ by `bun run build`
export const OG_IMAGES = [
  'home',
  'about',
  'valorant',
  'emails',
  'dossiers',
  'soh-script',
  'versions',
  'legal',
  'not-found',
] as const;
export type OgImage = (typeof OG_IMAGES)[number];

export interface GlobalNavLink {
  id: 'index' | 'blog' | 'about';
  label: string;
  path: string;
  external?: boolean;
}

export const SITE_URL = 'https://disturbo.me';
export const SITE_BRAND_SHORT = 'DISTURBO.ME';
export const SITE_BRAND_FULL = 'DISTURBO.ME // TOOL_INDEX';
export const SITE_REPO_URL = 'https://github.com/NotToDisturb/DisturboCorner';
export const BLOG_URL = 'https://blog.disturbo.me';

export const GLOBAL_NAV_LINKS: readonly GlobalNavLink[] = [
  { id: 'index', label: '[INDEX]', path: '/' },
  { id: 'blog', label: '[BLOG]', path: BLOG_URL, external: true },
  { id: 'about', label: '[ABOUT]', path: '/about' },
] as const;

export const SOCIAL_LINKS = [
  { code: 'TW', label: 'Twitch', href: 'https://www.twitch.tv/nottodisturb' },
  { code: 'YT', label: 'YouTube', href: 'https://www.youtube.com/c/NotToDisturb' },
  { code: 'X', label: 'X / Twitter', href: 'https://twitter.com/NotToDisturb' },
  { code: 'GH', label: 'GitHub', href: 'https://github.com/NotToDisturb' },
] as const;

export const SECTIONS: SectionDefinition[] = [
  {
    id: '01',
    tag: '[VALORANT]',
    title: 'VALORANT',
    path: '/valorant',
    displayPath: '/VALORANT',
    accentClass: 'theme-val',
    meta: '04 TOOLS',
    status: 'live',
    desc: 'Lore & datamine toolkit — Email & Dossier generators, SoH script translator, and Version Utils.',
  },
  {
    id: '02',
    tag: '[NDS]',
    title: 'Nintendo DS',
    path: '/nds',
    displayPath: '/NDS',
    accentClass: 'theme-nds',
    meta: 'QUEUED',
    status: 'queued',
    desc: 'Flashcard history, firmware archiving, investigations, and lost media. Pending initial module release.',
  },
  {
    id: '03',
    tag: '[D&D]',
    title: 'Dungeons & Dragons',
    path: '/dnd',
    displayPath: '/DND',
    accentClass: 'theme-dnd',
    meta: 'QUEUED',
    status: 'queued',
    desc: 'Tabletop utilities, encounter helpers, and campaign generators. Pending initial module release.',
  },
  {
    id: '04',
    tag: '[BLOG]',
    title: 'Blog',
    path: BLOG_URL,
    displayPath: 'BLOG.DISTURBO.ME',
    accentClass: 'theme-sys',
    meta: 'LIVE',
    status: 'external',
    desc: 'Lore write-ups, game file discoveries, and long-form notes.',
  },
];

// Strictly live internal tools (never queued stubs or external links).
// Blog posts join them at build time in src/sections/hub/data/spotlightPool.ts.
export const SPOTLIGHT_TOOLS: SpotlightItem[] = [
  {
    sectionTag: '[VALORANT]',
    accentClass: 'theme-val',
    name: 'Email Generator',
    path: '/valorant/emails',
    desc: 'Fracture & Range terminal emails with custom portraits.',
  },
  {
    sectionTag: '[VALORANT]',
    accentClass: 'theme-val',
    name: 'Dossier Generator',
    path: '/valorant/dossiers',
    desc: 'Fade & Atlas dossier cards with PNG export.',
  },
  {
    sectionTag: '[VALORANT]',
    accentClass: 'theme-val',
    name: 'SoH Script Translator',
    path: '/valorant/soh-script',
    desc: 'Interactive symbol keyboard & speculative glyph toggle.',
  },
  {
    sectionTag: '[VALORANT]',
    accentClass: 'theme-val',
    name: 'Version Utils',
    path: '/valorant/versions',
    desc: 'Patch manifest, Unreal Engine, and FModel version lookup.',
  },
];

// Consumed by scripts/postbuild.ts to generate static route shells + OG tags
export const ROUTE_MANIFEST: RouteMetaEntry[] = [
  {
    path: '/',
    ogImage: 'home',
    title: 'DISTURBO.ME // TOOL_INDEX',
    description:
      'Modular hub of interactive tools, generators, and community utilities by Disturbo.',
  },
  {
    path: '/about',
    ogImage: 'about',
    title: 'ABOUT // DISTURBO.ME',
    description:
      "About Disturbo and Disturbo's Corner — community tools, lore projects, and links.",
  },
  {
    path: '/valorant',
    ogImage: 'valorant',
    title: 'VALORANT TOOLKIT // DISTURBO.ME',
    description:
      'VALORANT lore & datamine toolkit: Email & Dossier generators, SoH Script Translator, and Version Utils.',
  },
  {
    path: '/valorant/emails',
    ogImage: 'emails',
    title: 'EMAIL GENERATOR // VALORANT // DISTURBO.ME',
    description:
      'Create emails like the ones in VALORANT, from Fracture to The Range, with PNG export.',
  },
  {
    path: '/valorant/dossiers',
    ogImage: 'dossiers',
    title: 'DOSSIER GENERATOR // VALORANT // DISTURBO.ME',
    description: 'Generate Fade and Atlas agent dossiers like the ones found across VALORANT maps.',
  },
  {
    path: '/valorant/soh-script',
    ogImage: 'soh-script',
    title: 'SOH SCRIPT TRANSLATOR // VALORANT // DISTURBO.ME',
    description:
      'Translate to and from Scions of Hourglass symbols with an interactive keyboard and PNG export.',
  },
  {
    path: '/valorant/versions',
    ogImage: 'versions',
    title: 'VERSION UTILS // VALORANT // DISTURBO.ME',
    description: 'Search VALORANT manifests, Unreal Engine / FModel version targets, and AES key.',
  },
  {
    path: '/valorant/legal',
    ogImage: 'legal',
    title: 'LEGAL & CREDITS // VALORANT // DISTURBO.ME',
    description: 'Riot Games Legal Jibber Jabber notice, asset credits, and GPL-3.0 license.',
  },
  // Legacy tool redirect shells (HTTP 200 -> client redirect to /valorant/*)
  {
    path: '/emails',
    ogImage: 'emails',
    legacyRedirect: true,
    title: 'EMAIL GENERATOR // VALORANT // DISTURBO.ME',
    description:
      'Create emails like the ones in VALORANT, from Fracture to The Range, with PNG export.',
  },
  {
    path: '/dossiers',
    ogImage: 'dossiers',
    legacyRedirect: true,
    title: 'DOSSIER GENERATOR // VALORANT // DISTURBO.ME',
    description: 'Generate Fade and Atlas agent dossiers like the ones found across VALORANT maps.',
  },
  {
    path: '/soh-script',
    ogImage: 'soh-script',
    legacyRedirect: true,
    title: 'SOH SCRIPT TRANSLATOR // VALORANT // DISTURBO.ME',
    description:
      'Translate to and from Scions of Hourglass symbols with an interactive keyboard and PNG export.',
  },
  {
    path: '/versions',
    ogImage: 'versions',
    legacyRedirect: true,
    title: 'VERSION UTILS // VALORANT // DISTURBO.ME',
    description: 'Search VALORANT manifests, Unreal Engine / FModel version targets, and AES key.',
  },
];
