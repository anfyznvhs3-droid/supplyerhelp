import type { ReactNode } from "react";

type AppShellMetaItem = {
  label: string;
  value: string;
};

export function AppShell({
  eyebrow,
  title,
  description,
  meta,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  meta: AppShellMetaItem[];
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.16),_transparent_30%),linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] px-5 py-8 sm:px-8 lg:px-10">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <section className="overflow-hidden rounded-[2rem] border border-white/70 bg-white/85 shadow-[0_24px_80px_-48px_rgba(15,23,42,0.45)] backdrop-blur">
          <div className="grid gap-8 px-6 py-7 sm:px-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.85fr)] lg:px-10 lg:py-9">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-700">
                {eyebrow}
              </p>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
                {title}
              </h1>
              <p className="mt-4 max-w-3xl text-sm leading-7 text-zinc-600 sm:text-base">
                {description}
              </p>
            </div>
            <dl className="grid gap-3 self-start rounded-[1.75rem] border border-emerald-100 bg-emerald-50/80 p-5">
              {meta.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/80 bg-white/75 px-4 py-3"
                >
                  <dt className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                    {item.label}
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-zinc-950 sm:text-base">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
        {children}
      </div>
    </main>
  );
}
