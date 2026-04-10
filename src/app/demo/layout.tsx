import Link from "next/link";

export default function DemoLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-(--color-surface)">
      <header className="border-b border-(--color-border) bg-white">
        <div className="mx-auto flex max-w-screen-2xl items-center justify-between px-6 py-3">
          <Link
            href="/"
            className="text-sm font-bold uppercase tracking-widest text-(--color-foreground)"
          >
            Building Brief
          </Link>
          <span className="rounded-none border border-(--color-border) bg-(--color-surface) px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-(--color-muted)">
            Demo
          </span>
        </div>
      </header>
      <main className="flex-1">{children}</main>
    </div>
  );
}
