import Link from 'next/link';

// Original Food Market mark: a basket with a sprouting leaf.
export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#1f7a45" />
      <path d="M24 17c0-5 3.5-8.5 9-9-.4 5.5-3.8 9-9 9Z" fill="#ffc93c" />
      <path d="M24 17c0-3.6-2.6-6.2-6.5-6.6.3 4 2.8 6.6 6.5 6.6Z" fill="#a9d8b9" />
      <path d="M10 21h28l-3.2 15.4A3 3 0 0 1 31.9 39H16.1a3 3 0 0 1-2.9-2.6L10 21Z" fill="#fff" />
      <path d="M17 25.5v8M24 25.5v8M31 25.5v8" stroke="#1f7a45" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Food Market home">
      <LogoMark />
      <span className="leading-none">
        <span className={`block font-display text-[22px] font-bold ${light ? 'text-white' : 'text-brand-700'}`}>Food Market</span>
        <span className={`block text-[11px] font-semibold ${light ? 'text-white/70' : 'text-ink/55'}`}>Fresh groceries at your doorstep</span>
      </span>
    </Link>
  );
}
