'use client';

import { useState } from 'react';
import { useStore } from '@/lib/store';
import { IconLocate, IconPin, IconX } from './Icons';
import { LogoMark } from './Logo';

export default function LocationModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const store = useStore();
  const [query, setQuery] = useState('');
  const [msg, setMsg] = useState('');
  if (!open) return null;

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

  const choose = (i: number) => {
    store.setLocation(areas[i]);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-6" role="dialog" aria-modal="true" aria-labelledby="loc-title">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="relative bg-brand-500 px-8 pb-8 pt-7 text-white">
          {store.location && (
            <button onClick={onClose} className="absolute right-4 top-4 rounded-full p-1.5 hover:bg-white/15" aria-label="Close">
              <IconX />
            </button>
          )}
          <LogoMark className="mb-4 h-12 w-12" />
          <h2 id="loc-title" className="text-3xl font-semibold">Welcome to SVS Mart</h2>
          <p className="mt-1 text-white/85">Where should we deliver? We’ll show products and delivery times for your area.</p>
        </div>
        <div className="space-y-4 p-8">
          <button onClick={detect} className="btn-primary w-full py-3 text-[15px]">
            <IconLocate /> Detect my location
          </button>
          {msg && <p className="text-sm text-ink/70">{msg}</p>}
          <div className="flex items-center gap-3 text-xs font-bold text-ink/40">
            <span className="h-px flex-1 bg-black/10" /> OR <span className="h-px flex-1 bg-black/10" />
          </div>
          <label htmlFor="loc-q" className="sr-only">Search area or pincode</label>
          <input id="loc-q" className="input" placeholder="Search your area or pincode" value={query} onChange={(e) => setQuery(e.target.value)} />
          <ul className="max-h-56 divide-y divide-black/5 overflow-auto rounded-xl border border-black/10">
            {areas.map((a, i) => (
              <li key={`${a.name}-${a.pincode}`}>
                <button onClick={() => choose(i)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-brand-50">
                  <IconPin className="h-5 w-5 text-brand-500" />
                  <span className="flex-1">
                    <span className="block font-semibold">{a.name}</span>
                    <span className="text-xs text-ink/55">Pincode {a.pincode}</span>
                  </span>
                  <span className="chip bg-brand-50 text-brand-600">~{a.eta} min</span>
                </button>
              </li>
            ))}
            {areas.length === 0 && <li className="px-4 py-6 text-center text-sm text-ink/60">Sorry, we don’t deliver there yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}
