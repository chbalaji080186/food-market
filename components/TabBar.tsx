'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { IconCart, IconGrid, IconHome, IconUpload, IconUser } from './Icons';

/** Main navigation on phones. Hidden in checkout so nothing competes with placing the order. */
export default function TabBar() {
  const { cartCount } = useStore();
  const path = usePathname() ?? '/';
  if (path.startsWith('/checkout')) return null;

  const tabs = [
    { label: 'Home', href: '/', Icon: IconHome, on: path === '/' },
    { label: 'Categories', href: '/categories/', Icon: IconGrid, on: /^\/categor/.test(path) },
    { label: 'Upload list', href: '/upload-list/', Icon: IconUpload, on: path.startsWith('/upload-list') },
    { label: 'Account', href: '/account/', Icon: IconUser, on: /^\/(account|login)/.test(path) },
    { label: 'Cart', href: '/cart/', Icon: IconCart, on: path.startsWith('/cart') },
  ];

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="grid h-[3.75rem] grid-cols-5">
        {tabs.map(({ label, href, Icon, on }) => (
          <li key={href}>
            <Link href={href} aria-current={on ? 'page' : undefined} className={`flex h-full flex-col items-center justify-center gap-0.5 text-[13px] ${on ? 'font-bold text-brand-600' : 'font-medium text-ink/75'}`}>
              <span className="relative">
                <Icon className="h-6 w-6" />
                {label === 'Cart' && cartCount > 0 && (
                  <span className="absolute -right-3 -top-1.5 min-w-5 rounded-full bg-offer px-1 text-center text-[12px] font-bold leading-5 tabular-nums text-white">
                    {cartCount}<span className="sr-only"> items</span>
                  </span>
                )}
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
