import { ExternalLinkIcon } from '@/common/components/Icons';
import { HudBlueprintGrid, HudPanel } from '@/common/components/ui';
import { SITE_REPO_URL, SOCIAL_LINKS } from '@/sections/registry';

export function AboutPage() {
  return (
    <>
      <HudBlueprintGrid className="grid-cols-1 md:grid-cols-12">
        <HudPanel
          reticle="all"
          accentEdge="top"
          className="md:col-span-8 md:p-5 flex flex-col justify-between gap-3"
        >
          <div>
            <div className="font-mono-hud text-xs text-accent">[SYS // PROFILE]</div>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-tight text-ink mt-1">
              ABOUT DISTURBO
            </h1>
            <p className="text-xs md:text-sm text-muted mt-2 leading-relaxed max-w-xl">
              I&apos;m Disturbo — or NotToDisturb, depending on whether the first handle is taken. I
              build community tools, generators, and lore/datamining utilities for the games and
              hobbies I get hooked on.
            </p>
          </div>
          <div className="font-mono-hud text-xs text-muted pt-2 border-t border-hairline">
            HANDLE: <span className="text-ink">NOTTODISTURB</span>
          </div>
        </HudPanel>

        <HudPanel className="md:col-span-4 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/disturbo.png"
              alt="Disturbo avatar"
              className="w-16 h-16 object-cover border border-active bg-canvas shrink-0"
            />
            <div className="font-mono-hud text-xs min-w-0">
              <div className="text-ink font-bold">DISTURBO</div>
              <div className="text-muted mt-0.5 truncate">disturbo.me</div>
              <div className="text-accent mt-1">[CREATOR // DEV]</div>
            </div>
          </div>

          <div className="border border-hairline divide-y divide-hairline font-mono-hud text-xs bg-canvas">
            {SOCIAL_LINKS.map((link) => (
              <a
                key={link.code}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="mech px-3 py-2 flex items-center justify-between text-muted hover:bg-elevated hover:text-ink"
              >
                <span>{link.label.toUpperCase()}</span>
                <ExternalLinkIcon />
              </a>
            ))}
          </div>
        </HudPanel>
      </HudBlueprintGrid>

      <HudBlueprintGrid className="grid-cols-1 md:grid-cols-3">
        <HudPanel reticle="corners" className="md:p-5 space-y-2">
          <div className="font-mono-hud text-xs text-accent tnum">[01 // WHO_AM_I]</div>
          <h2 className="font-display text-lg font-bold uppercase text-ink">Origin Story</h2>
          <p className="text-xs text-muted leading-relaxed">
            Started playing VALORANT around Episode 1 Act 1 (didn&apos;t make it to the Kingdom
            knife, RIP) and dove deep into the lore community in January 2021. Since then, lore
            analysis, game file discoveries, and tabletop worlds have been daily staples.
          </p>
        </HudPanel>

        <HudPanel reticle="corners" className="md:p-5 space-y-2">
          <div className="font-mono-hud text-xs text-accent tnum">[02 // THE_WORKBENCH]</div>
          <h2 className="font-display text-lg font-bold uppercase text-ink">What This Site Is</h2>
          <p className="text-xs text-muted leading-relaxed">
            My way of giving back to the communities I enjoy. It&apos;s always a blast giving people
            creative tools—from VALORANT email, dossier, and cipher generators to datamining lookups
            and upcoming tabletop utilities.
          </p>
        </HudPanel>

        <HudPanel reticle="corners" className="md:p-5 space-y-2 flex flex-col justify-between">
          <div className="space-y-2">
            <div className="font-mono-hud text-xs text-accent tnum">
              [03 // CONTACT_&amp;_SOURCE]
            </div>
            <h2 className="font-display text-lg font-bold uppercase text-ink">Reach Out</h2>
            <p className="text-xs text-muted leading-relaxed">
              Have suggestions for a new tool or spotted a bug? Drop a DM on X/Twitter, catch a
              stream on Twitch, or open an issue on GitHub.
            </p>
          </div>
          <div className="pt-3 border-t border-hairline font-mono-hud text-xs">
            <a
              href={SITE_REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="mech text-ink hover:text-accent inline-flex items-center gap-1.5"
            >
              <span>GITHUB_REPO (GPL-3.0)</span>
              <ExternalLinkIcon />
            </a>
          </div>
        </HudPanel>
      </HudBlueprintGrid>

      <HudBlueprintGrid>
        <HudPanel id="ai-stance" reticle="corners" accentEdge="left" className="md:p-5 space-y-3">
          <div className="font-mono-hud text-xs text-accent tnum">[04 // AI_STANCE]</div>
          <h2 className="font-display text-lg font-bold uppercase text-ink">Stance on AI</h2>
          <div className="space-y-2.5 text-xs md:text-sm text-muted leading-relaxed max-w-3xl">
            <p>
              I believe AI is a tool that allows people to bring their ideas to life faster, at the
              cost of personal satisfaction and learning. It is up to each person to dictate how
              much of those they want to forego for the sake of doing more of what they already
              enjoy, and sharing it with others.
            </p>
            <p>
              We should use AI to improve the tools we use day to day without taking credit away
              from others and while avoiding unnecessary duplication. And while every powerful model
              on the market has been built through the taking of others&apos; work, I think turning
              them down entirely is also a disservice to the potential advancement they can bring.
            </p>
            <p>
              Personally, I draw the line at using AI for anything other than code and interfaces,
              and I am strongly in favor of keeping a human in the loop for every design decision.
            </p>
          </div>
        </HudPanel>
      </HudBlueprintGrid>
    </>
  );
}
