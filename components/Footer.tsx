'use client';

import Link from 'next/link';
import { useState } from 'react';
import Logo from './Logo';
import { CATEGORIES } from '@/lib/data';
import { SITE } from '@/lib/site';
import { useStore } from '@/lib/store';
import { IconClock, IconPhone, IconPin } from './Icons';

export default function Footer() {
  const { notify } = useStore();
  const [email, setEmail] = useState('');
  const col = 'mb-4 font-display text-lg font-semibold text-white';
  const link = 'text-white/70 hover:text-accent-300';

  return (
    <footer className="mt-16 bg-brand-900 text-sm text-white/80">
      <div className="container-site grid grid-cols-[1.4fr_1fr_1fr_1fr_1.3fr] gap-10 py-14">
        <div className="space-y-4">
          <Logo light />
          <p className="max-w-xs text-white/70">
            SVS Mart is your neighbourhood grocery store — fresh produce, daily staples, household and personal care, delivered fast.
          </p>
          <p className="flex gap-2"><IconPin className="h-5 w-5 shrink-0 text-accent-300" /> {SITE.address}</p>
          <p className="flex gap-2"><IconClock className="h-5 w-5 shrink-0 text-accent-300" /> {SITE.deliveryHours}</p>
          <p className="flex gap-2"><IconPhone className="h-5 w-5 shrink-0 text-accent-300" /> <span>{SITE.phone}<br />{SITE.email}</span></p>
        </div>
        <div>
          <h3 className={col}>Categories</h3>
          <ul className="space-y-2">
            {CATEGORIES.slice(0, 7).map((c) => (
              <li key={c.slug}><Link className={link} href={`/category/${c.slug}/`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={col}>Quick Links</h3>
          <ul className="space-y-2">
            {[
              ['Home', '/'], ['All Categories', '/categories/'], ['Offers', '/offers/'], ['Upload List', '/upload-list/'],
              ['My Account', '/account/'], ['My Orders', '/account/#orders'], ['Wishlist', '/account/#wishlist'], ['Cart', '/cart/'],
            ].map(([l, h]) => (
              <li key={h}><Link className={link} href={h}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={col}>Policies</h3>
          <ul className="space-y-2">
            {[
              ['About Us', '/about/'], ['Help & FAQs', '/help/'], ['Contact Us', '/contact/'], ['Privacy Policy', '/privacy/'],
              ['Terms of Service', '/terms/'], ['Refund & Cancellation', '/refund-policy/'], ['Photo credits', '/photo-credits/'],
            ].map(([l, h]) => (
              <li key={h}><Link className={link} href={h}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className={col}>Get offers in your inbox</h3>
          <p className="mb-3 text-white/70">Weekly deals and new arrivals. No spam.</p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Please enter a valid email');
              setEmail('');
              notify('Thanks! You are subscribed.');
            }}
            className="flex overflow-hidden rounded-lg bg-white"
          >
            <label htmlFor="nl-email" className="sr-only">Email</label>
            <input id="nl-email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="flex-1 px-3 py-2.5 text-ink outline-none" />
            <button className="bg-accent-400 px-4 font-semibold text-ink hover:bg-accent-500">Subscribe</button>
          </form>
          <div className="mt-5 flex flex-wrap gap-2 text-xs">
            {['Cash on Delivery', 'UPI', 'Cards'].map((p) => (
              <span key={p} className="rounded-md border border-white/20 px-2 py-1">{p}</span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-site flex min-h-14 flex-wrap items-center justify-between gap-2 py-3 text-xs text-white/60">
          <span>
            © 2026 {SITE.name}. Operated by <b className="font-semibold text-white/80">{SITE.legalName}</b> · GSTIN {SITE.gstin} · FSSAI Lic. No. {SITE.fssai}
          </span>
          <a href="/admin/" className="hover:text-white">Store admin</a>
        </div>
      </div>
    </footer>
  );
}
