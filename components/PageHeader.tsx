import Link from 'next/link';

export default function PageHeader({ title, crumbs = [], subtitle }: { title: string; crumbs?: [string, string?][]; subtitle?: string }) {
  return (
    <div className="border-b border-black/5 bg-white">
      <div className="container-site py-7">
        <nav className="mb-2 text-sm text-ink/55" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-600">Home</Link>
          {crumbs.map(([label, href]) => (
            <span key={label}>
              {' / '}
              {href ? <Link href={href} className="hover:text-brand-600">{label}</Link> : <span className="text-ink/80">{label}</span>}
            </span>
          ))}
        </nav>
        <h1 className="text-4xl font-semibold">{title}</h1>
        {subtitle && <p className="mt-1 text-ink/60">{subtitle}</p>}
      </div>
    </div>
  );
}
