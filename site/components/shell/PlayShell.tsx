'use client';

import {
  type OrizFooterProps,
  type OrizHeaderProps,
  OrizPageFrame,
  type SidebarProps,
} from '@chirag127/oriz-react';
import { usePathname } from 'next/navigation';
import { type ReactNode, useEffect } from 'react';
import { PLAY_BASE } from '@/lib/registry';
import { usePlayStore } from '@/lib/store';

interface PlayShellProps {
  readonly header: OrizHeaderProps;
  readonly sidebar: SidebarProps;
  readonly footer: OrizFooterProps;
  readonly children: ReactNode;
}

/** Client wrapper around the Oriz page frame. usePathname() has no basePath, so /play is added back. */
export function PlayShell({ header, sidebar, footer, children }: PlayShellProps) {
  const pathname = usePathname() ?? '/';
  useEffect(() => {
    // Saved stats load after hydration so the static HTML and the first client render match.
    void usePlayStore.persist.rehydrate();
  }, []);
  return (
    <OrizPageFrame currentPath={`${PLAY_BASE}${pathname}`} header={header} sidebar={sidebar} footer={footer}>
      {children}
    </OrizPageFrame>
  );
}
