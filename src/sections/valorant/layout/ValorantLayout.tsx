import { Link } from '@tanstack/react-router';
import type { ReactNode } from 'react';
import { ExternalLinkIcon } from '@/common/components/Icons';
import { type SubNavItem, TopBar } from '@/common/components/TopBar';
import { SITE_REPO_URL } from '@/sections/registry';

interface ValorantLayoutProps {
  children: ReactNode;
}

const VALORANT_SUB_NAV: SubNavItem[] = [
  { to: '/valorant', label: '[OVERVIEW]', exact: true },
  { to: '/valorant/emails', label: '[EMAILS]' },
  { to: '/valorant/dossiers', label: '[DOSSIERS]' },
  { to: '/valorant/soh-script', label: '[SOH_SCRIPT]' },
  { to: '/valorant/versions', label: '[VERSIONS]' },
];

const VALORANT_LEGAL_NAV: SubNavItem = {
  to: '/valorant/legal',
  label: '[LEGAL]',
};

export function ValorantLayout({ children }: ValorantLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col hud-canvas-bg theme-val">
      <TopBar
        accentClass="theme-val"
        sectionTag="[VALORANT]"
        sectionLabel="VALORANT"
        subNavItems={VALORANT_SUB_NAV}
        subNavRightItem={VALORANT_LEGAL_NAV}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto p-3 md:p-6 space-y-4">{children}</main>

      <footer className="bg-surface border-t border-hairline border-l-2 border-l-accent px-4 md:px-5 py-3 font-mono-hud text-xs text-muted flex flex-wrap items-center justify-between gap-2">
        <span>
          Disturbo&apos;s corner was created under Riot Games&apos; &quot;Legal Jibber Jabber&quot;
          policy using assets owned by Riot Games. Riot Games does not endorse or sponsor this
          project.
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href={SITE_REPO_URL}
            target="_blank"
            rel="noreferrer"
            className="mech text-muted hover:text-ink inline-flex items-center gap-1"
          >
            <span>[SOURCE_REPO]</span>
            <ExternalLinkIcon />
          </a>
          <Link to="/valorant/legal" className="mech text-ink underline hover:text-accent">
            [LEGAL_&amp;_CREDITS]
          </Link>
        </div>
      </footer>
    </div>
  );
}
