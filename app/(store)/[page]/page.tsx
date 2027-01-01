import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IconChevron } from '@/components/Icons';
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
      <div className="container-site mt-4 grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px] lg:gap-16">
        <article>
          <p className="max-w-[68ch] whitespace-pre-line text-lg text-ink/85">{p.intro}</p>
          <div className={faq ? 'mt-6' : 'mt-6 space-y-6'}>
            {p.sections.map(([h, paras]) =>
              faq ? (
                <details key={h} className="group max-w-[46rem] border-t border-ink/15">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-2 text-lg font-semibold hover:text-brand-600 [&::-webkit-details-marker]:hidden">
                    {h}<IconChevron className="h-5 w-5 shrink-0 transition-transform duration-150 ease-out group-open:rotate-180" />
                  </summary>
                  {paras.map((t) => <p key={t} className="max-w-[68ch] pb-4 text-ink/85">{t}</p>)}
                </details>
              ) : (
                <section key={h} className="pt-2">
                  <h2 className="text-2xl">{h}</h2>
                  {paras.length > 1 ? (
                    <ul className="mt-3 max-w-[68ch] list-disc space-y-1.5 pl-5 text-ink/85">{paras.map((t) => <li key={t}>{t}</li>)}</ul>
                  ) : (
                    <p className="mt-3 max-w-[68ch] text-ink/85">{paras[0]}</p>
                  )}
                </section>
              ),
            )}
          </div>
        </article>
        <nav aria-label="Information pages" className="self-start border-t border-ink/10 pt-4 lg:border-0 lg:pt-0">
          {[['About Us', '/about/'], ['Help & FAQs', '/help/'], ['Contact Us', '/contact/'], ['Privacy Policy', '/privacy/'], ['Terms of Service', '/terms/'], ['Refund & Cancellation', '/refund-policy/']].map(([l, h]) => (
            <Link key={h} href={h} aria-current={h === `/${params.page}/` ? 'page' : undefined} className="block rounded-lg px-3 py-2.5 font-medium hover:bg-mist hover:text-brand-600 aria-[current=page]:bg-brand-50 aria-[current=page]:font-semibold aria-[current=page]:text-brand-700">{l}</Link>
          ))}
        </nav>
      </div>
    </>
  );
}
