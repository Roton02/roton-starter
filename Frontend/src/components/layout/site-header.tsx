'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { siteConfig } from '@/config/site';
import { mediaUp } from '@/config/breakpoints';
import { Container } from '@/components/ui';
import { MobileNavToggle, ThemeToggle, selectMobileNavOpen, setMobileNavOpen } from '@/features/ui';
import { useMediaQuery } from '@/hooks';
import { cn } from '@/lib/cn';
import { useAppDispatch, useAppSelector } from '@/store/hooks';

const MOBILE_NAV_ID = 'mobile-nav';

export function SiteHeader() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const mobileOpen = useAppSelector(selectMobileNavOpen);
  const isDesktop = useMediaQuery(mediaUp('md'));

  // Close the mobile menu after navigating, and when the layout grows to desktop.
  useEffect(() => {
    dispatch(setMobileNavOpen(false));
  }, [pathname, dispatch]);

  useEffect(() => {
    if (isDesktop) dispatch(setMobileNavOpen(false));
  }, [isDesktop, dispatch]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
      <Container className="flex h-14 items-center justify-between gap-4">
        <Link href="/" className="text-base font-semibold tracking-tight">
          {siteConfig.name}
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {siteConfig.nav.map(item => (
              <li key={item.href}>
                <NavLink href={item.href} active={pathname === item.href}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden md:inline-flex" />
          <MobileNavToggle controls={MOBILE_NAV_ID} />
        </div>
      </Container>

      <div
        id={MOBILE_NAV_ID}
        hidden={!mobileOpen}
        className="border-t border-border bg-background md:hidden"
      >
        <Container className="flex flex-col gap-4 py-4">
          <ul className="flex flex-col gap-1">
            {siteConfig.nav.map(item => (
              <li key={item.href}>
                <NavLink href={item.href} active={pathname === item.href} block>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <ThemeToggle />
        </Container>
      </div>
    </header>
  );
}

function NavLink({
  href,
  active,
  block,
  children,
}: {
  href: string;
  active: boolean;
  block?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
        active && 'bg-muted text-foreground',
        block && 'block',
      )}
    >
      {children}
    </Link>
  );
}
