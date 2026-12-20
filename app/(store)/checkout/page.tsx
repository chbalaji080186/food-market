'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import PageHeader from '@/components/PageHeader';
import ProductImage from '@/components/ProductImage';
import { IconCheck } from '@/components/Icons';
import { rupees } from '@/lib/data';
import { DELIVERY_SLOTS } from '@/lib/site';
import { useStore, type Address } from '@/lib/store';

const STEPS = ['Address', 'Delivery slot', 'Payment', 'Review'];

export default function Checkout() {
  const s = useStore();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [addrId, setAddrId] = useState<string>('');
  const [form, setForm] = useState({ label: 'Home', name: '', phone: '', line: '', area: '', pincode: '' });
  const [err, setErr] = useState('');
  const [slot, setSlot] = useState(DELIVERY_SLOTS[0]);
  const [payment, setPayment] = useState<'COD' | 'UPI'>('COD');
  const [upi, setUpi] = useState('');
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (s.addresses.length && !addrId) setAddrId(s.addresses[0].id);
    if (!s.addresses.length) setForm((f) => ({ ...f, name: f.name || s.user?.name || '', phone: f.phone || s.user?.phone || '', area: f.area || s.location?.name || '', pincode: f.pincode || s.location?.pincode || '' }));
  }, [s.addresses, s.user, s.location, addrId]);

  if (s.ready && s.cartCount === 0 && !placing)
    return (
      <div className="container-site py-20 text-center">
        <h1 className="text-3xl font-semibold">Your cart is empty</h1>
        <Link href="/" className="btn-primary mt-6">Start shopping</Link>
      </div>
    );

  const address: Address | undefined = s.addresses.find((a) => a.id === addrId);

  const next = () => {
    setErr('');
    if (step === 0) {
      if (addrId === 'new' || !s.addresses.length) {
        if (!form.name.trim() || !/^\d{10}$/.test(form.phone) || !form.line.trim() || !form.area.trim() || !/^\d{6}$/.test(form.pincode))
          return setErr('Please fill all fields: 10-digit phone and 6-digit pincode.');
        const a = s.saveAddress(form);
        setAddrId(a.id);
      } else if (!address) return setErr('Please choose an address.');
    }
    if (step === 2 && payment === 'UPI' && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(upi)) return setErr('Enter a valid UPI ID, e.g. name@bank');
    setStep(step + 1);
  };

  const place = async () => {
    const addr = s.addresses.find((a) => a.id === addrId)!;
    setPlacing(true);
    setErr('');
    // UPI is simulated for now. For real payments, create a Razorpay order on the server and verify it before saving.
    const r = await s.placeOrder({ address: addr, slot, payment });
    if (!r.ok || !r.order) {
      setPlacing(false);
      return setErr(r.error ?? 'Could not place the order. Please try again.');
    }
    router.push(`/order-confirmation/?id=${r.order.id}`);
  };

  const items = Object.entries(s.cart).map(([id, qty]) => ({ p: s.productById(id)!, qty })).filter((x) => x.p);

  return (
    <>
      <PageHeader title="Checkout" crumbs={[['Cart', '/cart/'], ['Checkout']]} />
      <div className="container-site mt-8 grid grid-cols-[minmax(0,1fr)_380px] gap-8">
        <div>
          <ol className="mb-6 flex items-center gap-3">
            {STEPS.map((l, i) => (
              <li key={l} className="flex flex-1 items-center gap-3">
                <button
                  onClick={() => i < step && setStep(i)}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${i < step ? 'bg-brand-500 text-white' : i === step ? 'bg-accent-400 text-ink' : 'bg-black/10 text-ink/50'}`}
                  aria-label={l}
                >
                  {i < step ? <IconCheck className="h-4 w-4" /> : i + 1}
                </button>
                <span className={`text-sm font-semibold ${i === step ? '' : 'text-ink/55'}`}>{l}</span>
                {i < STEPS.length - 1 && <span className="h-px flex-1 bg-black/10" />}
              </li>
            ))}
          </ol>

          <div className="card p-7">
            {step === 0 && (
              <div className="space-y-4">
                <h2 className="text-2xl font-semibold">Delivery address</h2>
                {s.addresses.length > 0 && (
                  <div className="grid grid-cols-2 gap-3">
                    {s.addresses.map((a) => (
                      <label key={a.id} className={`cursor-pointer rounded-xl border-2 p-4 ${addrId === a.id ? 'border-brand-500 bg-brand-50' : 'border-black/10'}`}>
                        <input type="radio" name="addr" className="sr-only" checked={addrId === a.id} onChange={() => setAddrId(a.id)} />
                        <span className="chip mb-1 bg-white text-brand-600">{a.label}</span>
                        <span className="block font-semibold">{a.name} · {a.phone}</span>
                        <span className="text-sm text-ink/65">{a.line}, {a.area} – {a.pincode}</span>
                      </label>
                    ))}
                    <label className={`flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed p-4 font-semibold text-brand-600 ${addrId === 'new' ? 'border-brand-500 bg-brand-50' : 'border-black/15'}`}>
                      <input type="radio" name="addr" className="sr-only" checked={addrId === 'new'} onChange={() => setAddrId('new')} />+ Add new address
                    </label>
                  </div>
                )}
                {(addrId === 'new' || !s.addresses.length) && (
                  <div className="grid grid-cols-2 gap-4">
                    <F label="Full name" id="name" v={form.name} on={(v) => setForm({ ...form, name: v })} />
                    <F label="Phone (10 digits)" id="phone" v={form.phone} on={(v) => setForm({ ...form, phone: v.replace(/\D/g, '').slice(0, 10) })} />
                    <div className="col-span-2"><F label="House / flat, street, landmark" id="line" v={form.line} on={(v) => setForm({ ...form, line: v })} /></div>
                    <F label="Area" id="area" v={form.area} on={(v) => setForm({ ...form, area: v })} />
                    <F label="Pincode" id="pincode" v={form.pincode} on={(v) => setForm({ ...form, pincode: v.replace(/\D/g, '').slice(0, 6) })} />
                    <div>
                      <label className="label" htmlFor="label">Save as</label>
                      <select id="label" className="input" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })}>
                        <option>Home</option><option>Work</option><option>Other</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <h2 className="text-2xl font-semibold">Choose a delivery slot</h2>
                {DELIVERY_SLOTS.map((sl) => (
                  <label key={sl} className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 ${slot === sl ? 'border-brand-500 bg-brand-50' : 'border-black/10'}`}>
                    <input type="radio" name="slot" className="h-4 w-4 accent-brand-500" checked={slot === sl} onChange={() => setSlot(sl)} />
                    <span className="font-semibold">{sl}</span>
                    {sl.startsWith('Express') && <span className="chip ml-auto bg-accent-300 text-ink">Fastest</span>}
                  </label>
                ))}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <h2 className="text-2xl font-semibold">Payment method</h2>
                {([['COD', 'Cash on Delivery', 'Pay in cash or by UPI QR when your order arrives.'], ['UPI', 'UPI (Razorpay)', 'Pay instantly with any UPI app — GPay, PhonePe, Paytm, BHIM.']] as const).map(([k, t, d]) => (
                  <label key={k} className={`flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 ${payment === k ? 'border-brand-500 bg-brand-50' : 'border-black/10'}`}>
                    <input type="radio" name="pay" className="mt-1 h-4 w-4 accent-brand-500" checked={payment === k} onChange={() => setPayment(k)} />
                    <span><span className="block font-semibold">{t}</span><span className="text-sm text-ink/60">{d}</span></span>
                  </label>
                ))}
                {payment === 'UPI' && (
                  <div className="max-w-sm pt-2">
                    <F label="UPI ID" id="upi" v={upi} on={setUpi} placeholder="yourname@bank" />
                    <p className="mt-2 text-xs text-ink/55">Demo mode: payment is simulated. Connect Razorpay keys to take real payments (see README).</p>
                  </div>
                )}
              </div>
            )}

            {step === 3 && address && (
              <div className="space-y-5">
                <h2 className="text-2xl font-semibold">Review your order</h2>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <Box t="Deliver to" onEdit={() => setStep(0)}>{address.name}, {address.line}, {address.area} – {address.pincode}<br />{address.phone}</Box>
                  <Box t="Slot" onEdit={() => setStep(1)}>{slot}</Box>
                  <Box t="Payment" onEdit={() => setStep(2)}>{payment === 'COD' ? 'Cash on Delivery' : `UPI · ${upi}`}</Box>
                </div>
                <ul className="divide-y divide-black/5 rounded-xl border border-black/10">
                  {items.map(({ p, qty }) => (
                    <li key={p.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                      <ProductImage product={p} size={96} className="h-12 w-12" />
                      <span className="flex-1"><b>{p.name}</b> <span className="text-ink/55">· {p.unit} × {qty}</span></span>
                      <b>{rupees(p.price * qty)}</b>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {err && <p className="mt-4 rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700" role="alert">{err}</p>}

            <div className="mt-7 flex justify-between">
              {step > 0 ? <button onClick={() => setStep(step - 1)} className="btn-ghost border border-black/10">Back</button> : <Link href="/cart/" className="btn-ghost border border-black/10">Back to cart</Link>}
              {step < 3 ? (
                <button onClick={next} className="btn-primary px-8">Continue</button>
              ) : (
                <button onClick={place} disabled={placing} className="btn-primary px-8">
                  {payment === 'UPI' ? `Pay ${rupees(s.cartSubtotal + s.deliveryFee)} & place order` : 'Place order'}
                </button>
              )}
            </div>
          </div>
        </div>

        <aside className="card sticky top-36 space-y-3 self-start p-6">
          <h2 className="font-sans text-lg font-bold">Order Summary</h2>
          <ul className="max-h-64 space-y-2 overflow-auto text-sm">
            {items.map(({ p, qty }) => (
              <li key={p.id} className="flex justify-between gap-3"><span className="truncate text-ink/70">{p.name} × {qty}</span><span className="font-semibold">{rupees(p.price * qty)}</span></li>
            ))}
          </ul>
          <div className="flex justify-between border-t border-black/10 pt-3 text-sm"><span className="text-ink/65">Subtotal</span><b>{rupees(s.cartSubtotal)}</b></div>
          <div className="flex justify-between text-sm"><span className="text-ink/65">Delivery</span><b className={s.deliveryFee ? '' : 'text-brand-600'}>{s.deliveryFee ? rupees(s.deliveryFee) : 'FREE'}</b></div>
          <div className="flex justify-between border-t border-black/10 pt-3 text-lg font-bold"><span>Total</span><span>{rupees(s.cartSubtotal + s.deliveryFee)}</span></div>
        </aside>
      </div>
    </>
  );
}

function F({ label, id, v, on, placeholder }: { label: string; id: string; v: string; on: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <input id={id} className="input" value={v} placeholder={placeholder} onChange={(e) => on(e.target.value)} />
    </div>
  );
}
function Box({ t, children, onEdit }: { t: string; children: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="rounded-xl bg-brand-50 p-4">
      <div className="mb-1 flex justify-between"><b>{t}</b><button onClick={onEdit} className="text-xs font-semibold text-brand-600 hover:underline">Change</button></div>
      <p className="text-ink/75">{children}</p>
    </div>
  );
}
