import { Dialog } from '@base-ui/react/dialog';
import { Link, useRouterState } from '@tanstack/react-router';
import { cva } from 'class-variance-authority';
import { useEffect, useState } from 'react';
import { ClearIcon, ExternalLinkIcon, MenuIcon } from '@/common/components/Icons';
import { cn } from '@/common/utils/cn';
import { GLOBAL_NAV_LINKS, SITE_BRAND_FULL, SITE_BRAND_SHORT } from '@/sections/registry';

export interface SubNavItem {
  to: string;
  label: string;
  exact?: boolean;
}

interface TopBarProps {
  accentClass?: string;
  sectionTag?: string;
  sectionLabel?: string;
  subNavItems?: SubNavItem[];
  subNavRightItem?: SubNavItem;
}

const globalNavVariants = cva('mech px-3 flex items-center border-l border-hairline border-t-2', {
  variants: {
    active: {
      true: 'bg-elevated text-ink font-bold border-t-sys',
      false: 'text-muted border-t-transparent hover:bg-elevated hover:text-ink',
    },
  },
});

const subNavVariants = cva('mech px-3 py-2.5 whitespace-nowrap border-b-2', {
  variants: {
    active: {
      true: 'bg-elevated text-ink font-bold border-b-accent',
      false: 'text-muted border-b-transparent hover:bg-surface hover:text-ink',
    },
  },
});

const drawerLinkVariants = cva(
  'mech w-full px-3 py-2.5 flex items-center justify-between border-l-2',
  {
    variants: {
      active: {
        true: 'bg-elevated text-ink font-bold border-l-accent',
        false: 'text-muted border-l-transparent hover:bg-surface hover:text-ink',
      },
    },
  },
);

const MENU_TRIGGER_CLASS = [
  'mech h-12 w-12 shrink-0 border-l border-hairline bg-surface text-ink',
  'hover:bg-elevated data-[popup-open]:bg-ink data-[popup-open]:text-canvas',
  'flex items-center justify-center cursor-pointer outline-none',
].join(' ');

const DRAWER_POPUP_CLASS = [
  'fixed top-12 left-0 right-0 z-50 bg-subtle border-b border-active',
  'font-mono-hud text-xs outline-none divide-y divide-hairline',
  'max-h-[calc(100vh-3rem)] overflow-y-auto hud-scroll',
].join(' ');

interface DrawerLinkProps {
  to: string;
  label: string;
  active: boolean;
  onSelect: () => void;
}

function DrawerLink({ to, label, active, onSelect }: DrawerLinkProps) {
  return (
    <Link to={to} onClick={onSelect} className={drawerLinkVariants({ active })}>
      <span>{label}</span>
      {active && <span className="text-accent">ACTIVE</span>}
    </Link>
  );
}

export function TopBar({
  accentClass,
  sectionTag,
  sectionLabel,
  subNavItems,
  subNavRightItem,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (pathname) {
      setMobileMenuOpen(false);
    }
  }, [pathname]);

  const closeMenu = () => setMobileMenuOpen(false);

  const isSubActive = (item: SubNavItem) =>
    item.exact ? pathname === item.to : pathname === item.to || pathname.startsWith(`${item.to}/`);

  return (
    <div className={cn('sticky top-0 z-30', accentClass)}>
      <header className="h-12 bg-surface border-b border-hairline pl-3 md:px-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-mono-hud text-xs min-w-0">
          <Link to="/" className="mech flex items-center gap-2 text-ink hover:text-sys min-w-0">
            <span className="w-2.5 h-2.5 border border-active bg-elevated inline-flex items-center justify-center shrink-0">
              <span className="w-1 h-1 bg-accent" />
            </span>
            <span className="font-bold tracking-wider truncate md:hidden">{SITE_BRAND_SHORT}</span>
            <span className="font-bold tracking-wider truncate hidden md:inline">
              {SITE_BRAND_FULL}
            </span>
          </Link>

          {sectionTag && (
            <>
              <span className="text-active">/</span>
              <span className="font-bold shrink-0 text-accent">{sectionTag}</span>
            </>
          )}
        </div>

        <nav
          aria-label="Global navigation"
          className="hidden md:flex items-stretch h-full font-mono-hud text-xs"
        >
          {GLOBAL_NAV_LINKS.map((item) =>
            item.external ? (
              <a
                key={item.id}
                href={item.path}
                target="_blank"
                rel="noreferrer"
                className={globalNavVariants({ active: false })}
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.id}
                to={item.path}
                className={globalNavVariants({ active: pathname === item.path })}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="md:hidden">
          <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Dialog.Trigger
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className={MENU_TRIGGER_CLASS}
            >
              {mobileMenuOpen ? <ClearIcon /> : <MenuIcon />}
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Backdrop className="fixed inset-0 top-12 z-40 bg-black/70" />
              <Dialog.Popup
                aria-label="Mobile navigation"
                className={cn(DRAWER_POPUP_CLASS, accentClass)}
              >
                <Dialog.Title className="sr-only">Navigation menu</Dialog.Title>

                {subNavItems && subNavItems.length > 0 && (
                  <div className="p-2 space-y-1">
                    <div className="px-2 py-1 text-dim">// {sectionLabel ?? 'SECTION'}</div>
                    {subNavItems.map((item) => (
                      <DrawerLink
                        key={item.to}
                        to={item.to}
                        label={item.label}
                        active={isSubActive(item)}
                        onSelect={closeMenu}
                      />
                    ))}
                    {subNavRightItem && (
                      <DrawerLink
                        to={subNavRightItem.to}
                        label={subNavRightItem.label}
                        active={isSubActive(subNavRightItem)}
                        onSelect={closeMenu}
                      />
                    )}
                  </div>
                )}

                <div className="p-2 space-y-1 theme-sys">
                  <div className="px-2 py-1 text-dim">// GLOBAL</div>
                  {GLOBAL_NAV_LINKS.map((item) =>
                    item.external ? (
                      <a
                        key={item.id}
                        href={item.path}
                        target="_blank"
                        rel="noreferrer"
                        onClick={closeMenu}
                        className={drawerLinkVariants({ active: false })}
                      >
                        <span>{item.label}</span>
                        <ExternalLinkIcon />
                      </a>
                    ) : (
                      <DrawerLink
                        key={item.id}
                        to={item.path}
                        label={item.label}
                        active={pathname === item.path}
                        onSelect={closeMenu}
                      />
                    ),
                  )}
                </div>
              </Dialog.Popup>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </header>

      {subNavItems && subNavItems.length > 0 && (
        <nav
          aria-label={`${sectionLabel ?? 'Section'} navigation`}
          className="hidden md:flex items-stretch justify-between gap-2 bg-subtle border-b border-hairline border-l-2 border-l-accent px-5 font-mono-hud text-xs"
        >
          <div className="flex items-stretch">
            {subNavItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={subNavVariants({ active: isSubActive(item) })}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {subNavRightItem && (
            <Link
              to={subNavRightItem.to}
              className={subNavVariants({ active: isSubActive(subNavRightItem) })}
            >
              {subNavRightItem.label}
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
