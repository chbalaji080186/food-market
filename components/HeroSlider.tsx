'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import PackArt from './PackArt';
import type { Shape } from '@/lib/data';
import { IconArrowLeft, IconArrowRight } from './Icons';

type Slide = {
  kicker: string; title: string; text: string; cta: string; href: string;
  bg: string; ink: string; btn: string;
  art: [Shape, string, string][];
};

const SLIDES: Slide[] = [
  {
    kicker: 'New · Upload My List', title: 'Send us your grocery list — we’ll pack it',
    text: 'Snap your handwritten list or a WhatsApp screenshot. Our team picks every item and calls you to confirm.',
    cta: 'Upload your list', href: '/upload-list/', bg: '#11512e', ink: '#ffffff', btn: 'btn-accent',
    art: [['pouch', '#e0a53a', 'Toor Dal'], ['bottle', '#e8b923', 'Sunflower Oil'], ['sack', '#c9a25b', 'Sona Rice'], ['box', '#c8452c', 'Chilli Powder']],
  },
  {
    kicker: 'Picked this morning', title: 'Fresh vegetables & fruits, straight from local farms',
    text: 'Hand-sorted produce delivered the same day. Not happy with the quality? We replace it, no questions asked.',
    cta: 'Shop fresh produce', href: '/category/vegetables/', bg: '#ffc93c', ink: '#1c2420', btn: 'btn-primary',
    art: [['produce', '#e2412e', 'Tomato'], ['produce', '#3e9a4f', 'Greens'], ['produce', '#efcc2f', 'Banana'], ['produce', '#a64d79', 'Onion']],
  },
  {
    kicker: 'Home care', title: 'Household essentials for a sparkling home',
    text: 'Detergents, dishwash, floor cleaners and pooja needs — stock up for the month in one order.',
    cta: 'Shop essentials', href: '/categories/#household', bg: '#2a5fb8', ink: '#ffffff', btn: 'btn-accent',
    art: [['box', '#2a7de1', 'Detergent'], ['bottle', '#7a4fc9', 'Floor Cleaner'], ['bar', '#3aa35b', 'Dishwash Bar'], ['box', '#d9731c', 'Agarbatti']],
  },
  {
    kicker: 'Snack time', title: 'Snacks & chilled drinks, delivered in minutes',
    text: 'Chips, namkeen, cookies, chocolates and cold drinks for movie nights and surprise guests.',
    cta: 'Explore snacks', href: '/categories/#snacks-drinks', bg: '#d4531c', ink: '#ffffff', btn: 'btn-accent',
    art: [['packet', '#f0a81c', 'Potato Chips'], ['bottle', '#f08a1c', 'Mango Drink'], ['bar', '#6b3a22', 'Chocolate'], ['packet', '#2f6fb5', 'Cookies']],
  },
];

export default function HeroSlider() {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);

  const go = (n: number) => {
    const el = ref.current;
    if (!el) return;
    const idx = (n + SLIDES.length) % SLIDES.length;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => setI(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const t = setInterval(() => go(i + 1), 6000);
    return () => clearInterval(t);
  }, [i]);

  return (
    <section className="container-site mt-6" aria-roledescription="carousel" aria-label="Featured">
      <div
        className="relative overflow-hidden rounded-3xl"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') go(i + 1);
          if (e.key === 'ArrowLeft') go(i - 1);
        }}
      >
        <div ref={ref} className="snap-row !gap-0 !pb-0">
          {SLIDES.map((s, n) => (
            <div key={n} className="relative flex h-[380px] w-full shrink-0 items-center overflow-hidden" style={{ background: s.bg, color: s.ink }} aria-label={`Slide ${n + 1} of ${SLIDES.length}`}>
              <div className="relative z-10 max-w-[560px] pl-16">
                <p className="mb-3 text-sm font-bold opacity-80">{s.kicker}</p>
                <h2 className="text-[46px] font-semibold leading-[1.05]">{s.title}</h2>
                <p className="mt-4 max-w-md text-[17px] opacity-85">{s.text}</p>
                <Link href={s.href} className={`${s.btn} mt-7 px-6 py-3 text-base`}>
                  {s.cta} <IconArrowRight />
                </Link>
              </div>
              <div className="absolute -right-10 top-1/2 h-[520px] w-[520px] -translate-y-1/2 rounded-full" style={{ background: 'rgba(255,255,255,.12)' }} />
              <div className="absolute right-16 top-1/2 grid -translate-y-1/2 grid-cols-2 gap-4">
                {s.art.map(([shape, color, name], k) => (
                  <PackArt key={k} shape={shape} color={color} name={name} brand="Food Market" className={`h-40 w-40 drop-shadow-xl ${k % 2 ? 'translate-y-6' : ''}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => go(i - 1)} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-ink shadow hover:bg-white" aria-label="Previous slide"><IconArrowLeft /></button>
        <button onClick={() => go(i + 1)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-ink shadow hover:bg-white" aria-label="Next slide"><IconArrowRight /></button>
        <div className="absolute bottom-5 left-16 flex gap-2">
          {SLIDES.map((_, n) => (
            <button key={n} onClick={() => go(n)} aria-label={`Go to slide ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-white' : 'w-2.5 bg-white/50'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
