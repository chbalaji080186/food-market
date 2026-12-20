import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider, parse, useSpaRouter } from './router';
import { StoreProvider } from '@/lib/store';
import { getCategory, getGroup, getProduct } from '@/lib/data';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Home from '@/app/(store)/page';
import Categories from '@/app/(store)/categories/page';
import CategoryView from '@/app/(store)/category/[slug]/view';
import ProductView from '@/app/(store)/product/[slug]/view';
import SearchPage from '@/app/(store)/search/page';
import ItemPage from '@/app/(store)/item/page';
import Credits from '@/app/(store)/photo-credits/page';
import Offers from '@/app/(store)/offers/page';
import CartPage from '@/app/(store)/cart/page';
import Checkout from '@/app/(store)/checkout/page';
import Confirmation from '@/app/(store)/order-confirmation/page';
import UploadList from '@/app/(store)/upload-list/page';
import Login from '@/app/(store)/login/page';
import Account from '@/app/(store)/account/page';
import Info from '@/app/(store)/[page]/page';
import Admin from '@/app/admin/page';

const SIMPLE: Record<string, () => JSX.Element> = {
  item: ItemPage, 'photo-credits': Credits, search: SearchPage, offers: Offers, cart: CartPage, checkout: Checkout,
  'order-confirmation': Confirmation, 'upload-list': UploadList, login: Login,
};

function Screen() {
  const { loc } = useSpaRouter();
  const r = parse(loc.hash);

  useEffect(() => {
    if (r.name === 'categories' && r.anchor) {
      const t = setTimeout(() => document.getElementById(r.anchor!)?.scrollIntoView({ behavior: 'smooth' }), 60);
      return () => clearTimeout(t);
    }
  }, [loc.hash]);

  let page: JSX.Element;
  switch (r.name) {
    case 'categories': page = <Categories />; break;
    case 'category': {
      const c = getCategory(r.slug);
      page = c ? <CategoryView key={c.slug} slug={c.slug} groupName={getGroup(c.group)!.name} /> : <Home />;
      break;
    }
    case 'product': {
      const p = getProduct(r.slug);
      page = p ? <ProductView key={p.id} id={p.id} /> : <Home />;
      break;
    }
    case 'account': page = <Account />; break;
    case 'admin': return <Admin />;
    case 'page': page = <Info key={r.page} params={{ page: r.page }} />; break;
    case 'simple': { const C = SIMPLE[r.page]; page = <C />; break; }
    default: page = <Home />;
  }
  return (
    <>
      <Header />
      <main className="min-h-[60vh]">{page}</main>
      <Footer />
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <RouterProvider>
    <StoreProvider>
      <Screen />
    </StoreProvider>
  </RouterProvider>,
);
