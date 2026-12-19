import type { ReactNode } from 'react';
import { ExternalLinkIcon } from '@/common/components/Icons';
import { TopBar } from '@/common/components/TopBar';
import { SITE_REPO_URL } from '@/sections/registry';

interface HubLayoutProps {
  children: ReactNode;
}

export function HubLayout({ children }: HubLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col hud-canvas-bg theme-sys">
      <TopBar accentClass="theme-sys" />

      <main className="flex-1 w-full max-w-5xl mx-auto p-3 md:p-6 space-y-5">{children}</main>

      <footer className="bg-surface border-t border-hairline px-4 md:px-5 py-2.5 font-mono-hud text-xs text-muted flex flex-wrap items-center justify-between gap-2">
        <span>DISTURBO.ME // HUB</span>
        <a
          href={SITE_REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="mech text-ink hover:text-accent inline-flex items-center gap-1.5"
        >
          <span>SOURCE_REPO // GPL-3.0</span>
          <ExternalLinkIcon />
        </a>
      </footer>
    </div>
  );
}
