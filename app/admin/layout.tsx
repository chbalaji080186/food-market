export const metadata = { title: 'Store Admin' };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#f3f5f2]">{children}</div>;
}
