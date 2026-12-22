import {
  DOSSIER_PORTRAIT_MAP,
  DOSSIER_TEMPLATES,
  type DossierTemplateId,
  EMAIL_PORTRAIT_MAP,
  EMAIL_TEMPLATES,
  type EmailTemplateId,
} from '@/sections/valorant/data/valorantData';

export type EmailFields = {
  template: EmailTemplateId;
  portrait: string;
  sender: string;
  receiver: string;
  title: string;
  date: string;
  body: string;
};

export type DossierFields = {
  template: DossierTemplateId;
  portrait: string;
  filename: string;
  header: string;
  body: string;
};

export const EMAIL_FIELD_LIMITS = { sender: 35, receiver: 35, title: 35, date: 8 } as const;

export const EMAIL_DEFAULTS: EmailFields = {
  template: 'valorant',
  portrait: 'viper',
  sender: '',
  receiver: '',
  title: '',
  date: '',
  body: '',
};

export const DOSSIER_DEFAULTS: DossierFields = {
  template: 'fade_dossier',
  portrait: 'viper',
  filename: '',
  header: '',
  body: '',
};

/**
 * Builds a link that carries every non-default field in the URL hash. `index.html` keeps
 * the hash away from third-party scripts. Uploaded images cannot fit in a link, so `custom` portraits are shared as `empty`.
 */
export function buildShareUrl<T extends Record<string, string>>(
  origin: string,
  path: string,
  fields: T,
  defaults: T,
): string {
  const shared = {
    ...fields,
    portrait: fields.portrait === 'custom' ? 'empty' : fields.portrait,
  };
  const params = new URLSearchParams(
    Object.entries(shared).filter(([key, value]) => value !== defaults[key]),
  );
  // Chat apps drop a trailing "." when they auto-link a URL, so encode it
  const hash = params.toString().replace(/\.$/, '%2E');
  return `${origin}${path}${hash && `#${hash}`}`;
}

function readHash<T extends Record<string, string>>(hash: string, defaults: T): T {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  return Object.fromEntries(
    Object.entries(defaults).map(([key, value]) => [key, params.get(key) ?? value]),
  ) as T;
}

export function parseEmailHash(hash: string): EmailFields {
  const fields = readHash(hash, EMAIL_DEFAULTS);
  return {
    ...fields,
    template: Object.hasOwn(EMAIL_TEMPLATES, fields.template)
      ? fields.template
      : EMAIL_DEFAULTS.template,
    portrait: Object.hasOwn(EMAIL_PORTRAIT_MAP, fields.portrait) ? fields.portrait : 'empty',
    sender: fields.sender.slice(0, EMAIL_FIELD_LIMITS.sender),
    receiver: fields.receiver.slice(0, EMAIL_FIELD_LIMITS.receiver),
    title: fields.title.slice(0, EMAIL_FIELD_LIMITS.title),
    date: fields.date.slice(0, EMAIL_FIELD_LIMITS.date),
  };
}

export function parseDossierHash(hash: string): DossierFields {
  const fields = readHash(hash, DOSSIER_DEFAULTS);
  return {
    ...fields,
    template: Object.hasOwn(DOSSIER_TEMPLATES, fields.template)
      ? fields.template
      : DOSSIER_DEFAULTS.template,
    portrait: Object.hasOwn(DOSSIER_PORTRAIT_MAP, fields.portrait) ? fields.portrait : 'empty',
  };
}
