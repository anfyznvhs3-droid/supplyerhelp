type DashboardCard = {
  label: string;
  value: string;
  detail: string;
  tone: "emerald" | "amber" | "rose" | "slate";
};

const toneClasses: Record<DashboardCard["tone"], string> = {
  emerald:
    "border-emerald-200 bg-emerald-50 text-emerald-950 shadow-[0_18px_50px_-32px_rgba(16,185,129,0.55)]",
  amber:
    "border-amber-200 bg-amber-50 text-amber-950 shadow-[0_18px_50px_-32px_rgba(245,158,11,0.55)]",
  rose: "border-rose-200 bg-rose-50 text-rose-950 shadow-[0_18px_50px_-32px_rgba(244,63,94,0.45)]",
  slate:
    "border-slate-200 bg-slate-50 text-slate-950 shadow-[0_18px_50px_-32px_rgba(15,23,42,0.35)]",
};

export function DashboardCards({ cards }: { cards: DashboardCard[] }) {
  return (
    <section
      aria-label="Current dashboard cards"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => (
        <article
          key={card.label}
          className={`rounded-[1.75rem] border p-5 ${toneClasses[card.tone]}`}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.24em] opacity-70">
            {card.label}
          </p>
          <p className="mt-4 text-3xl font-semibold tracking-tight">{card.value}</p>
          <p className="mt-3 text-sm leading-6 opacity-80">{card.detail}</p>
        </article>
      ))}
    </section>
  );
}
