import Link from 'next/link';

export function Crumbs({ crumbs }: { crumbs: [string, string?][] }) {
  return (
    <nav className="text-[15px] text-ink/75" aria-label="Breadcrumb">
      <ol className="flex flex-wrap gap-x-1.5">
        <li><Link href="/" className="inline-block py-1 hover:text-brand-600">Home</Link></li>
        {crumbs.map(([label, href]) => (
          <li key={label} className="flex gap-1.5">
            <span aria-hidden="true" className="py-1">/</span>
            {href ? <Link href={href} className="inline-block py-1 hover:text-brand-600">{label}</Link> : <span aria-current="page" className="py-1">{label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function PageHeader({ title, crumbs = [], subtitle }: { title: string; crumbs?: [string, string?][]; subtitle?: string }) {
  return (
    <div className="container-site pt-4 sm:pt-6">
      <Crumbs crumbs={crumbs} />
      <h1 className="mt-1 text-[28px] leading-tight sm:text-4xl">{title}</h1>
      {subtitle && <p className="mt-1 max-w-[65ch] text-ink/75">{subtitle}</p>}
    </div>
  );
}
