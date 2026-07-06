/**
 * Central place for site-wide, environment-derived configuration.
 * Imported by the root layout for SEO metadata and canonical URLs.
 */
export const siteConfig = {
  name: 'GPS Payment',
  description: 'GPS Payment platform built with Next.js.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  locale: 'en',
} as const;

export type SiteConfig = typeof siteConfig;
