export const metadata = { title: 'Store Admin' };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen min-w-[1024px] bg-[#f3f5f2]">{children}</div>;
}
