import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';

export const metadata: Metadata = {
  title: { default: 'SVS Mart — Shop Smart, Live Better | Groceries & Daily Essentials', template: '%s | SVS Mart' },
  description:
    'Order fresh vegetables, fruits, staples, dairy, snacks, household and personal care essentials from SVS Mart — your neighbourhood grocery store with fast local delivery, Cash on Delivery and UPI.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body className="min-w-[1024px]">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
