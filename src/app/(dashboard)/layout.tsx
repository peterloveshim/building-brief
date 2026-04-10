import { Header } from "@/components/shared/Header";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-(--color-surface)">
      <Header />
      <main className="flex-1">{children}</main>
    </div>
  );
}
