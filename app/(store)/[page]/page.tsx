import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageHeader from '@/components/PageHeader';
import { PAGES } from '@/lib/content';
import ContactView from './contact';

export const dynamicParams = false;
export function generateStaticParams() {
  return [...Object.keys(PAGES), 'contact'].map((page) => ({ page }));
}
export function generateMetadata({ params }: { params: { page: string } }): Metadata {
  return { title: params.page === 'contact' ? 'Contact Us' : PAGES[params.page]?.title };
}

export default function Info({ params }: { params: { page: string } }) {
  if (params.page === 'contact') return <ContactView />;
  const p = PAGES[params.page];
  if (!p) notFound();
  const faq = params.page === 'help';
  return (
    <>
      <PageHeader title={p.title} crumbs={[[p.title]]} />
      <div className="container-site mt-8 grid grid-cols-[minmax(0,1fr)_300px] gap-10">
        <article className="card p-10">
          <p className="max-w-[68ch] text-lg text-ink/75">{p.intro}</p>
          <div className="mt-8 space-y-4">
            {p.sections.map(([h, paras]) =>
              faq ? (
                <details key={h} className="group rounded-xl border border-black/10 px-5 py-4 open:bg-brand-50">
                  <summary className="cursor-pointer list-none font-semibold marker:hidden">
                    <span className="flex justify-between">{h}<span className="text-brand-600 group-open:rotate-45">+</span></span>
                  </summary>
                  {paras.map((t) => <p key={t} className="mt-3 max-w-[68ch] text-ink/75">{t}</p>)}
                </details>
              ) : (
                <section key={h} className="pt-2">
                  <h2 className="text-2xl font-semibold">{h}</h2>
                  {paras.length > 1 ? (
                    <ul className="mt-3 max-w-[68ch] list-disc space-y-1.5 pl-5 text-ink/75">{paras.map((t) => <li key={t}>{t}</li>)}</ul>
                  ) : (
                    <p className="mt-3 max-w-[68ch] text-ink/75">{paras[0]}</p>
                  )}
                </section>
              ),
            )}
          </div>
        </article>
        <aside className="space-y-3 self-start">
          {[['About Us', '/about/'], ['Help & FAQs', '/help/'], ['Contact Us', '/contact/'], ['Privacy Policy', '/privacy/'], ['Terms of Service', '/terms/'], ['Refund & Cancellation', '/refund-policy/']].map(([l, h]) => (
            <Link key={h} href={h} className="card block px-5 py-3 font-semibold hover:text-brand-600">{l}</Link>
          ))}
        </aside>
      </div>
    </>
  );
}
