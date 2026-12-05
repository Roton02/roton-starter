import { Suspense } from 'react';
import { connection } from 'next/server';
import { siteConfig } from '@/config/site';
import { Container } from '@/components/ui';

// The year is read at request time, so it stays correct without a rebuild.
// connection() opts this part out of prerendering (Cache Components).
async function CopyrightYear() {
  await connection();
  return <>{new Date().getFullYear()}</>;
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border py-6 text-sm text-muted-foreground">
      <Container className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p>
          ©{' '}
          <Suspense fallback="">
            <CopyrightYear />
          </Suspense>{' '}
          {siteConfig.name}
        </p>
        <p>{siteConfig.description}</p>
      </Container>
    </footer>
  );
}
