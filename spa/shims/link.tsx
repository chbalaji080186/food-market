// Stand-in for next/link in the single-page build.
import { forwardRef } from 'react';
import { toHash, useSpaRouter } from '../router';

type Props = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & { href: string };

const Link = forwardRef<HTMLAnchorElement, Props>(function Link({ href, onClick, ...rest }, ref) {
  const { navigate } = useSpaRouter();
  const { hash } = toHash(href);
  return (
    <a
      ref={ref}
      href={`#${hash}`}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        navigate(href);
      }}
      {...rest}
    />
  );
});
export default Link;
