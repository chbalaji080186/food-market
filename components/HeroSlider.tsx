'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { IconArrowLeft, IconArrowRight } from './Icons';

type Slide = {
  kicker: string; title: string; text: string; cta: string; href: string;
  image: string; alt: string;
  /** Which part of the photo stays in view when the banner crops it (CSS object-position). */
  focus: string;
  /** Colour behind the text, matching the photo's plain left side. */
  tint: string;
};

// Banner photos live in /public/banners. Each has a plain area on the left for the text.
const SLIDES: Slide[] = [
  {
    kicker: 'New · Upload My List', title: 'Send us your grocery list — we’ll pack it',
    text: 'Snap your handwritten list or a WhatsApp screenshot. Our team picks every item and calls you to confirm.',
    cta: 'Upload your list', href: '/upload-list/',
    image: '/banners/grocery-list.jpg', alt: 'Handwritten grocery list beside a paper bag of groceries', focus: '70% 60%', tint: '#f4f1ea',
  },
  {
    kicker: 'Picked this morning', title: 'Fresh vegetables & fruits, straight from local farms',
    text: 'Hand-sorted produce delivered the same day. Not happy with the quality? We replace it, no questions asked.',
    cta: 'Shop fresh produce', href: '/category/vegetables/',
    image: '/banners/fresh-produce.jpg', alt: 'Fresh vegetables and fruits on a wooden table', focus: 'right 75%', tint: '#cfe6d8',
  },
  {
    kicker: 'Home care', title: 'Household essentials for a sparkling home',
    text: 'Detergents, dishwash, cleaners and personal care — stock up for the month in one order.',
    cta: 'Shop essentials', href: '/categories/#household',
    image: '/banners/household.jpg', alt: 'Household cleaning products and towels on a marble counter', focus: 'right 75%', tint: '#bfeee6',
  },
  {
    kicker: 'Snack time', title: 'Snacks & chilled drinks, delivered in minutes',
    text: 'Chips, namkeen, cookies, chocolates and cold drinks for movie nights and surprise guests.',
    cta: 'Explore snacks', href: '/categories/#snacks-drinks',
    image: '/banners/snacks.jpg', alt: 'Snacks, chocolates and cold drinks on a wooden counter', focus: 'right 72%', tint: '#fbe6c8',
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
            <div key={n} className="relative flex h-[440px] w-full shrink-0 items-center overflow-hidden text-ink" style={{ background: s.tint }} aria-label={`Slide ${n + 1} of ${SLIDES.length}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt={s.alt}
                loading={n === 0 ? 'eager' : 'lazy'}
                className="absolute inset-0 h-full w-full object-cover"
                style={{ objectPosition: s.focus }}
              />
              {/* soft fade so the text stays readable over the photo */}
              <div className="absolute inset-y-0 left-0 w-[62%]" style={{ background: `linear-gradient(90deg, ${s.tint} 0%, ${s.tint}e6 55%, ${s.tint}00 100%)` }} />
              <div className="relative z-10 max-w-[500px] pl-16">
                <p className="mb-3 text-sm font-bold text-brand-700">{s.kicker}</p>
                <h2 className="text-[42px] font-semibold leading-[1.08]">{s.title}</h2>
                <p className="mt-4 max-w-md text-[17px] text-ink/80">{s.text}</p>
                <Link href={s.href} className="btn-primary mt-7 px-6 py-3 text-base">
                  {s.cta} <IconArrowRight />
                </Link>
              </div>
            </div>
          ))}
        </div>
        <button onClick={() => go(i - 1)} className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-ink shadow hover:bg-white" aria-label="Previous slide"><IconArrowLeft /></button>
        <button onClick={() => go(i + 1)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2.5 text-ink shadow hover:bg-white" aria-label="Next slide"><IconArrowRight /></button>
        <div className="absolute bottom-5 left-16 flex gap-2">
          {SLIDES.map((_, n) => (
            <button key={n} onClick={() => go(n)} aria-label={`Go to slide ${n + 1}`} className={`h-2.5 rounded-full transition-all ${n === i ? 'w-8 bg-brand-600' : 'w-2.5 bg-brand-600/35'}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
