'use client';

import { useEffect, useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { IconLocate, IconX } from './Icons';

export default function LocationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useStore();
  const ref = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { setMsg(''); setQuery(''); d.showModal(); }
    if (!open && d.open) d.close();
  }, [open]);

  const areas = store.settings.areas.filter(
    (a) => !query || a.name.toLowerCase().includes(query.toLowerCase()) || a.pincode.includes(query),
  );

  const detect = () => {
    setMsg('Detecting your location…');
    if (!navigator.geolocation) return setMsg('Location is not available in this browser. Please pick your area below.');
    navigator.geolocation.getCurrentPosition(
      () => {
        // Production: reverse-geocode the coordinates and match to the nearest delivery zone.
        store.setLocation(store.settings.areas[0]);
        onClose();
      },
      () => setMsg('We could not access your location. Please search or pick your area below.'),
      { timeout: 8000 },
    );
  };

  return (
    <dialog ref={ref} onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }} aria-labelledby="loc-title" className="sheet sm:m-auto sm:max-w-md sm:rounded-2xl">
      <div className="flex max-h-[85dvh] flex-col p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <h2 id="loc-title" className="pt-1.5 text-2xl leading-tight">Where should we deliver?</h2>
          <button onClick={onClose} className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-mist" aria-label="Close"><IconX className="h-6 w-6" /></button>
        </div>
        <label htmlFor="loc-q" className="sr-only">Search area or pincode</label>
        <input id="loc-q" autoComplete="off" className="input mt-3 shrink-0" placeholder="Area or pincode, e.g. 524004…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button onClick={detect} className="btn -ml-3 mt-1 self-start px-3 text-brand-600 hover:bg-brand-50"><IconLocate /> Use my current location</button>
        {msg && <p role="status" className="mt-1 text-ink/80">{msg}</p>}
        <ul className="-mx-2 mt-2 min-h-0 flex-1 overflow-auto overscroll-contain">
          {areas.map((a) => {
            const on = store.location?.name === a.name && store.location?.pincode === a.pincode;
            return (
              <li key={`${a.name}-${a.pincode}`} className="border-t border-ink/10 first:border-0">
                <button onClick={() => { store.setLocation(a); onClose(); }} aria-pressed={on} className={`flex min-h-[3.5rem] w-full items-center gap-3 rounded-lg px-2 text-left hover:bg-mist ${on ? 'text-brand-600' : ''}`}>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="block font-semibold">{a.name}</span>
                    <span className="text-[15px] text-ink/70">{a.pincode}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-ink/80">{a.eta} min</span>
                </button>
              </li>
            );
          })}
          {areas.length === 0 && <li className="px-2 py-6 text-ink/80">We don’t deliver there yet. Try a nearby area or another pincode.</li>}
        </ul>
      </div>
    </dialog>
  );
}
