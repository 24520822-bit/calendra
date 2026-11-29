import { CalendarDays, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  APP_NAME,
  APP_VERSION,
  APP_DESCRIPTION,
} from "@/constants/app.constants";

export default function WelcomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-app-background p-6">
      <section className="w-full max-w-md rounded-2xl border border-app-border bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-brand text-white">
          <CalendarDays className="size-8" />
        </div>

        <h1 className="text-4xl font-bold tracking-tight text-app-text">
          {APP_NAME}
        </h1>

        <p className="mt-3 text-slate-500">{APP_DESCRIPTION}</p>

        <div className="mt-8 flex items-center justify-center gap-2 rounded-lg bg-emerald-50 p-4 text-sm text-emerald-700">
          <CheckCircle2 className="size-5" />

          <span>Frontend initialized successfully.</span>
        </div>

        <Button className="mt-6 w-full" disabled>
          Get Started
        </Button>

        <p className="mt-6 text-xs text-slate-400">Version {APP_VERSION}</p>
      </section>
    </main>
  );
}
