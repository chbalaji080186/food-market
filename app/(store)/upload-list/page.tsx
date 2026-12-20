'use client';

import { useState } from 'react';
import PageHeader from '@/components/PageHeader';
import { IconCheck, IconUpload } from '@/components/Icons';
import { useStore } from '@/lib/store';

// Shrinks a photo before saving so the demo fits in browser storage.
// Production: upload the original file to Supabase Storage instead.
function compress(file: File, max = 1100): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.72));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

export default function UploadList() {
  const s = useStore();
  const [image, setImage] = useState('');
  const [name, setName] = useState(s.user?.name ?? '');
  const [phone, setPhone] = useState(s.user?.phone ?? '');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  const pick = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return setErr('Please choose an image (JPG or PNG).');
    if (f.size > 15 * 1024 * 1024) return setErr('Image is too large (max 15 MB).');
    setErr('');
    setImage(await compress(f));
  };

  const [sending, setSending] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image) return setErr('Please add a photo of your list.');
    if (!name.trim() || !/^\d{10}$/.test(phone)) return setErr('Enter your name and a 10-digit phone number.');
    setSending(true); setErr('');
    const r = await s.addList({ name, phone, note, image });
    setSending(false);
    if (!r.ok || !r.id) return setErr(r.error ?? 'Could not send the list. Please try again.');
    setDone(r.id);
    setImage(''); setNote('');
  };

  return (
    <>
      <PageHeader title="Upload My List" crumbs={[['Upload List']]} subtitle="Send your monthly grocery list — we pick, pack and call you to confirm." />
      <div className="container-site mt-8 grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-8">
        {done ? (
          <div className="card flex flex-col items-center p-14 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-500 text-white"><IconCheck className="h-9 w-9" /></span>
            <h2 className="mt-5 text-3xl font-semibold">List received!</h2>
            <p className="mt-2 max-w-md text-ink/65">Reference <b>{done}</b>. Our team will call you on {phone} within 30 minutes during store hours to confirm items and prices.</p>
            <button onClick={() => setDone(null)} className="btn-outline mt-6">Upload another list</button>
          </div>
        ) : (
          <form onSubmit={submit} className="card space-y-5 p-7">
            <label
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); pick(e.dataTransfer.files[0]); }}
              className={`flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${drag ? 'border-brand-500 bg-brand-50' : 'border-black/15 hover:border-brand-500'}`}
            >
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt="Your grocery list" className="max-h-72 rounded-xl object-contain" />
              ) : (
                <>
                  <span className="rounded-full bg-brand-50 p-5 text-brand-500"><IconUpload className="h-10 w-10" /></span>
                  <span className="mt-4 text-lg font-semibold">Drop a photo of your list here, or click to browse</span>
                  <span className="mt-1 text-sm text-ink/55">Handwritten note, printed list or WhatsApp screenshot · JPG/PNG</span>
                </>
              )}
            </label>
            <div className="grid grid-cols-2 gap-4">
              <div><label className="label" htmlFor="ul-name">Your name</label><input id="ul-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
              <div><label className="label" htmlFor="ul-phone">Phone (10 digits)</label><input id="ul-phone" className="input" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} /></div>
            </div>
            <div><label className="label" htmlFor="ul-note">Notes (optional)</label><textarea id="ul-note" rows={3} className="input" placeholder="Preferred brands, delivery time, substitutes…" value={note} onChange={(e) => setNote(e.target.value)} /></div>
            {err && <p className="rounded-lg bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700" role="alert">{err}</p>}
            <button disabled={sending} className="btn-primary w-full py-3 text-base">{sending ? 'Sending…' : 'Send my list'}</button>
          </form>
        )}

        <aside className="space-y-4 self-start">
          <div className="card p-7">
            <h2 className="text-2xl font-semibold">How it works</h2>
            <ol className="mt-5 space-y-5">
              {[
                ['Upload', 'Take a clear photo of your list and send it with your phone number.'],
                ['We call you', 'Our team reads the list, checks stock and confirms prices and substitutes.'],
                ['We pack & deliver', 'Your order is packed and delivered in your chosen slot. Pay by cash or UPI.'],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-400 font-bold">{i + 1}</span>
                  <span><b className="block">{t}</b><span className="text-sm text-ink/65">{d}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-2xl bg-brand-500 p-6 text-white">
            <p className="font-display text-xl font-semibold">Same prices as the store</p>
            <p className="mt-1 text-sm text-white/80">No extra charge for list orders. Free delivery above ₹{s.settings.freeDeliveryAbove}.</p>
          </div>
        </aside>
      </div>
    </>
  );
}
