import { describe, expect, test } from 'bun:test';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { TopBar } from '@/common/components/TopBar';
import { renderWithRouter } from '../../helpers/renderWithRouter';

describe('TopBar', () => {
  test('renders Hub TopBar and navigates via Base UI mobile Dialog drawer', async () => {
    const { router } = renderWithRouter(<TopBar />, '/about');
    await waitFor(() => expect(screen.getByText('[ABOUT]')).toBeTruthy());
    const desktopBlogLink = screen.getByRole('link', { name: '[BLOG]' });
    expect(desktopBlogLink.getAttribute('href')).toBe('https://blog.disturbo.me');
    expect(desktopBlogLink.getAttribute('target')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const dialog = await screen.findByRole('dialog');
    const drawerLinks = dialog.querySelectorAll('a');
    expect(drawerLinks[1]?.getAttribute('href')).toBe('https://blog.disturbo.me');
    expect(drawerLinks[1]?.getAttribute('target')).toBeNull();
    fireEvent.click(drawerLinks[0]);
    await waitFor(() => expect(router.state.location.pathname).toBe('/'));
  });

  test('highlights the active link when the URL has a trailing slash', async () => {
    renderWithRouter(
      <TopBar subNavItems={[{ to: '/about', label: '[SUB]', exact: true }]} />,
      '/about/',
    );
    const about = await screen.findByRole('link', { name: '[ABOUT]' });
    expect(about.className).toContain('border-t-sys');
    expect(screen.getByRole('link', { name: '[SUB]' }).className).toContain('border-b-accent');
    expect(screen.getByRole('link', { name: '[INDEX]' }).className).not.toContain('border-t-sys');
  });

  test('renders section sub-nav, legal link, and closes mobile drawer across navigations', async () => {
    const subNav = [
      { to: '/valorant', label: '[OVERVIEW]', exact: true },
      { to: '/valorant/emails', label: '[EMAILS]' },
    ];
    const legalNav = { to: '/valorant/legal', label: '[LEGAL]' };

    const { router } = renderWithRouter(
      <TopBar
        accentClass="theme-val"
        sectionTag="[VALORANT]"
        sectionLabel="VALORANT"
        subNavItems={subNav}
        subNavRightItem={legalNav}
      />,
      '/valorant/legal',
    );

    await waitFor(() => expect(screen.getByText('[VALORANT]')).toBeTruthy());

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog.textContent).toContain('// VALORANT');
    expect(dialog.textContent).toContain('ACTIVE');

    const emailsLink = Array.from(dialog.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('[EMAILS]'),
    );
    if (emailsLink) fireEvent.click(emailsLink);
    await waitFor(() => expect(router.state.location.pathname).toBe('/valorant/emails'));

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const dialog2 = await screen.findByRole('dialog');
    const legalLink = Array.from(dialog2.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('[LEGAL]'),
    );
    if (legalLink) fireEvent.click(legalLink);
    await waitFor(() => expect(router.state.location.pathname).toBe('/valorant/legal'));

    fireEvent.click(screen.getByRole('button', { name: /Open navigation menu/i }));
    const dialog3 = await screen.findByRole('dialog');
    const aboutLink = Array.from(dialog3.querySelectorAll('a')).find((a) =>
      a.textContent?.includes('[ABOUT]'),
    );
    if (aboutLink) fireEvent.click(aboutLink);
    await waitFor(() => expect(router.state.location.pathname).toBe('/about'));
  });
});
