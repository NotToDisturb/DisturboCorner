import { describe, expect, test } from 'bun:test';
import {
  buildShareUrl,
  DOSSIER_DEFAULTS,
  type DossierFields,
  EMAIL_DEFAULTS,
  type EmailFields,
  parseDossierHash,
  parseEmailHash,
} from '@/sections/valorant/utils/shareLink';

const ORIGIN = 'https://disturbo.me';
const emailUrl = (fields: EmailFields) =>
  buildShareUrl(ORIGIN, '/valorant/emails', fields, EMAIL_DEFAULTS);
const hashOf = (url: string) => new URL(url).hash;

describe('valorant/utils/shareLink', () => {
  test('omits default fields and the hash itself when nothing changed', () => {
    expect(emailUrl(EMAIL_DEFAULTS)).toBe('https://disturbo.me/valorant/emails');
    expect(emailUrl({ ...EMAIL_DEFAULTS, title: 'Hi' })).toBe(
      'https://disturbo.me/valorant/emails#title=Hi',
    );
  });

  test('round-trips email fields including line breaks, symbols, accents, and emoji', () => {
    const fields: EmailFields = {
      template: 'k-corp',
      portrait: 'astra',
      sender: 'Lucía & Co',
      receiver: '100% + #1',
      title: 'a=b?c',
      date: '19/12/26',
      body: 'Line one\nLine two 🐍 <b>"quoted"</b>.',
    };
    const url = emailUrl(fields);
    expect(url).not.toMatch(/[\s"<>]/);
    expect(url.endsWith('%2E')).toBe(true);
    expect(parseEmailHash(hashOf(url))).toEqual(fields);
  });

  test('round-trips dossier fields', () => {
    const fields: DossierFields = {
      template: 'atlas_dossier',
      portrait: 'breach',
      filename: 'omen',
      header: 'SUBJECT:\nOMEN',
      body: 'Classified',
    };
    const url = buildShareUrl(ORIGIN, '/valorant/dossiers', fields, DOSSIER_DEFAULTS);
    expect(parseDossierHash(hashOf(url))).toEqual(fields);
  });

  test('shares an uploaded portrait as no portrait', () => {
    const url = emailUrl({ ...EMAIL_DEFAULTS, portrait: 'custom' });
    expect(parseEmailHash(hashOf(url)).portrait).toBe('empty');
  });

  test('falls back on empty, unknown, and oversized values from hand-edited links', () => {
    expect(parseEmailHash('')).toEqual(EMAIL_DEFAULTS);
    expect(parseDossierHash('')).toEqual(DOSSIER_DEFAULTS);

    const email = parseEmailHash(
      `#template=toString&portrait=constructor&other=1&date=123456789&title=${'x'.repeat(99)}`,
    );
    expect(email.template).toBe('valorant');
    expect(email.portrait).toBe('empty');
    expect(email.date).toBe('12345678');
    expect(email.title).toHaveLength(35);
    expect(email).not.toHaveProperty('other');

    const dossier = parseDossierHash('#template=nope&portrait=nope');
    expect(dossier.template).toBe('fade_dossier');
    expect(dossier.portrait).toBe('empty');
  });
});
