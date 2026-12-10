'use client';

import { SiteShell as KitShell, type SiteFooterProps, type SiteNav } from '@chirag127/layout';
import { Gamepad2Icon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { usePlayStore } from '@/lib/store';

const BRAND_ICON = (
  <span
    className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"
    aria-hidden="true"
  >
    <Gamepad2Icon className="size-4" />
  </span>
);

interface PlayShellProps {
  readonly nav: SiteNav;
  readonly footer: Omit<SiteFooterProps, 'linkComponent'>;
  readonly children: ReactNode;
}

/** Client wrapper around the oriz-kit shell. usePathname() has no basePath, matching the nav hrefs. */
export function PlayShell({ nav, footer, children }: PlayShellProps) {
  const pathname = usePathname() ?? '/';
  useEffect(() => {
    // Saved stats load after hydration so the static HTML and the first client render match.
    void usePlayStore.persist.rehydrate();
  }, []);
  return (
    <div className="oriz-shell">
      <KitShell
        brand={{ name: 'Oriz Play', href: '/', icon: BRAND_ICON }}
        nav={nav}
        currentPath={pathname}
        linkComponent={Link}
        footer={footer}
        search={false}
        mainClassName="block"
      >
        {children}
      </KitShell>
    </div>
  );
}
