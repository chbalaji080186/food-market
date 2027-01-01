'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { IconCheck } from '@/components/Icons';
import { rupees } from '@/lib/data';
import { useStore } from '@/lib/store';

function Confirm() {
  const id = useSearchParams().get('id');
  const s = useStore();
  const o = s.orders.find((x) => x.id === id) ?? s.orders[0];
  if (!s.ready) return null;
  if (!o) return <div className="container-site py-20 text-center"><h1 className="text-3xl">Order not found</h1></div>;
  return (
    <div className="container-site max-w-3xl py-6 sm:py-14">
      <div>
        <div className="rounded-2xl bg-brand-500 p-6 text-white sm:p-9">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand-500"><IconCheck className="h-7 w-7" /></span>
          <h1 className="mt-4 text-[32px] leading-tight sm:text-4xl">Order placed</h1>
          <p className="mt-1 text-lg text-white/90">Thank you, {o.customer}. We’re packing your groceries now.</p>
        </div>
        <div className="grid gap-4 border-b border-ink/10 py-6 sm:grid-cols-3">
          <div><p className="text-ink/75">Order ID</p><p className="font-bold">{o.id}</p></div>
          <div><p className="text-ink/75">Delivery slot</p><p className="font-bold">{o.slot}</p></div>
          <div><p className="text-ink/75">Payment</p><p className="font-bold">{o.payment === 'COD' ? 'Cash on Delivery' : 'UPI (paid)'}</p></div>
        </div>
        <ul className="divide-y divide-ink/10">
          {o.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-4 py-3"><span>{i.name} <span className="text-ink/75">· {i.unit} × {i.qty}</span></span><b>{rupees(i.price * i.qty)}</b></li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-ink/15 py-4 text-xl font-bold tabular-nums"><span>Total</span><span>{rupees(o.total)}</span></div>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/account/#orders" className="btn-primary px-6">Track order</Link>
          <Link href="/" className="btn-outline px-6">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense><Confirm /></Suspense>;
}
