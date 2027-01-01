import Footer from '@/components/Footer';
import Header from '@/components/Header';
import TabBar from '@/components/TabBar';

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="btn-primary sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80]">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">{children}</main>
      <Footer />
      <TabBar />
    </>
  );
}
