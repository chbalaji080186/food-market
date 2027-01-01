'use client';

import Link from 'next/link';
import { useState } from 'react';
import Logo from './Logo';
import { GROUPS } from '@/lib/data';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';
import { IconChevron } from './Icons';

export default function Footer() {
  const { notify } = useStore();
  const [email, setEmail] = useState('');
  const shop: [string, string][] = [...GROUPS.map((g): [string, string] => [g.name, `/categories/#${g.slug}`]), ['Offers', '/offers/'], ['Upload list', '/upload-list/']];
  const account: [string, string][] = [['My account', '/account/'], ['My orders', '/account/#orders'], ['Wishlist', '/account/#wishlist'], ['Cart', '/cart/']];
  const info: [string, string][] = [
    ['About us', '/about/'], ['Help and FAQs', '/help/'], ['Contact us', '/contact/'], ['Privacy policy', '/privacy/'],
    ['Terms of service', '/terms/'], ['Refund and cancellation', '/refund-policy/'], ['Photo credits', '/photo-credits/'],
  ];

  return (
    <footer className="mt-16 bg-navy-900 pb-[var(--tabbar)] text-white/80 sm:mt-20 lg:pb-0">
      <div className="container-site grid gap-x-10 gap-y-8 py-10 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.4fr] lg:py-14">
        <div className="space-y-4">
          <div className="flex"><Logo light /></div>
          <address className="max-w-sm not-italic">{SITE.address}</address>
          <p>
            <a href={`tel:${SITE.phoneHref}`} className="inline-block py-1 font-semibold text-white hover:underline">{SITE.phone}</a><br />
            <a href={`mailto:${SITE.email}`} className="inline-block break-all py-1 hover:text-white hover:underline">{SITE.email}</a>
          </p>
          <p>Delivery hours: {SITE.deliveryHours}</p>
        </div>

        <div className="border-t border-white/15 lg:contents">
          <FooterLinks title="Shop" links={shop} />
          <FooterLinks title="Your account" links={account} />
          <FooterLinks title="Information" links={info} />
        </div>

        <div>
          <h2 className="text-lg text-white">Weekly offers by email</h2>
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Please enter a valid email');
              setEmail('');
              notify('Thanks! You are subscribed.');
            }}
            className="mt-3 flex gap-2"
          >
            <label htmlFor="nl-email" className="sr-only">Email</label>
            <input id="nl-email" name="email" type="email" autoComplete="email" spellCheck={false} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="input min-w-0 flex-1" />
            <button className="btn-accent">Subscribe</button>
          </form>
          <p className="mt-5">Pay by cash or UPI QR on delivery.</p>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-site flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-4 text-[15px]">
          <span>© 2026 {SITE.name}, operated by {SITE.legalName}. GSTIN {SITE.gstin}. FSSAI Lic. No. {SITE.fssai}.</span>
          <a href="/admin/" className="inline-block py-2 hover:text-white hover:underline">Store admin</a>
        </div>
      </div>
    </footer>
  );
}

/** Link column on large screens, fold-out list on phones. */
function FooterLinks({ title, links }: { title: string; links: [string, string][] }) {
  const items = links.map(([l, h]) => (
    <li key={h}><Link href={h} className="block py-2 hover:text-white hover:underline lg:py-1">{l}</Link></li>
  ));
  return (
    <>
      <details className="group border-b border-white/15 lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between font-semibold text-white [&::-webkit-details-marker]:hidden">
          {title} <IconChevron className="h-5 w-5 transition-transform duration-150 ease-out group-open:rotate-180" />
        </summary>
        <ul className="pb-3">{items}</ul>
      </details>
      <div className="hidden lg:block">
        <h2 className="text-lg text-white">{title}</h2>
        <ul className="mt-2">{items}</ul>
      </div>
    </>
  );
}
