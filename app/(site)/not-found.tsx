import type { Metadata } from 'next';
import { NotFoundContent } from '@/components/site/NotFoundContent';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

/** 404 for missing pages inside the site (e.g. an unknown project); rendered within the site layout. */
export default function NotFound() {
  return <NotFoundContent />;
}
