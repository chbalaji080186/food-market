'use client';

import { useState } from 'react';
import PageHeader from '@/components/PageHeader';
import { IconClock, IconPhone, IconPin } from '@/components/Icons';
import { SITE } from '@/lib/site';

export default function ContactView() {
  const [f, setF] = useState({ name: '', phone: '', email: '', message: '' });
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');
  return (
    <>
      <PageHeader title="Contact us" crumbs={[['Contact']]} subtitle="We usually reply within a few hours during store hours." />
      <div className="container-site mt-5 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          {sent ? (
            <div className="rounded-xl bg-brand-50 p-6 sm:p-10">
              <h2 className="text-3xl">Thanks, {f.name.split(' ')[0]}!</h2>
              <p className="mt-2 text-ink/80">Your message is with our team. We’ll get back to you soon.</p>
              <button onClick={() => { setSent(false); setF({ name: '', phone: '', email: '', message: '' }); }} className="btn-outline mt-6">Send another message</button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!f.name || !f.message || (!f.phone && !f.email)) return setErr('Please add your name, a message and a phone number or email.');
                // Production: insert into a `contact_messages` table or send via an email API.
                setErr(''); setSent(true);
              }}
              className="space-y-4"
            >
              <h2 className="text-2xl">Send us a message</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="label" htmlFor="ct-name">Name</label><input id="ct-name" name="name" autoComplete="name" className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
                <div><label className="label" htmlFor="ct-phone">Phone</label><input id="ct-phone" name="phone" type="tel" autoComplete="tel" className="input" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
              </div>
              <div><label className="label" htmlFor="ct-email">Email</label><input id="ct-email" name="email" autoComplete="email" spellCheck={false} type="email" className="input" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
              <div><label className="label" htmlFor="ct-msg">Message</label><textarea id="ct-msg" rows={5} className="input" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></div>
              {err && <p className="font-semibold text-offer" role="alert">{err}</p>}
              <button className="btn-primary px-8">Send message</button>
            </form>
          )}
        </div>
        <div className="space-y-5">
          <div className="card overflow-hidden">
            {/* Illustrated map placeholder — replace with a Google Maps / OpenStreetMap embed of your store. */}
            <svg viewBox="0 0 600 300" className="block w-full" role="img" aria-label="Map showing the store location">
              <rect width="600" height="300" fill="#e8efe6" />
              <path d="M0 210 Q150 170 300 200 T600 180 V300 H0Z" fill="#cfe3f2" />
              <g stroke="#fff" strokeWidth="14" fill="none"><path d="M0 120 H600" /><path d="M250 0 V300" /><path d="M420 0 L520 300" /></g>
              <g stroke="#fff" strokeWidth="6" fill="none"><path d="M0 60 H600" /><path d="M100 0 V300" /><path d="M0 250 H600" /></g>
              <g fill="#d5e4d0"><rect x="120" y="70" width="110" height="38" rx="6" /><rect x="270" y="70" width="130" height="38" rx="6" /><rect x="120" y="135" width="110" height="50" rx="6" /><rect x="270" y="135" width="140" height="50" rx="6" /></g>
              <circle cx="260" cy="120" r="46" fill="#1f7a45" opacity=".15" />
              <path d="M260 120 c-16-18-24-30-24-42a24 24 0 0 1 48 0c0 12-8 24-24 42Z" fill="#1f7a45" />
              <circle cx="260" cy="78" r="9" fill="#ffc93c" />
              <text x="290" y="100" fontSize="16" fontWeight="700" fill="#11512e">SVS Mart</text>
            </svg>
          </div>
          <div className="space-y-4">
            <p className="flex gap-3"><IconPin className="h-5 w-5 shrink-0 text-brand-500" /> {SITE.address}</p>
            <p className="flex gap-3"><IconPhone className="h-5 w-5 shrink-0 text-brand-500" /> <span><a href={`tel:${SITE.phoneHref}`} className="hover:text-brand-600">{SITE.phone}</a> · <a href={`mailto:${SITE.email}`} className="break-all hover:text-brand-600">{SITE.email}</a></span></p>
            <p className="flex gap-3"><IconClock className="h-5 w-5 shrink-0 text-brand-500" /> Delivery hours: {SITE.deliveryHours}</p>
            <div className="mt-2 border-t border-ink/10 pt-4">
              <p className="font-semibold">Business details</p>
              <dl className="mt-2 grid grid-cols-[8rem_minmax(0,1fr)] gap-y-1 text-ink/75">
                <dt>Trade name</dt><dd className="font-semibold text-ink">{SITE.legalName}</dd>
                <dt>GSTIN</dt><dd>{SITE.gstin}</dd>
                <dt>FSSAI Lic. No.</dt><dd>{SITE.fssai}</dd>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
