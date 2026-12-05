export const siteConfig = {
  name: 'Starter',
  description: 'Next.js frontend starter connected to the Express backend.',
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Design system', href: '/design-system' },
  ],
} as const;

export type NavItem = (typeof siteConfig.nav)[number];
