import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { NotFoundContent } from '@/components/site/NotFoundContent';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: { index: false },
};

/** 404 for addresses that match no route. It renders outside the (site) layout, so it adds the header and footer itself. */
export default function NotFound() {
  return (
    <>
      <Header />
      <main id="main-content" className="flex-1">
        <NotFoundContent />
      </main>
      <Footer />
    </>
  );
}
