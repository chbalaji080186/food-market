// Stand-in for next/navigation in the single-page build.
import { useSpaRouter } from '../router';

export function useRouter() {
  const { navigate } = useSpaRouter();
  return { push: navigate, replace: navigate, back: () => history.back(), refresh: () => {}, prefetch: () => {} };
}
export function useSearchParams() {
  return useSpaRouter().loc.query;
}
export function usePathname() {
  return '/' + useSpaRouter().loc.hash;
}
export function notFound(): never {
  throw new Error('Not found');
}
