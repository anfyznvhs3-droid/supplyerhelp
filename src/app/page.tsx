export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-16">
      <section className="w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-zinc-500">
          Pilot Scaffold
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-zinc-950">
          Supplier LOT Measurement Portal
        </h1>
        <p className="mt-4 text-base leading-7 text-zinc-600">
          This scaffold is ready for Task 1. The pilot will support one supplier, one
          part or part family, fixed measurement fields, lightweight onboarding, and
          internal quality monitoring.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm font-medium text-zinc-900">Supplier Intake</p>
            <p className="mt-2 text-sm text-zinc-600">LOT number plus fixed measurements</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm font-medium text-zinc-900">Trend Tracking</p>
            <p className="mt-2 text-sm text-zinc-600">Current LOT values and simple charts</p>
          </div>
          <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4">
            <p className="text-sm font-medium text-zinc-900">Kakao Follow-up</p>
            <p className="mt-2 text-sm text-zinc-600">Share text and portal link generation</p>
          </div>
        </div>
      </section>
    </main>
  );
}
