import { redirect } from "next/navigation";

import { LoginForm } from "@/features/login/login-form";
import { getRedirectPathForSession, readSession } from "@/lib/session";

export default async function LoginPage() {
  const session = await readSession();

  if (session.role !== "guest") {
    redirect(getRedirectPathForSession(session));
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-zinc-50 px-6 py-16">
      <section className="w-full max-w-5xl rounded-[2rem] border border-zinc-200 bg-white p-8 shadow-sm sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          <div className="rounded-[1.75rem] bg-zinc-950 px-7 py-8 text-zinc-50">
            <p className="text-sm font-medium uppercase tracking-[0.24em] text-zinc-300">
              Pilot Login
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight">
              Supplier LOT Measurement Portal
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-300">
              Suppliers can complete one-time onboarding with their supplier ID and
              issued code. Internal users can enter the dashboard with the shared
              access code configured for this environment.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
                <p className="text-sm font-medium text-white">Supplier onboarding</p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  One successful sign-in activates the device session and consumes the
                  issued onboarding code.
                </p>
              </div>
              <div className="rounded-3xl border border-zinc-800 bg-zinc-900/70 p-5">
                <p className="text-sm font-medium text-white">Internal access</p>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  Quality staff use the environment-level access code to review pilot
                  suppliers and follow-up status.
                </p>
              </div>
            </div>
          </div>
          <LoginForm />
        </div>
      </section>
    </main>
  );
}
