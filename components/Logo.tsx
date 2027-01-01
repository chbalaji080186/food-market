import Link from 'next/link';

// SVS Mart brand assets live in /public/brand (logo supplied by the store owner).

/** Square cart icon from the SVS Mart logo, for small spaces. */
export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/brand/svs-mart-icon.png" alt="" aria-hidden="true" className={`rounded-xl bg-white object-contain p-1 ${className}`} />
  );
}

/** Full SVS Mart logo. `light` puts it on a white badge for dark backgrounds. */
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className={`flex shrink-0 items-center ${light ? 'rounded-xl bg-white px-3 py-2' : ''}`} aria-label="SVS Mart home">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/svs-mart-logo-sm.png" srcSet="/brand/svs-mart-logo-sm.png 1x, /brand/svs-mart-logo.png 2x" alt="SVS Mart — Shop Smart, Live Better" width={307} height={140} className={light ? 'h-12 w-auto' : 'h-11 w-auto lg:h-14'} />
    </Link>
  );
}
