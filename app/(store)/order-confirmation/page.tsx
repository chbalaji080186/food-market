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
  if (!o) return <div className="container-site py-20 text-center"><h1 className="text-3xl font-semibold">Order not found</h1></div>;
  return (
    <div className="container-site max-w-3xl py-14">
      <div className="card overflow-hidden">
        <div className="bg-brand-500 p-10 text-center text-white">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-brand-500"><IconCheck className="h-9 w-9" /></span>
          <h1 className="mt-4 text-4xl font-semibold">Order placed!</h1>
          <p className="mt-2 text-white/85">Thank you, {o.customer}. We’re packing your groceries now.</p>
        </div>
        <div className="grid grid-cols-3 gap-4 border-b border-black/5 p-7 text-sm">
          <div><p className="text-ink/55">Order ID</p><p className="font-bold">{o.id}</p></div>
          <div><p className="text-ink/55">Delivery slot</p><p className="font-bold">{o.slot}</p></div>
          <div><p className="text-ink/55">Payment</p><p className="font-bold">{o.payment === 'COD' ? 'Cash on Delivery' : 'UPI (paid)'}</p></div>
        </div>
        <ul className="divide-y divide-black/5 px-7 text-sm">
          {o.items.map((i) => (
            <li key={i.id} className="flex justify-between py-3"><span>{i.name} <span className="text-ink/55">· {i.unit} × {i.qty}</span></span><b>{rupees(i.price * i.qty)}</b></li>
          ))}
        </ul>
        <div className="flex justify-between border-t border-black/10 px-7 py-5 text-lg font-bold"><span>Total</span><span>{rupees(o.total)}</span></div>
        <div className="flex justify-center gap-3 border-t border-black/5 p-7">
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
